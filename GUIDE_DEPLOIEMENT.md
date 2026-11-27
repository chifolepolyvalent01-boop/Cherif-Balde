# Guide d’installation, de personnalisation et de mise en ligne — Portfolio de Cherif BALDE

Ce guide a été rédigé de manière simple et progressive pour vous permettre de comprendre, modifier et publier votre site sur **https://cherifbalde.com**.

---

## 1. Architecture des dossiers du projet

- `index.html` : Page HTML principale, balises SEO (titre, description, OpenGraph, Schema.org) et polices Google Fonts.
- `public/favicon.svg` : Icône personnalisée « CB » affichée dans l’onglet du navigateur.
- `server.ts` : Serveur backend Express (authentification sécurisée, sauvegarde des modifications, upload des photos/PDF, génération du CV PDF, envoi des messages).
- `src/server/store.ts` : Gestion sécurisée des données persistantes (`data/portfolio.json`, `data/messages.json`, `data/auth.json`) et stockage des fichiers importés (`data/uploads/`).
- `src/server/pdfGenerator.ts` : Générateur automatique de votre CV au format PDF.
- `src/types/portfolio.ts` : Définition TypeScript de toutes les données du portfolio.
- `src/data/defaultPortfolio.ts` : Contenu initial de votre portfolio (biographie, parcours, compétences, projets, expériences, langues).
- `src/i18n/translations.ts` : Dictionnaire bilingue Français / Anglais (`FR` / `EN`).
- `src/context/PortfolioContext.tsx` : Gestion globale du thème (sombre/clair), de la langue, de la navigation et de la session administrateur.
- `src/components/` : Composants visuels réutilisables (Barre de navigation, Accueil, À propos, Parcours, Compétences, Projets, Expériences, Langues, Objectifs, Centres d’intérêt, Galerie, Contact, Pied de page, Administration).

---

## 2. Commandes à exécuter dans le terminal VS Code

Ouvrez le dossier du projet dans **Visual Studio Code**, puis ouvrez le terminal (`Ctrl + ù` ou `Terminal -> Nouveau terminal`) :

1. **Installer les dépendances :**
   ```bash
   npm install
   ```
2. **Créer votre fichier de configuration local :**
   Copiez `.env.example` vers `.env` puis renseignez vos variables (par exemple `ADMIN_PASSWORD` et `RESEND_API_KEY`).
3. **Lancer le site en mode développement :**
   ```bash
   npm run dev
   ```
   Ouvrez votre navigateur sur `http://localhost:3000`.
4. **Vérifier les types et compiler pour la production :**
   ```bash
   npm run lint
   npm run build
   ```
5. **Lancer en mode production :**
   ```bash
   npm start
   ```

---

## 3. Configuration de l’administration (`/admin`) et des emails

- Rendez-vous sur **`/admin`** dans votre navigateur.
- Si vous n’avez pas encore défini `ADMIN_PASSWORD` dans `.env`, un formulaire d’initialisation unique vous permet de créer votre mot de passe privé (haché automatiquement côté serveur avec `scrypt`).
- Pour recevoir directement les messages du formulaire de contact sur **`baldecherifnianao01@gmail.com`** :
  1. Créez un compte gratuit sur [Resend](https://resend.com).
  2. Créez une clé API (`RESEND_API_KEY`) et ajoutez-la dans vos variables d’environnement.
  3. Sans clé Resend configurée, les messages sont tout de même enregistrés dans votre messagerie interne consultable depuis `/admin` (onglet **Messagerie**).

---

## 4. Connexion à GitHub

1. Créez un nouveau dépôt privé ou public sur [GitHub](https://github.com/new) (ex: `cherifbalde-portfolio`).
2. Dans le terminal VS Code :
   ```bash
   git init
   git add .
   git commit -m "Version initiale du portfolio de Cherif Balde"
   git branch -M main
   git remote add origin https://github.com/VOTRE_COMPTE/cherifbalde-portfolio.git
   git push -u origin main
   ```
   *(Le fichier `.gitignore` protège automatiquement vos fichiers `.env` et le dossier `data/`).*

---

## 5. Déploiement en production & Migration Supabase (pour Vercel)

### Option A — Hébergement Node.js complet (Render / Railway / Fly.io)
Parce que `server.ts` gère le backend Express et l’upload de fichiers sur disque (`data/`), vous pouvez déployer directement ce dépôt sur **Render** ou **Railway** avec :
- Build Command : `npm install && npm run build`
- Start Command : `npm start`
- Variables d’environnement : `ADMIN_PASSWORD`, `RESEND_API_KEY`, `SESSION_SECRET`.

### Option B — Déploiement Vercel + Supabase (PostgreSQL, Auth & Storage)
Vercel étant une plateforme serverless sans disque persistant, pour stocker vos photos et modifications sur Vercel de manière permanente :
1. Créez un projet sur [Supabase](https://supabase.com).
2. Dans **SQL Editor**, créez les tables `portfolio_state` (JSONB), `contact_messages`, et un bucket **Storage** public nommé `portfolio-media`.
3. Dans **Vercel** :
   - Connectez votre dépôt GitHub (`Add New Project -> Import`).
   - Ajoutez vos variables d’environnement (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `RESEND_API_KEY`).
   - Cliquez sur **Deploy**.

---

## 6. Connecter votre nom de domaine `cherifbalde.com`

1. Dans votre tableau de bord d’hébergement (Vercel ou Render) : allez dans **Settings → Domains** et ajoutez `cherifbalde.com` et `www.cherifbalde.com`.
2. Chez votre registraire de nom de domaine (Namecheap, OVH, Cloudflare, GoDaddy, etc.), ouvrez la **Zone DNS** et ajoutez les enregistrements indiqués par votre hébergeur :
   - Enregistrement **A** (`@`) vers l’IP fournie (pour Vercel : `76.76.21.21`).
   - Enregistrement **CNAME** (`www`) vers `cname.vercel-dns.com` (ou l’adresse fournie par votre hébergeur).
3. Attendez la propagation DNS (15 minutes à quelques heures) : le certificat HTTPS (SSL) s’active automatiquement.
