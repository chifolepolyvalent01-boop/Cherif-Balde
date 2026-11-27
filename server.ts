import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { generatePortfolioCvPdf } from './src/server/pdfGenerator.ts';
import {
  appendMessage,
  claimInitialAdminPassword,
  getAdminAuthStatus,
  readMessages,
  readPortfolioData,
  resolveSafeUploadPath,
  updateMessages,
  verifyAdminPassword,
  writePortfolioData,
} from './src/server/store.ts';
import { ContactMessage, PortfolioData } from './src/types/portfolio.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory fallback if SESSION_SECRET is not provided in environment
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

// Security headers (no X-Frame-Options because AI Studio preview renders inside an iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory login rate limiter
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 0, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  return entry.count < 10;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(ip: string): void {
  loginAttempts.delete(ip);
}

// Token signing & verification (HMAC-SHA256)
function createAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return false;
  try {
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encodedPayload)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return false;
    }
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentification requise.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expirée ou invalide.' });
    return;
  }
  next();
}

// Validate safe HTTP/HTTPS/relative URLs to block javascript: or data: URI injection
function sanitizeUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizePortfolioPayload(input: PortfolioData): PortfolioData {
  const current = readPortfolioData();
  const safeStr = (val: unknown, maxLen = 2000, fallback = ''): string =>
    typeof val === 'string' ? val.trim().slice(0, maxLen) : fallback;

  const safeArr = (val: unknown, maxItems = 30, maxLen = 400): string[] =>
    Array.isArray(val)
      ? val
          .filter((item): item is string => typeof item === 'string')
          .map((s) => s.trim().slice(0, maxLen))
          .filter(Boolean)
          .slice(0, maxItems)
      : [];

  return {
    profile: {
      name: safeStr(input.profile?.name, 120, current.profile.name),
      titleFr: safeStr(input.profile?.titleFr, 160, current.profile.titleFr),
      titleEn: safeStr(input.profile?.titleEn, 160, current.profile.titleEn),
      taglineFr: safeStr(input.profile?.taglineFr, 320, current.profile.taglineFr),
      taglineEn: safeStr(input.profile?.taglineEn, 320, current.profile.taglineEn),
      shortBioFr: safeStr(input.profile?.shortBioFr, 800, current.profile.shortBioFr),
      shortBioEn: safeStr(input.profile?.shortBioEn, 800, current.profile.shortBioEn),
      availabilityFr: safeStr(input.profile?.availabilityFr, 240, current.profile.availabilityFr),
      availabilityEn: safeStr(input.profile?.availabilityEn, 240, current.profile.availabilityEn),
      aboutParagraphsFr: Array.isArray(input.profile?.aboutParagraphsFr)
        ? safeArr(input.profile.aboutParagraphsFr, 20, 1200)
        : current.profile.aboutParagraphsFr,
      aboutParagraphsEn: Array.isArray(input.profile?.aboutParagraphsEn)
        ? safeArr(input.profile.aboutParagraphsEn, 20, 1200)
        : current.profile.aboutParagraphsEn,
      objectivesTitleFr: safeStr(input.profile?.objectivesTitleFr, 200, current.profile.objectivesTitleFr),
      objectivesTitleEn: safeStr(input.profile?.objectivesTitleEn, 200, current.profile.objectivesTitleEn),
      objectivesFr: Array.isArray(input.profile?.objectivesFr)
        ? safeArr(input.profile.objectivesFr, 20, 400)
        : current.profile.objectivesFr,
      objectivesEn: Array.isArray(input.profile?.objectivesEn)
        ? safeArr(input.profile.objectivesEn, 20, 400)
        : current.profile.objectivesEn,
      objectivesQuoteFr: safeStr(input.profile?.objectivesQuoteFr, 320, current.profile.objectivesQuoteFr),
      objectivesQuoteEn: safeStr(input.profile?.objectivesQuoteEn, 320, current.profile.objectivesQuoteEn),
      interestsFr: Array.isArray(input.profile?.interestsFr)
        ? input.profile.interestsFr.slice(0, 20).map((item, idx) => ({
            id: safeStr(item.id, 60, `int-${idx}`),
            label: safeStr(item.label, 120),
            icon: safeStr(item.icon, 40, 'Sparkles'),
          }))
        : current.profile.interestsFr,
      interestsEn: Array.isArray(input.profile?.interestsEn)
        ? input.profile.interestsEn.slice(0, 20).map((item, idx) => ({
            id: safeStr(item.id, 60, `int-${idx}`),
            label: safeStr(item.label, 120),
            icon: safeStr(item.icon, 40, 'Sparkles'),
          }))
        : current.profile.interestsEn,
      heroPhotoId: typeof input.profile?.heroPhotoId === 'string' ? safeStr(input.profile.heroPhotoId, 120) : null,
      aboutPhotoId: typeof input.profile?.aboutPhotoId === 'string' ? safeStr(input.profile.aboutPhotoId, 120) : null,
      customCvUrl: input.profile?.customCvUrl ? sanitizeUrl(input.profile.customCvUrl) || null : null,
      customCvName: typeof input.profile?.customCvName === 'string' ? safeStr(input.profile.customCvName, 160) : null,
    },
    contact: {
      fullName: safeStr(input.contact?.fullName, 120, current.contact.fullName),
      email: safeStr(input.contact?.email, 160, current.contact.email),
      location: safeStr(input.contact?.location, 160, current.contact.location),
      website: sanitizeUrl(input.contact?.website) || current.contact.website,
      phone: safeStr(input.contact?.phone, 40),
      whatsapp: safeStr(input.contact?.whatsapp, 40),
      github: sanitizeUrl(input.contact?.github),
      tiktok: sanitizeUrl(input.contact?.tiktok),
      linkedin: sanitizeUrl(input.contact?.linkedin),
      otherSocial: sanitizeUrl(input.contact?.otherSocial),
    },
    education: Array.isArray(input.education)
      ? input.education.slice(0, 40).map((e, i) => ({
          id: safeStr(e.id, 80, `edu-${i}-${Date.now()}`),
          period: safeStr(e.period, 80),
          degree: safeStr(e.degree, 240),
          institution: safeStr(e.institution, 240),
          location: safeStr(e.location, 120),
          status:
            e.status === 'validated' || e.status === 'in_progress' || e.status === 'planned'
              ? e.status
              : 'validated',
          description: safeStr(e.description, 600) || undefined,
          certificateUrl: e.certificateUrl ? sanitizeUrl(e.certificateUrl) || undefined : undefined,
          certificateName: safeStr(e.certificateName, 160) || undefined,
          certificateType: e.certificateType === 'pdf' || e.certificateType === 'image' ? e.certificateType : undefined,
        }))
      : current.education,
    skills: Array.isArray(input.skills)
      ? input.skills.slice(0, 80).map((s, i) => ({
          id: safeStr(s.id, 80, `sk-${i}-${Date.now()}`),
          name: safeStr(s.name, 140),
          category: s.category === 'web' || s.category === 'multimedia' || s.category === 'tools' ? s.category : 'web',
          level:
            typeof s.level === 'number' && Number.isFinite(s.level)
              ? Math.max(0, Math.min(100, Math.round(s.level)))
              : null,
          levelNote: safeStr(s.levelNote, 60) || undefined,
        }))
      : current.skills,
    projects: Array.isArray(input.projects)
      ? input.projects.slice(0, 50).map((p, i) => ({
          id: safeStr(p.id, 80, `proj-${i}-${Date.now()}`),
          title: safeStr(p.title, 160),
          description: safeStr(p.description, 1000),
          technologies: safeArr(p.technologies, 16, 50),
          status:
            p.status === 'concept' ||
            p.status === 'in_progress' ||
            p.status === 'completed' ||
            p.status === 'evolving'
              ? p.status
              : 'concept',
          imageUrl: sanitizeUrl(p.imageUrl),
          liveUrl: sanitizeUrl(p.liveUrl),
          githubUrl: sanitizeUrl(p.githubUrl),
        }))
      : current.projects,
    experiences: Array.isArray(input.experiences)
      ? input.experiences.slice(0, 30).map((exp, i) => ({
          id: safeStr(exp.id, 80, `exp-${i}-${Date.now()}`),
          role: safeStr(exp.role, 160),
          company: safeStr(exp.company, 160),
          location: safeStr(exp.location, 120),
          period: safeStr(exp.period, 100),
          missions: safeArr(exp.missions, 20, 400),
          highlights: safeArr(exp.highlights, 20, 80),
        }))
      : current.experiences,
    languages: Array.isArray(input.languages)
      ? input.languages.slice(0, 20).map((l, i) => ({
          id: safeStr(l.id, 80, `lang-${i}-${Date.now()}`),
          name: safeStr(l.name, 80),
          proficiency: safeStr(l.proficiency, 120),
        }))
      : current.languages,
    gallery: Array.isArray(input.gallery)
      ? input.gallery.slice(0, 100).map((g, i) => ({
          id: safeStr(g.id, 80, `photo-${i}-${Date.now()}`),
          url: sanitizeUrl(g.url),
          caption: safeStr(g.caption, 240),
          category:
            g.category === 'portrait' ||
            g.category === 'professional' ||
            g.category === 'workspace' ||
            g.category === 'presentation' ||
            g.category === 'events' ||
            g.category === 'other'
              ? g.category
              : 'other',
          uploadedAt: safeStr(g.uploadedAt, 60, new Date().toISOString()),
        }))
      : current.gallery,
  };
}

