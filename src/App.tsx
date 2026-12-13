import React from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Language, PageKey } from './config/business';
import { DICTIONARIES, getPagePath } from './i18n';
import { MediaProvider } from './context/MediaContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PropertyWatchPage } from './pages/PropertyWatchPage';
import { PhysiotherapyPage } from './pages/PhysiotherapyPage';
import { PricingPage } from './pages/PricingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FaqsPage } from './pages/FaqsPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { BookingPage } from './pages/BookingPage';

function PageShell({ lang, page }: { lang: Language; page: PageKey }) {
  const renderContent = () => {
    switch (page) {
      case 'home':
        return <HomePage lang={lang} />;
      case 'about':
        return <AboutPage lang={lang} />;
      case 'services':
        return <ServicesPage lang={lang} />;
      case 'property-watch':
        return <PropertyWatchPage lang={lang} />;
      case 'physiotherapy':
        return <PhysiotherapyPage lang={lang} />;
      case 'pricing':
        return <PricingPage lang={lang} />;
      case 'how-it-works':
        return <HowItWorksPage lang={lang} />;
      case 'faqs':
        return <FaqsPage lang={lang} />;
      case 'contact':
        return <ContactPage lang={lang} />;
      case 'privacy':
        return <PrivacyPolicyPage lang={lang} />;
      case 'terms':
        return <TermsPage lang={lang} />;
      case 'book':
        return <BookingPage lang={lang} />;
      default:
        return <HomePage lang={lang} />;
    }
  };

  return (
    <Layout lang={lang} page={page}>
      {renderContent()}
    </Layout>
  );
}

function NotFoundRedirect() {
  const { pathname } = useLocation();
  const lang: Language = pathname.startsWith('/si') ? 'si' : 'en';
  const dict = DICTIONARIES[lang];

  return (
    <Layout lang={lang} page="home">
      <div className="mx-auto max-w-[700px] px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#14261D]">404</h1>
        <p className="mt-3 text-base text-[#4E5E55]">
          {lang === 'si'
            ? 'ඔබ සොයන පිටුව හමු නොවීය.'
            : 'The page you requested could not be found.'}
        </p>
        <Link
          to={getPagePath(lang, 'home')}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#174D36] px-6 text-sm font-semibold text-white hover:bg-[#0F3726]"
        >
          {dict.common.backToHome}
        </Link>
      </div>
    </Layout>
  );
}

function LanguageRoutes({ lang }: { lang: Language }) {
  return (
    <Routes>
      <Route index element={<PageShell lang={lang} page="home" />} />
      <Route path="about" element={<PageShell lang={lang} page="about" />} />
      <Route path="services" element={<PageShell lang={lang} page="services" />} />
      <Route path="property-watch" element={<PageShell lang={lang} page="property-watch" />} />
      <Route path="physiotherapy" element={<PageShell lang={lang} page="physiotherapy" />} />
      <Route path="pricing" element={<PageShell lang={lang} page="pricing" />} />
      <Route path="how-it-works" element={<PageShell lang={lang} page="how-it-works" />} />
      <Route path="faqs" element={<PageShell lang={lang} page="faqs" />} />
      <Route path="contact" element={<PageShell lang={lang} page="contact" />} />
      <Route path="privacy" element={<PageShell lang={lang} page="privacy" />} />
      <Route path="terms" element={<PageShell lang={lang} page="terms" />} />
      <Route path="book" element={<PageShell lang={lang} page="book" />} />
      <Route path="*" element={<NotFoundRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MediaProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/en" replace />} />
          <Route path="/en/*" element={<LanguageRoutes lang="en" />} />
          <Route path="/si/*" element={<LanguageRoutes lang="si" />} />
          <Route path="*" element={<NotFoundRedirect />} />
        </Routes>
      </BrowserRouter>
    </MediaProvider>
  );
}
