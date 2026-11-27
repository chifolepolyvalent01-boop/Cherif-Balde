export type LanguageCode = 'fr' | 'en';

export type SkillCategory = 'web' | 'multimedia' | 'tools';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  /** null means not yet defined by Cherif (never invent expertise levels) */
  level: number | null;
  levelNote?: string;
}

export type EducationStatus = 'validated' | 'in_progress' | 'planned';

export interface EducationItem {
  id: string;
  period: string;
  degree: string;
  institution: string;
  location: string;
  status: EducationStatus;
  description?: string;
  certificateUrl?: string;
  certificateName?: string;
  certificateType?: 'pdf' | 'image';
}

export type ProjectStatus = 'concept' | 'in_progress' | 'completed' | 'evolving';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  status: ProjectStatus;
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  missions: string[];
  highlights: string[];
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export type GalleryCategory =
  | 'portrait'
  | 'professional'
  | 'workspace'
  | 'presentation'
  | 'events'
  | 'other';

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  category: GalleryCategory;
  uploadedAt: string;
}

export interface ContactInfo {
  fullName: string;
  email: string;
  location: string;
  website: string;
  phone: string;
  whatsapp: string;
  github: string;
  tiktok: string;
  linkedin: string;
  otherSocial: string;
}

export interface PortfolioProfile {
  name: string;
  titleFr: string;
  titleEn: string;
  taglineFr: string;
  taglineEn: string;
  shortBioFr: string;
  shortBioEn: string;
  availabilityFr: string;
  availabilityEn: string;
  aboutParagraphsFr: string[];
  aboutParagraphsEn: string[];
  objectivesTitleFr: string;
  objectivesTitleEn: string;
  objectivesFr: string[];
  objectivesEn: string[];
  objectivesQuoteFr: string;
  objectivesQuoteEn: string;
  interestsFr: { id: string; label: string; icon: string }[];
  interestsEn: { id: string; label: string; icon: string }[];
  heroPhotoId: string | null;
  aboutPhotoId: string | null;
  customCvUrl: string | null;
  customCvName: string | null;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
  emailDelivered: boolean;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  contact: ContactInfo;
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  languages: LanguageItem[];
  gallery: GalleryPhoto[];
}