// ============================================================================
// PUBLIC API ROUTES
// ============================================================================

app.get('/api/portfolio', (_req, res) => {
  try {
    const data = readPortfolioData();
    res.json(data);
  } catch (err) {
    console.error('GET /api/portfolio error:', err);
    res.status(500).json({ error: 'Impossible de charger les données du portfolio.' });
  }
});

app.get('/api/files/:filename', (req, res) => {
  const safePath = resolveSafeUploadPath(req.params.filename);
  if (!safePath || !fs.existsSync(safePath)) {
    res.status(404).json({ error: 'Fichier introuvable.' });
    return;
  }
  const ext = path.extname(safePath).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
  };
  const contentType = mimeMap[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  fs.createReadStream(safePath).pipe(res);
});

app.get('/api/cv/download', (_req, res) => {
  try {
    const data = readPortfolioData();
    if (data.profile.customCvUrl && data.profile.customCvUrl.startsWith('/api/files/')) {
      const filename = data.profile.customCvUrl.replace('/api/files/', '');
      const safePath = resolveSafeUploadPath(filename);
      if (safePath && fs.existsSync(safePath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Cherif-Balde-CV.pdf"');
        fs.createReadStream(safePath).pipe(res);
        return;
      }
    }
    const pdfBuffer = generatePortfolioCvPdf(data);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Cherif-Balde-CV.pdf"');
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.send(pdfBuffer);
  } catch (err) {
    console.error('GET /api/cv/download error:', err);
    res.status(500).json({ error: 'Erreur lors de la génération du CV PDF.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body || {};
    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string'
    ) {
      res.status(400).json({ error: 'Veuillez renseigner tous les champs obligatoires.' });
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      res.status(400).json({ error: 'Le nom complet doit contenir entre 2 et 120 caractères.' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(cleanEmail) || cleanEmail.length > 160) {
      res.status(400).json({ error: 'Adresse email invalide.' });
      return;
    }
    if (cleanSubject.length < 2 || cleanSubject.length > 200) {
      res.status(400).json({ error: "L'objet doit contenir entre 2 et 200 caractères." });
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
      res.status(400).json({ error: 'Le message doit contenir au moins 10 caractères.' });
      return;
    }

    const portfolio = readPortfolioData();
    const recipientEmail = portfolio.contact.email || 'baldecherifnianao01@gmail.com';
    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    let emailSent = false;
    let emailError: string | undefined;

    if (resendApiKey) {
      try {
        const fromAddress =
          (process.env.CONTACT_FROM_EMAIL || '').trim() ||
          'Portfolio Cherif Balde <onboarding@resend.dev>';
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [recipientEmail],
            reply_to: cleanEmail,
            subject: `[Portfolio] ${cleanSubject}`,
            text: `Nouveau message reçu depuis cherifbalde.com\n\nNom : ${cleanName}\nEmail : ${cleanEmail}\nObjet : ${cleanSubject}\n\nMessage :\n${cleanMessage}`,
          }),
        });

        if (response.ok) {
          emailSent = true;
        } else {
          const errText = await response.text();
          console.error('Resend API failure:', response.status, errText);
          emailError = "L'envoi par service email externe a échoué.";
        }
      } catch (err) {
        console.error('Email dispatch error:', err);
        emailError = 'Erreur réseau lors de la transmission email.';
      }
    }

    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      fullName: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
      read: false,
      emailDelivered: emailSent,
    };

    appendMessage(entry);

    if (resendApiKey && !emailSent) {
      res.status(502).json({
        ok: false,
        saved: true,
        emailSent: false,
        error:
          emailError ||
          "Le message a été enregistré dans la messagerie interne, mais l'envoi email externe a échoué.",
      });
      return;
    }

    res.status(201).json({
      ok: true,
      saved: true,
      emailSent,
      recipientEmail,
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    res.status(500).json({ error: "Impossible d'enregistrer votre message pour le moment." });
  }
});

// ============================================================================
// ADMIN AUTHENTICATION ROUTES
// ============================================================================

app.get('/api/admin/status', (_req, res) => {
  res.json(getAdminAuthStatus());
});

app.post('/api/admin/claim', (req, res) => {
  const status = getAdminAuthStatus();
  if (!status.canClaim) {
    res.status(403).json({
      error: "Un mot de passe administrateur est déjà configuré. Utilisez l'écran de connexion.",
    });
    return;
  }
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.trim().length < 8) {
    res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
    return;
  }
  const ok = claimInitialAdminPassword(password.trim());
  if (!ok) {
    res.status(409).json({ error: 'Le compte administrateur a déjà été initialisé.' });
    return;
  }
  const token = createAdminToken();
  res.status(201).json({ token });
});

