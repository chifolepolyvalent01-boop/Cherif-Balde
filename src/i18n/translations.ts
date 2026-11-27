import { LanguageCode } from '../types/portfolio.ts';

export const UI_TRANSLATIONS: Record<
  LanguageCode,
  {
    nav: {
      home: string;
      about: string;
      education: string;
      projects: string;
      gallery: string;
      contact: string;
      contactCta: string;
    };
    hero: {
      discoverBtn: string;
      contactBtn: string;
      downloadCvBtn: string;
      downloadingCv: string;
      photoPlaceholderTitle: string;
      photoPlaceholderHint: string;
      sharePortfolio: string;
      linkCopied: string;
    };
    sections: {
      aboutKicker: string;
      aboutTitle: string;
      educationKicker: string;
      educationTitle: string;
      educationSubtitle: string;
      skillsKicker: string;
      skillsTitle: string;
      skillsSubtitle: string;
      projectsKicker: string;
      projectsTitle: string;
      projectsSubtitle: string;
      experiencesKicker: string;
      experiencesTitle: string;
      languagesKicker: string;
      languagesTitle: string;
      objectivesKicker: string;
      interestsKicker: string;
      interestsTitle: string;
      galleryKicker: string;
      galleryTitle: string;
      gallerySubtitle: string;
      contactKicker: string;
      contactTitle: string;
      contactSubtitle: string;
    };
    status: {
      validated: string;
      in_progress: string;
      planned: string;
      concept: string;
      completed: string;
      evolving: string;
    };
    skillCategories: {
      web: string;
      multimedia: string;
      tools: string;
    };
    contactForm: {
      fullName: string;
      email: string;
      subject: string;
      message: string;
      send: string;
      sending: string;
      whatsappDirect: string;
    };
    footer: {
      rights: string;
      adminAccess: string;
      backToTop: string;
    };
  }
> = {
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À propos',
      education: 'Parcours',
      projects: 'Projets',
      gallery: 'Galerie',
      contact: 'Contact',
      contactCta: 'Me contacter',
    },
    hero: {
      discoverBtn: 'Découvrir mon parcours',
      contactBtn: 'Me contacter',
      downloadCvBtn: 'Télécharger mon CV',
      downloadingCv: 'Génération du CV...',
      photoPlaceholderTitle: 'Photographie professionnelle',
      photoPlaceholderHint: 'À importer depuis l’espace Administration / Galerie',
      sharePortfolio: 'Partager le portfolio',
      linkCopied: 'Lien copié',
    },
    sections: {
      aboutKicker: 'Identité & Parcours',
      aboutTitle: 'À propos de moi',
      educationKicker: 'Formation',
      educationTitle: 'Mon parcours académique',
      educationSubtitle:
        'Du Sénégal au Maroc, une progression scientifique puis technologique dédiée au développement web et au multimédia.',
      skillsKicker: 'Savoir-faire',
      skillsTitle: 'Mes compétences',
      skillsSubtitle:
        'Domaines techniques, créatifs et outils maîtrisés. Les niveaux sont administrables librement depuis le tableau de bord.',
      projectsKicker: 'Réalisations & Concepts',
      projectsTitle: 'Mes projets',
      projectsSubtitle:
        'Concepts numériques, plateformes e-commerce et projets personnels en cours d’évolution.',
      experiencesKicker: 'Parcours professionnel',
      experiencesTitle: 'Expériences professionnelles',
      languagesKicker: 'Communication',
      languagesTitle: 'Langues',
      objectivesKicker: 'Vision & Ambitions',
      interestsKicker: 'Équilibre & Curiosité',
      interestsTitle: "Centres d'intérêt",
      galleryKicker: 'Photographies personnelles',
      galleryTitle: 'Galerie professionnelle',
      gallerySubtitle:
        'Espace dédié exclusivement à mes photographies réelles (portraits, environnement de travail, présentations et événements).',
      contactKicker: 'Échangeons',
      contactTitle: 'Me contacter',
      contactSubtitle:
        'Disponible à Casablanca et à l’international pour des opportunités, collaborations ou projets numériques.',
    },
    status: {
      validated: 'Diplôme validé',
      in_progress: 'Formation en cours',
      planned: 'Formation envisagée',
      concept: 'Concept en préparation',
      completed: 'Réalisation finalisée',
      evolving: 'Espace évolutif',
    },
    skillCategories: {
      web: 'A. Développement web',
      multimedia: 'B. Multimédia',
      tools: 'C. Outils',
    },
    contactForm: {
      fullName: 'Nom complet',
      email: 'Adresse email',
      subject: 'Objet du message',
      message: 'Votre message',
      send: 'Envoyer le message',
      sending: 'Envoi en cours...',
      whatsappDirect: 'Écrire sur WhatsApp',
    },
    footer: {
      rights: 'Tous droits réservés.',
      adminAccess: 'Administration',
      backToTop: 'Haut de page',
    },
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      education: 'Education',
      projects: 'Projects',
      gallery: 'Gallery',
      contact: 'Contact',
      contactCta: 'Contact me',
    },
    hero: {
      discoverBtn: 'Explore my journey',
      contactBtn: 'Contact me',
      downloadCvBtn: 'Download CV',
      downloadingCv: 'Preparing CV...',
      photoPlaceholderTitle: 'Professional Portrait',
      photoPlaceholderHint: 'Upload your real portrait in the Admin Gallery',
      sharePortfolio: 'Share portfolio',
      linkCopied: 'Link copied',
    },
    sections: {
      aboutKicker: 'Identity & Story',
      aboutTitle: 'About me',
      educationKicker: 'Academic Path',
      educationTitle: 'Education timeline',
      educationSubtitle:
        'From Senegal to Morocco, a scientific foundation evolving into web engineering and multimedia.',
      skillsKicker: 'Capabilities',
      skillsTitle: 'Skills & tools',
      skillsSubtitle:
        'Technical, creative, and tooling domains with levels managed directly from the admin dashboard.',
      projectsKicker: 'Works & Concepts',
      projectsTitle: 'Selected projects',
      projectsSubtitle: 'Digital concepts, e-commerce platforms, and evolving personal projects.',
      experiencesKicker: 'Work History',
      experiencesTitle: 'Professional experience',
      languagesKicker: 'Communication',
      languagesTitle: 'Languages',
      objectivesKicker: 'Vision & Goals',
      interestsKicker: 'Curiosity',
      interestsTitle: 'Personal interests',
      galleryKicker: 'Photography',
      galleryTitle: 'Professional gallery',
      gallerySubtitle:
        'Dedicated space exclusively for authentic personal photographs (portraits, workspace, and events).',
      contactKicker: 'Get in touch',
      contactTitle: 'Contact',
      contactSubtitle:
        'Based in Casablanca and available globally for roles, collaborations, and digital projects.',
    },
    status: {
      validated: 'Validated degree',
      in_progress: 'In progress',
      planned: 'Planned degree',
      concept: 'Concept in progress',
      completed: 'Completed',
      evolving: 'Evolving category',
    },
    skillCategories: {
      web: 'A. Web Development',
      multimedia: 'B. Multimedia',
      tools: 'C. Tools',
    },
    contactForm: {
      fullName: 'Full name',
      email: 'Email address',
      subject: 'Subject',
      message: 'Message',
      send: 'Send message',
      sending: 'Sending...',
      whatsappDirect: 'Chat on WhatsApp',
    },
    footer: {
      rights: 'All rights reserved.',
      adminAccess: 'Admin Dashboard',
      backToTop: 'Back to top',
    },
  },
};
