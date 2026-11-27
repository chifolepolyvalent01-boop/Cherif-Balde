import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Inbox,
  KeyRound,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import {
  ContactMessage,
  EducationStatus,
  GalleryCategory,
  PortfolioData,
  ProjectStatus,
  SkillCategory,
} from '../types/portfolio.ts';

type AdminTab =
  | 'profile'
  | 'contact'
  | 'gallery'
  | 'skills'
  | 'education'
  | 'projects'
  | 'experiences'
  | 'messages'
  | 'guide';

const GALLERY_CAT_OPTIONS: { value: GalleryCategory; label: string }[] = [
  { value: 'portrait', label: 'Portrait professionnel' },
  { value: 'professional', label: 'Photo en tenue professionnelle' },
  { value: 'workspace', label: 'Photo en environnement de travail' },
  { value: 'presentation', label: 'Photo de présentation' },
  { value: 'events', label: 'Photo lors d’événements' },
  { value: 'other', label: 'Autres photographies' },
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Impossible de lire le fichier.'));
      }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier.'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard() {
  const { portfolio, setPortfolio, adminToken, setAdminToken, navigate } = usePortfolio();

  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    canClaim: boolean;
    envPasswordActive: boolean;
  } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [draft, setDraft] = useState<PortfolioData>(() => structuredClone(portfolio));
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Gallery upload state
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState<GalleryCategory>('portrait');
  const [uploading, setUploading] = useState(false);

  // Messages inbox state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(portfolio));
  }, [portfolio]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => setAuthStatus(data))
      .catch(() => setAuthError('Impossible de vérifier le statut administrateur.'));
  }, []);

  const loadMessages = useCallback(async () => {
    if (!adminToken) return;
    setLoadingMessages(true);
    try {
      const res = await fetch('/api/admin/messages', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const list = (await res.json()) as ContactMessage[];
        setMessages(list);
      }
    } catch (err) {
      console.error('Failed to fetch admin messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (adminToken && activeTab === 'messages') {
      void loadMessages();
    }
  }, [adminToken, activeTab, loadMessages]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);

    try {
      if (authStatus?.canClaim) {
        if (passwordInput.trim().length < 8) {
          setAuthError('Le mot de passe doit contenir au moins 8 caractères.');
          return;
        }
        if (passwordInput !== confirmPasswordInput) {
          setAuthError('Les deux mots de passe ne correspondent pas.');
          return;
        }
        const res = await fetch('/api/admin/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: passwordInput }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setAuthError(data.error || 'Échec de l’initialisation.');
          return;
        }
        setAdminToken(data.token);
        setPasswordInput('');
        setConfirmPasswordInput('');
        setAuthStatus({ configured: true, canClaim: false, envPasswordActive: false });
      } else {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: passwordInput }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setAuthError(data.error || 'Mot de passe incorrect.');
          return;
        }
        setAdminToken(data.token);
        setPasswordInput('');
      }
    } catch {
      setAuthError('Erreur réseau lors de l’authentification.');
    } finally {
      setAuthBusy(false);
    }
  };

  const persistDraft = async (updated: PortfolioData, message = 'Modifications enregistrées.') => {
    if (!adminToken) return;
    setSaving(true);
    setErrorBanner(null);
    setSaveFeedback(null);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(updated),
      });
      const data = (await res.json()) as PortfolioData & { error?: string };
      if (!res.ok) {
        if (res.status === 401) {
          setAdminToken(null);
          return;
        }
        setErrorBanner(data.error || 'Erreur lors de la sauvegarde.');
        return;
      }
      setPortfolio(data);
      setDraft(structuredClone(data));
      setSaveFeedback(message);
      setTimeout(() => setSaveFeedback(null), 3500);
    } catch {
      setErrorBanner('Erreur réseau lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const uploadFileToServer = async (
    file: File
  ): Promise<{ url: string; filename: string; type: 'image' | 'pdf' } | null> => {
    if (!adminToken) return null;
    const dataBase64 = await fileToBase64(file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        dataBase64,
      }),
    });
    const payload = (await res.json()) as {
      url?: string;
      filename?: string;
      type?: 'image' | 'pdf';
      error?: string;
    };
    if (!res.ok || !payload.url || !payload.filename || !payload.type) {
      throw new Error(payload.error || 'Échec du téléversement.');
    }
    return { url: payload.url, filename: payload.filename, type: payload.type };
  };

  const handleGalleryFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewPhotoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setNewPhotoPreview(previewUrl);
  };

  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoFile) return;
    setUploading(true);
    setErrorBanner(null);
    try {
      const uploaded = await uploadFileToServer(newPhotoFile);
      if (!uploaded) return;
      const newPhoto = {
        id: `photo-${Date.now()}`,
        url: uploaded.url,
        caption: newPhotoCaption.trim() || 'Photographie professionnelle',
        category: newPhotoCategory,
        uploadedAt: new Date().toISOString(),
      };
      const next: PortfolioData = {
        ...draft,
        gallery: [newPhoto, ...draft.gallery],
      };
      await persistDraft(next, 'Photographie ajoutée à la galerie.');
      setNewPhotoFile(null);
      setNewPhotoPreview(null);
      setNewPhotoCaption('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erreur d’envoi du fichier.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string, url: string) => {
    const next: PortfolioData = {
      ...draft,
      gallery: draft.gallery.filter((g) => g.id !== photoId),
      profile: {
        ...draft.profile,
        heroPhotoId: draft.profile.heroPhotoId === photoId ? null : draft.profile.heroPhotoId,
        aboutPhotoId: draft.profile.aboutPhotoId === photoId ? null : draft.profile.aboutPhotoId,
      },
    };
    await persistDraft(next, 'Photographie supprimée.');
    if (adminToken && url.startsWith('/api/files/')) {
      const filename = url.replace('/api/files/', '');
      await fetch(`/api/admin/files/${encodeURIComponent(filename)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => undefined);
    }
  };

  const handleUploadCustomCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorBanner(null);
    try {
      const uploaded = await uploadFileToServer(file);
      if (!uploaded || uploaded.type !== 'pdf') {
        throw new Error('Veuillez sélectionner un fichier PDF valide.');
      }
      const next: PortfolioData = {
        ...draft,
        profile: {
          ...draft.profile,
          customCvUrl: uploaded.url,
          customCvName: file.name,
        },
      };
      await persistDraft(next, 'CV PDF personnalisé enregistré.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erreur upload CV.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadCertificate = async (
    eduId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorBanner(null);
    try {
      const uploaded = await uploadFileToServer(file);
      if (!uploaded) return;
      const next: PortfolioData = {
        ...draft,
        education: draft.education.map((edu) =>
          edu.id === eduId
            ? {
                ...edu,
                certificateUrl: uploaded.url,
                certificateName: file.name,
                certificateType: uploaded.type,
              }
            : edu
        ),
      };
      await persistDraft(next, 'Attestation / certificat enregistré.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erreur upload certificat.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadProjectImage = async (
    projectId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorBanner(null);
    try {
      const uploaded = await uploadFileToServer(file);
      if (!uploaded || uploaded.type !== 'image') {
        throw new Error('Veuillez sélectionner une image JPG, PNG ou WEBP.');
      }
      const next: PortfolioData = {
        ...draft,
        projects: draft.projects.map((p) =>
          p.id === projectId ? { ...p, imageUrl: uploaded.url } : p
        ),
      };
      await persistDraft(next, 'Image du projet mise à jour.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erreur upload image projet.');
    } finally {
      setUploading(false);
    }
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(msg.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ read: !msg.read }),
    });
    if (res.ok) {
      void loadMessages();
    }
  };

  const deleteMessage = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  // ============================================================================
  // UNAUTHENTICATED VIEW (Login or First-Run Admin Claim)
  // ============================================================================
  if (!adminToken) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0D] px-6 py-16">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#C8A45D] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Retour au portfolio public</span>
          </button>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C8A45D]/40 bg-[#C8A45D]/10">
              <ShieldCheck className="h-6 w-6 text-[#C8A45D]" />
            </div>

            <h1 className="mt-5 font-display text-3xl font-semibold text-[#0B0B0D] dark:text-white">
              {authStatus?.canClaim
                ? 'Initialiser votre accès administrateur'
                : 'Administration du portfolio'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {authStatus?.canClaim
                ? 'Aucun mot de passe administrateur n’est encore défini sur ce serveur. Choisissez votre mot de passe privé pour sécuriser l’espace d’édition.'
                : 'Connectez-vous pour gérer vos photographies, projets, compétences, formations, CV et messages reçus.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {authStatus?.canClaim
                    ? 'Nouveau mot de passe administrateur (min. 8 caractères)'
                    : 'Mot de passe administrateur'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={authStatus?.canClaim ? 8 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                />
              </div>

              {authStatus?.canClaim && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Confirmer le mot de passe
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy || !authStatus}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C8A45D] px-5 py-3 text-sm font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b] cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {authBusy
                    ? 'Vérification...'
                    : authStatus?.canClaim
                      ? 'Créer et activer mon accès'
                      : 'Se connecter'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  // ============================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // ============================================================================
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profil & Textes', icon: <User className="h-4 w-4" /> },
    { id: 'contact', label: 'Coordonnées', icon: <Globe className="h-4 w-4" /> },
    { id: 'gallery', label: 'Galerie Photos', icon: <Camera className="h-4 w-4" /> },
    { id: 'skills', label: 'Compétences', icon: <Sliders className="h-4 w-4" /> },
    { id: 'education', label: 'Parcours & PDF', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'projects', label: 'Projets', icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'experiences', label: 'Expériences & Langues', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'messages', label: 'Messagerie', icon: <Inbox className="h-4 w-4" /> },
    { id: 'guide', label: 'Guide Déploiement', icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0D] text-[#0B0B0D] dark:text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#131317]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voir le site</span>
            </button>
            <h1 className="font-display text-xl font-semibold">
              Administration — {draft.profile.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {saveFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>{saveFeedback}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => persistDraft(draft)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#b8934b] cursor-pointer disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Enregistrement...' : 'Enregistrer tout'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-rose-500 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 lg:flex-col">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#C8A45D] text-[#0B0B0D] font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {errorBanner && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-600 dark:text-rose-300">
              {errorBanner}
            </div>
          )}

          {/* TAB 1: PROFIL & TEXTES */}
          {activeTab === 'profile' && (
            <div className="space-y-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <h2 className="font-display text-2xl font-semibold">Identité, textes & CV PDF</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Nom affiché
                  </label>
                  <input
                    type="text"
                    value={draft.profile.name}
                    onChange={(e) =>
                      setDraft({ ...draft, profile: { ...draft.profile, name: e.target.value } })
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Titre professionnel (FR)
                  </label>
                  <input
                    type="text"
                    value={draft.profile.titleFr}
                    onChange={(e) =>
                      setDraft({ ...draft, profile: { ...draft.profile, titleFr: e.target.value } })
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Phrase d’accroche (Accueil)
                </label>
                <input
                  type="text"
                  value={draft.profile.taglineFr}
                  onChange={(e) =>
                    setDraft({ ...draft, profile: { ...draft.profile, taglineFr: e.target.value } })
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Courte présentation (Accueil)
                </label>
                <textarea
                  rows={2}
                  value={draft.profile.shortBioFr}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      profile: { ...draft.profile, shortBioFr: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Paragraphes « À propos de moi » (un paragraphe par ligne)
                </label>
                <textarea
                  rows={8}
                  value={draft.profile.aboutParagraphsFr.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      profile: {
                        ...draft.profile,
                        aboutParagraphsFr: e.target.value.split('\n').filter(Boolean),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Titre section Objectifs
                  </label>
                  <input
                    type="text"
                    value={draft.profile.objectivesTitleFr}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, objectivesTitleFr: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Citation inspirante (Objectifs)
                  </label>
                  <input
                    type="text"
                    value={draft.profile.objectivesQuoteFr}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, objectivesQuoteFr: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* CV PDF Upload */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-5">
                <h3 className="text-sm font-semibold">CV téléchargeable en PDF</h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Par défaut, le site génère automatiquement un CV PDF propre à partir de vos
                  données. Vous pouvez aussi importer votre propre fichier CV PDF ici.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#b8934b] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Importation...' : 'Importer mon CV (PDF)'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleUploadCustomCv}
                    />
                  </label>
                  {draft.profile.customCvUrl && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-zinc-600 dark:text-zinc-300">
                        Actif : {draft.profile.customCvName || 'CV personnalisé'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          persistDraft({
                            ...draft,
                            profile: { ...draft.profile, customCvUrl: null, customCvName: null },
                          })
                        }
                        className="text-rose-500 underline cursor-pointer"
                      >
                        Revenir au CV auto-généré
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COORDONNÉES & RÉSEAUX */}
          {activeTab === 'contact' && (
            <div className="space-y-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <h2 className="font-display text-2xl font-semibold">Coordonnées & Réseaux sociaux</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(
                  [
                    { key: 'email', label: 'Email professionnel' },
                    { key: 'phone', label: 'Téléphone' },
                    { key: 'whatsapp', label: 'Numéro WhatsApp (active le bouton direct)' },
                    { key: 'location', label: 'Localisation' },
                    { key: 'website', label: 'Site web' },
                    { key: 'github', label: 'URL GitHub' },
                    { key: 'tiktok', label: 'URL TikTok' },
                    { key: 'linkedin', label: 'URL LinkedIn' },
                    { key: 'otherSocial', label: 'Autre réseau social (URL)' },
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={draft.contact[field.key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, [field.key]: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GALERIE PHOTOS */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddGalleryPhoto}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold">
                  Ajouter une photographie réelle
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Formats acceptés : JPG, PNG, WEBP (max 10 Mo). Une fois importée, vous pouvez la
                  définir comme photo principale de l’accueil ou photo À propos.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Fichier image
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required
                      onChange={handleGalleryFileSelect}
                      className="mt-1 block w-full text-xs text-zinc-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#C8A45D] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B0B0D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Catégorie
                    </label>
                    <select
                      value={newPhotoCategory}
                      onChange={(e) => setNewPhotoCategory(e.target.value as GalleryCategory)}
                      className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                    >
                      {GALLERY_CAT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Légende
                    </label>
                    <input
                      type="text"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="Ex: Portrait professionnel à Casablanca"
                      className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {newPhotoPreview && (
                  <div className="max-w-xs overflow-hidden rounded-xl border border-zinc-300 dark:border-zinc-700">
                    <img
                      src={newPhotoPreview}
                      alt="Prévisualisation"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!newPhotoFile || uploading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#b8934b] cursor-pointer disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'Importation...' : 'Ajouter à la galerie'}</span>
                </button>
              </form>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {draft.gallery.map((photo) => {
                  const isHero = draft.profile.heroPhotoId === photo.id;
                  const isAbout = draft.profile.aboutPhotoId === photo.id;
                  return (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317]"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="space-y-3 p-4">
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              gallery: draft.gallery.map((g) =>
                                g.id === photo.id ? { ...g, caption: e.target.value } : g
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-2.5 py-1.5 text-xs"
                        />

                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              persistDraft(
                                {
                                  ...draft,
                                  profile: { ...draft.profile, heroPhotoId: photo.id },
                                },
                                'Photo principale Accueil mise à jour.'
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                              isHero
                                ? 'bg-[#C8A45D] text-[#0B0B0D]'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            {isHero && <Check className="h-3 w-3" />}
                            <span>Photo Accueil</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              persistDraft(
                                {
                                  ...draft,
                                  profile: { ...draft.profile, aboutPhotoId: photo.id },
                                },
                                'Photo À propos mise à jour.'
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                              isAbout
                                ? 'bg-[#C8A45D] text-[#0B0B0D]'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            {isAbout && <Check className="h-3 w-3" />}
                            <span>Photo À propos</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(photo.id, photo.url)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2.5 py-1 text-[11px] font-medium text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: COMPÉTENCES */}
          {activeTab === 'skills' && (
            <div className="space-y-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold">Gestion des compétences</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Ajustez librement vos niveaux (ou laissez « À définir ») sans inventer
                    d’évaluation automatique.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      skills: [
                        ...draft.skills,
                        {
                          id: `sk-${Date.now()}`,
                          name: 'Nouvelle compétence',
                          category: 'web',
                          level: null,
                          levelNote: 'À définir',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium hover:border-[#C8A45D] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C8A45D]" />
                  <span>Ajouter une compétence</span>
                </button>
              </div>

              <div className="space-y-3">
                {draft.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="grid grid-cols-1 items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-4 md:grid-cols-12"
                  >
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          skills: draft.skills.map((s) =>
                            s.id === skill.id ? { ...s, name: e.target.value } : s
                          ),
                        })
                      }
                      className="md:col-span-4 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-1.5 text-sm"
                    />

                    <select
                      value={skill.category}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          skills: draft.skills.map((s) =>
                            s.id === skill.id
                              ? { ...s, category: e.target.value as SkillCategory }
                              : s
                          ),
                        })
                      }
                      className="md:col-span-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-2.5 py-1.5 text-xs"
                    >
                      <option value="web">Développement web</option>
                      <option value="multimedia">Multimédia</option>
                      <option value="tools">Outils</option>
                    </select>

                    <div className="md:col-span-3 flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={skill.level ?? 0}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDraft({
                            ...draft,
                            skills: draft.skills.map((s) =>
                              s.id === skill.id ? { ...s, level: val, levelNote: '' } : s
                            ),
                          });
                        }}
                        className="w-full accent-[#C8A45D]"
                      />
                      <span className="font-mono-tabular w-12 text-right text-xs">
                        {skill.level !== null ? `${skill.level}%` : '—'}
                      </span>
                    </div>

                    <input
                      type="text"
                      placeholder="Note (ex: En progression)"
                      value={skill.levelNote || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          skills: draft.skills.map((s) =>
                            s.id === skill.id ? { ...s, levelNote: e.target.value } : s
                          ),
                        })
                      }
                      className="md:col-span-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-2.5 py-1.5 text-xs"
                    />

                    <div className="md:col-span-1 flex justify-end gap-1">
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            skills: draft.skills.filter((s) => s.id !== skill.id),
                          })
                        }
                        className="rounded-md p-1.5 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PARCOURS & CERTIFICATS */}
          {activeTab === 'education' && (
            <div className="space-y-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold">
                  Formations & Certificats PDF/Image
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      education: [
                        ...draft.education,
                        {
                          id: `edu-${Date.now()}`,
                          period: '2026',
                          degree: 'Nouvelle formation / Certificat',
                          institution: 'Établissement',
                          location: 'Casablanca, Maroc',
                          status: 'validated',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium hover:border-[#C8A45D] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C8A45D]" />
                  <span>Ajouter une formation</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <input
                        type="text"
                        value={edu.period}
                        placeholder="Année / Période"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            education: draft.education.map((item) =>
                              item.id === edu.id ? { ...item, period: e.target.value } : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={edu.degree}
                        placeholder="Diplôme"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            education: draft.education.map((item) =>
                              item.id === edu.id ? { ...item, degree: e.target.value } : item
                            ),
                          })
                        }
                        className="sm:col-span-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                      <select
                        value={edu.status}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            education: draft.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, status: e.target.value as EducationStatus }
                                : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      >
                        <option value="validated">Diplôme validé</option>
                        <option value="in_progress">Formation en cours</option>
                        <option value="planned">Formation envisagée</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={edu.institution}
                        placeholder="Établissement"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            education: draft.education.map((item) =>
                              item.id === edu.id ? { ...item, institution: e.target.value } : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={edu.location}
                        placeholder="Ville / Pays"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            education: draft.education.map((item) =>
                              item.id === edu.id ? { ...item, location: e.target.value } : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:border-[#C8A45D] cursor-pointer">
                          <FileText className="h-3.5 w-3.5 text-[#C8A45D]" />
                          <span>Importer attestation (PDF/Image)</span>
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => handleUploadCertificate(edu.id, e)}
                          />
                        </label>
                        {edu.certificateUrl && (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400">
                            Fichier joint : {edu.certificateName}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            education: draft.education.filter((item) => item.id !== edu.id),
                          })
                        }
                        className="text-xs text-rose-500 hover:underline cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PROJETS */}
          {activeTab === 'projects' && (
            <div className="space-y-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold">Gestion des projets</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      projects: [
                        {
                          id: `proj-${Date.now()}`,
                          title: 'NOUVEAU PROJET',
                          description: 'Description du projet...',
                          technologies: ['React', 'TypeScript'],
                          status: 'in_progress',
                          imageUrl: '/src/assets/images/project_personal_lab_1795788284583.jpg',
                          liveUrl: '',
                          githubUrl: '',
                        },
                        ...draft.projects,
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8A45D] px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#b8934b] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Nouveau projet</span>
                </button>
              </div>

              <div className="space-y-5">
                {draft.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.map((p) =>
                              p.id === proj.id ? { ...p, title: e.target.value } : p
                            ),
                          })
                        }
                        className="sm:col-span-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-sm font-semibold"
                      />
                      <select
                        value={proj.status}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, status: e.target.value as ProjectStatus }
                                : p
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      >
                        <option value="concept">Concept en préparation</option>
                        <option value="in_progress">En cours</option>
                        <option value="completed">Réalisation finalisée</option>
                        <option value="evolving">Espace évolutif</option>
                      </select>
                    </div>

                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          projects: draft.projects.map((p) =>
                            p.id === proj.id ? { ...p, description: e.target.value } : p
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Technologies (séparées par virgule)"
                        value={proj.technologies.join(', ')}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.map((p) =>
                              p.id === proj.id
                                ? {
                                    ...p,
                                    technologies: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : p
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="URL du projet en ligne"
                        value={proj.liveUrl || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.map((p) =>
                              p.id === proj.id ? { ...p, liveUrl: e.target.value } : p
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="URL dépôt GitHub"
                        value={proj.githubUrl || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.map((p) =>
                              p.id === proj.id ? { ...p, githubUrl: e.target.value } : p
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:border-[#C8A45D] cursor-pointer">
                        <Upload className="h-3.5 w-3.5 text-[#C8A45D]" />
                        <span>Changer l’image du projet</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleUploadProjectImage(proj.id, e)}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.filter((p) => p.id !== proj.id),
                          })
                        }
                        className="text-xs text-rose-500 hover:underline cursor-pointer"
                      >
                        Supprimer ce projet
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: EXPÉRIENCES & LANGUES */}
          {activeTab === 'experiences' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold">Expériences professionnelles</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        experiences: [
                          ...draft.experiences,
                          {
                            id: `exp-${Date.now()}`,
                            role: 'Nouveau poste',
                            company: 'Entreprise',
                            location: 'Casablanca, Maroc',
                            period: '2026',
                            missions: ['Mission principale...'],
                            highlights: ['Qualité clé'],
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:border-[#C8A45D] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8A45D]" />
                    <span>Ajouter</span>
                  </button>
                </div>

                {draft.experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={exp.role}
                        placeholder="Poste"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            experiences: draft.experiences.map((item) =>
                              item.id === exp.id ? { ...item, role: e.target.value } : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        placeholder="Entreprise / Structure"
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            experiences: draft.experiences.map((item) =>
                              item.id === exp.id ? { ...item, company: e.target.value } : item
                            ),
                          })
                        }
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Missions (une par ligne)"
                      value={exp.missions.join('\n')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          experiences: draft.experiences.map((item) =>
                            item.id === exp.id
                              ? { ...item, missions: e.target.value.split('\n').filter(Boolean) }
                              : item
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Qualités mises en valeur (séparées par virgule)"
                      value={exp.highlights.join(', ')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          experiences: draft.experiences.map((item) =>
                            item.id === exp.id
                              ? {
                                  ...item,
                                  highlights: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : item
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold">Langues</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        languages: [
                          ...draft.languages,
                          { id: `lang-${Date.now()}`, name: 'Nouvelle langue', proficiency: 'Notions' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:border-[#C8A45D] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8A45D]" />
                    <span>Ajouter une langue</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {draft.languages.map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] p-3"
                    >
                      <input
                        type="text"
                        value={l.name}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            languages: draft.languages.map((item) =>
                              item.id === l.id ? { ...item, name: e.target.value } : item
                            ),
                          })
                        }
                        className="w-1/3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-2.5 py-1.5 text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={l.proficiency}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            languages: draft.languages.map((item) =>
                              item.id === l.id ? { ...item, proficiency: e.target.value } : item
                            ),
                          })
                        }
                        className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            languages: draft.languages.filter((item) => item.id !== l.id),
                          })
                        }
                        className="p-1 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: MESSAGERIE */}
          {activeTab === 'messages' && (
            <div className="space-y-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold">Messages reçus</h2>
                <button
                  type="button"
                  onClick={() => loadMessages()}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:border-[#C8A45D] cursor-pointer"
                >
                  Actualiser
                </button>
              </div>

              {loadingMessages ? (
                <p className="text-sm text-zinc-500">Chargement des messages...</p>
              ) : messages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500">
                  Aucun message reçu pour le moment.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <article
                      key={msg.id}
                      className={`rounded-xl border p-4 ${
                        msg.read
                          ? 'border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D]'
                          : 'border-[#C8A45D]/60 bg-[#C8A45D]/5'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{msg.subject}</p>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            De : {msg.fullName} ({msg.email}) ·{' '}
                            {new Date(msg.createdAt).toLocaleString('fr-FR')} ·{' '}
                            {msg.emailDelivered
                              ? 'Email transmis'
                              : 'Enregistré en messagerie locale'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleMessageRead(msg)}
                            className="rounded-md border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            {msg.read ? 'Marquer non lu' : 'Marquer lu'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMessage(msg.id)}
                            className="rounded-md border border-rose-500/40 px-2.5 py-1 text-[11px] text-rose-500 cursor-pointer"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                        {msg.message}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 9: GUIDE DE DÉPLOIEMENT */}
          {activeTab === 'guide' && (
            <div className="space-y-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <h2 className="font-display text-2xl font-semibold text-[#0B0B0D] dark:text-white">
                Guide simple pour publier cherifbalde.com
              </h2>
              <p>
                Retrouvez également le guide complet et détaillé dans le fichier{' '}
                <code className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-xs">
                  GUIDE_DEPLOIEMENT.md
                </code>{' '}
                à la racine du projet.
              </p>

              <div className="space-y-4">
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                  <h3 className="font-semibold text-[#0B0B0D] dark:text-white">
                    1. Variables d’environnement importantes
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Définissez <code>ADMIN_PASSWORD</code> pour verrouiller l’accès admin, et{' '}
                    <code>RESEND_API_KEY</code> (gratuit sur resend.com) pour recevoir directement
                    les messages du formulaire de contact sur{' '}
                    <code>baldecherifnianao01@gmail.com</code>.
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                  <h3 className="font-semibold text-[#0B0B0D] dark:text-white">
                    2. Commandes VS Code
                  </h3>
                  <p className="mt-1 font-mono-tabular text-xs text-zinc-600 dark:text-zinc-400">
                    npm install → npm run dev (développement local sur port 3000) → npm run build
                    (production)
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                  <h3 className="font-semibold text-[#0B0B0D] dark:text-white">
                    3. Publication GitHub, Vercel & Domaine cherifbalde.com
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Poussez votre projet sur GitHub, connectez votre dépôt dans Vercel (ou
                    Render/Railway pour garder le serveur Express complet avec stockage disque),
                    puis ajoutez le domaine personnalisé <code>cherifbalde.com</code> dans
                    Settings → Domains et copiez les enregistrements DNS (A / CNAME) chez votre
                    registraire.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
