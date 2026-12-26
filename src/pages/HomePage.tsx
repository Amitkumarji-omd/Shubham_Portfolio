import { useEffect, useState } from 'react';
import { PublicLayout } from '../layouts/PublicLayout';
import { HeroSection } from '../components/public/HeroSection';
import { AboutSection } from '../components/public/AboutSection';
import { VideoGallerySection } from '../components/public/VideoGallerySection';
import { ExperienceTimeline } from '../components/public/ExperienceTimeline';
import { UpcomingShowsSection } from '../components/public/UpcomingShowsSection';
import { BookingSection } from '../components/public/BookingSection';
import { EducationSection } from '../components/public/EducationSection';
import { PUBLIC_NAV_ITEMS } from '../components/public/Navbar';
import {
  PortfolioEmptyState,
  PortfolioErrorState,
  PortfolioLoadingSkeleton,
} from '../components/common/PortfolioStates';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { submitBookingInquiry } from '../services/portfolioService';

export function HomePage() {
  const { data, loading, error, isConfigured, refetch } = usePortfolioData();
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    if (!data?.settings) return;

    const title = data.settings.seo_title || data.settings.site_title;
    const description = data.settings.seo_description;

    document.title = title;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el && content) {
        el.setAttribute('content', content);
      }
    };

    updateMeta('meta[name="description"]', description);
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[name="twitter:title"]', title);
    updateMeta('meta[name="twitter:description"]', description);
  }, [data?.settings]);

  useEffect(() => {
    if (!data?.settings) return;

    const sectionIds = PUBLIC_NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const handleScroll = () => {
      // If user is near top of page, always mark 'home' active
      if (window.scrollY < 120) {
        setActiveSection('home');
        return;
      }

      // Check which section is in view
      const scrollPosition = window.scrollY + 180;
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(el.id);
          return;
        }
      }
      setActiveSection('home');
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [data?.settings]);

  if (loading) {
    return <PortfolioLoadingSkeleton />;
  }

  if (error) {
    return (
      <PortfolioErrorState
        message={error}
        isConfigured={isConfigured}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data || !data.settings) {
    return <PortfolioEmptyState />;
  }

  return (
    <PublicLayout
      siteTitle={data.settings.site_title}
      tagline={data.settings.about_intro || data.settings.seo_title}
      footerText={data.settings.footer_text}
      activeSection={activeSection}
      onSectionClick={(id) => setActiveSection(id)}
    >
      <HeroSection settings={data.settings} />
      <AboutSection settings={data.settings} />
      <VideoGallerySection videos={data.videos} />
      <ExperienceTimeline achievements={data.achievements} />
      <UpcomingShowsSection events={data.events} />
      <EducationSection />
      <BookingSection
        settings={data.settings}
        socialLinks={data.socialLinks}
        onSubmitBooking={submitBookingInquiry}
      />
    </PublicLayout>
  );
}
