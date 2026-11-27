import { AdminDashboard } from './components/AdminDashboard.tsx';
import { Footer, NotFoundPage } from './components/FooterAndPages.tsx';
import { AboutSection, HeroSection } from './components/HeroAndAbout.tsx';
import { Navbar } from './components/Navbar.tsx';
import {
  ContactSection,
  GallerySection,
  InterestsSection,
  ObjectivesSection,
} from './components/ObjectivesGalleryContact.tsx';
import { EducationSection, SkillsSection } from './components/ParcoursAndSkills.tsx';
import {
  ExperienceSection,
  LanguagesSection,
  ProjectsSection,
} from './components/ProjectsAndExperience.tsx';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext.tsx';

function PortfolioRouter() {
  const { currentPath } = usePortfolio();
  const normalized = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  if (normalized === '/admin') {
    return <AdminDashboard />;
  }

  const renderPageContent = () => {
    switch (normalized) {
      case '/':
        return (
          <main>
            <HeroSection />
            <AboutSection />
            <EducationSection />
            <SkillsSection />
            <ProjectsSection />
            <ExperienceSection />
            <LanguagesSection />
            <ObjectivesSection />
            <InterestsSection />
            <GallerySection />
            <ContactSection />
          </main>
        );
      case '/a-propos':
        return (
          <main>
            <AboutSection />
          </main>
        );
      case '/parcours':
        return (
          <main>
            <EducationSection />
          </main>
        );
      case '/competences':
        return (
          <main>
            <SkillsSection />
          </main>
        );
      case '/projets':
        return (
          <main>
            <ProjectsSection />
          </main>
        );
      case '/experiences':
        return (
          <main>
            <ExperienceSection />
          </main>
        );
      case '/langues':
        return (
          <main>
            <LanguagesSection />
          </main>
        );
      case '/objectifs':
        return (
          <main>
            <ObjectivesSection />
          </main>
        );
      case '/interets':
        return (
          <main>
            <InterestsSection />
          </main>
        );
      case '/galerie':
        return (
          <main>
            <GallerySection />
          </main>
        );
      case '/contact':
        return (
          <main>
            <ContactSection />
          </main>
        );
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0B0B0D] dark:bg-[#0B0B0D] dark:text-white transition-colors duration-200">
      <Navbar />
      {renderPageContent()}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioRouter />
    </PortfolioProvider>
  );
}
