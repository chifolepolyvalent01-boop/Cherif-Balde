import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio.ts';
import { ContactMessage, PortfolioData } from '../types/portfolio.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const PORTFOLIO_FILE = path.resolve(DATA_DIR, 'portfolio.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');

interface StoredAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function resolveSafeUploadPath(filename: string): string | null {
  ensureDirectories();
  const baseName = path.basename(filename);
  if (!baseName || baseName === '.' || baseName === '..') {
    return null;
  }
  const resolved = path.resolve(UPLOADS_DIR, baseName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export function readPortfolioData(): PortfolioData {
  ensureDirectories();
  if (!fs.existsSync(PORTFOLIO_FILE)) {
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(DEFAULT_PORTFOLIO_DATA, null, 2), 'utf8');
    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }
  try {
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...parsed.profile },
      contact: { ...DEFAULT_PORTFOLIO_DATA.contact, ...parsed.contact },
      education: Array.isArray(parsed.education) ? parsed.education : DEFAULT_PORTFOLIO_DATA.education,
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PORTFOLIO_DATA.skills,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO_DATA.projects,
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : DEFAULT_PORTFOLIO_DATA.experiences,
      languages: Array.isArray(parsed.languages) ? parsed.languages : DEFAULT_PORTFOLIO_DATA.languages,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_PORTFOLIO_DATA.gallery,
    };
  } catch (err) {
    console.error('Failed to read portfolio.json, falling back to default:', err);
    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }
}

export function writePortfolioData(data: PortfolioData): PortfolioData {
  ensureDirectories();
  const tmpFile = `${PORTFOLIO_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, PORTFOLIO_FILE);
  return data;
}

export function readMessages(): ContactMessage[] {
  ensureDirectories();
  if (!fs.existsSync(MESSAGES_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to read messages.json:', err);
    return [];
  }
}

export function appendMessage(message: ContactMessage): ContactMessage[] {
  ensureDirectories();
  const list = readMessages();
  list.unshift(message);
  const tmpFile = `${MESSAGES_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmpFile, MESSAGES_FILE);
  return list;
}

export function updateMessages(list: ContactMessage[]): ContactMessage[] {
  ensureDirectories();
  const tmpFile = `${MESSAGES_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmpFile, MESSAGES_FILE);
  return list;
}

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function readStoredAuth(): StoredAuth | null {
  ensureDirectories();
  if (!fs.existsSync(AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAuth;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAdminAuthStatus(): {
  configured: boolean;
  canClaim: boolean;
  envPasswordActive: boolean;
} {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return { configured: true, canClaim: false, envPasswordActive: true };
  }
  const stored = readStoredAuth();
  if (stored) {
    return { configured: true, canClaim: false, envPasswordActive: false };
  }
  return { configured: false, canClaim: true, envPasswordActive: false };
}

export function claimInitialAdminPassword(password: string): boolean {
  ensureDirectories();
  if (getEnvAdminPassword().length > 0) {
    return false;
  }
  if (fs.existsSync(AUTH_FILE)) {
    return false;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  const payload: StoredAuth = {
    salt,
    hash: derived,
    claimedAt: new Date().toISOString(),
  };
  try {
    // 'wx' ensures atomic creation that fails if another request already claimed it
    fs.writeFileSync(AUTH_FILE, JSON.stringify(payload, null, 2), { encoding: 'utf8', flag: 'wx' });
    return true;
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    // Configured process.env password always takes precedence
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredAuth();
  if (!stored) {
    return false;
  }
  try {
    const expected = Buffer.from(stored.hash, 'hex');
    const actual = crypto.scryptSync(candidate, stored.salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