app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || 'unknown';
  if (!checkLoginRateLimit(ip)) {
    res.status(429).json({
      error: 'Trop de tentatives de connexion. Veuillez patienter 15 minutes.',
    });
    return;
  }

  const status = getAdminAuthStatus();
  if (!status.configured) {
    res.status(400).json({
      error: 'Aucun mot de passe administrateur configuré. Initialisez-le d’abord.',
    });
    return;
  }

  const { password } = req.body || {};
  if (typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'Veuillez saisir votre mot de passe.' });
    return;
  }

  if (!verifyAdminPassword(password)) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'Mot de passe incorrect.' });
    return;
  }

  clearLoginFailures(ip);
  const token = createAdminToken();
  res.json({ token });
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ valid: true });
});

// ============================================================================
// PROTECTED ADMIN CMS ROUTES
// ============================================================================

app.put('/api/admin/portfolio', requireAdmin, (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'Données invalides.' });
      return;
    }
    const sanitized = sanitizePortfolioPayload(req.body as PortfolioData);
    const saved = writePortfolioData(sanitized);
    res.json(saved);
  } catch (err) {
    console.error('PUT /api/admin/portfolio error:', err);
    res.status(500).json({ error: 'Erreur lors de la sauvegarde du portfolio.' });
  }
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  try {
    const { mimeType, dataBase64 } = req.body || {};
    if (typeof mimeType !== 'string' || typeof dataBase64 !== 'string') {
      res.status(400).json({ error: 'Fichier ou type MIME manquant.' });
      return;
    }

    const allowed: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'application/pdf': '.pdf',
    };
    const ext = allowed[mimeType];
    if (!ext) {
      res.status(400).json({
        error: 'Format non supporté. Formats autorisés : JPG, PNG, WEBP, PDF.',
      });
      return;
    }

    const base64Clean = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Clean, 'base64');

    const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      res.status(400).json({ error: 'La taille du fichier doit être inférieure à 10 Mo.' });
      return;
    }

    // Verify magic bytes to prevent spoofed extensions
    let validSignature = false;
    if (ext === '.jpg') {
      validSignature = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    } else if (ext === '.png') {
      validSignature =
        buffer.length >= 4 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47;
    } else if (ext === '.webp') {
      validSignature =
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    } else if (ext === '.pdf') {
      validSignature = buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    }

    if (!validSignature) {
      res.status(400).json({ error: 'Le contenu du fichier ne correspond pas au format déclaré.' });
      return;
    }

    const safeFileName = `${crypto.randomUUID()}${ext}`;
    const targetPath = resolveSafeUploadPath(safeFileName);
    if (!targetPath) {
      res.status(400).json({ error: 'Nom de fichier invalide.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({
      url: `/api/files/${safeFileName}`,
      filename: safeFileName,
      type: ext === '.pdf' ? 'pdf' : 'image',
    });
  } catch (err) {
    console.error('POST /api/admin/upload error:', err);
    res.status(500).json({ error: "Erreur lors de l'enregistrement du fichier." });
  }
});

app.delete('/api/admin/files/:filename', requireAdmin, (req, res) => {
  const safePath = resolveSafeUploadPath(req.params.filename);
  if (!safePath) {
    res.status(400).json({ error: 'Nom de fichier invalide.' });
    return;
  }
  if (fs.existsSync(safePath)) {
    fs.unlinkSync(safePath);
  }
  res.json({ deleted: true });
});

app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  res.json(readMessages());
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const list = readMessages();
  const idx = list.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Message introuvable.' });
    return;
  }
  list[idx] = { ...list[idx], read: Boolean(req.body?.read) };
  updateMessages(list);
  res.json(list[idx]);
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const list = readMessages().filter((m) => m.id !== req.params.id);
  updateMessages(list);
  res.json({ deleted: true });
});

// ============================================================================
// FRONTEND VITE / STATIC SERVING
// ============================================================================

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
