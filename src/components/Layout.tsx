import React, { useEffect } from 'react';
import { Language, PageKey } from '../config/business';
import { MobileBottomNav } from './MobileBottomNav';
import { SeoHead } from './SeoHead';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface LayoutProps {
  lang: Language;
  page: PageKey;
  children: React.ReactNode;
}

export function Layout({ lang, page, children }: LayoutProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lang, page]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#14261D]">
      <SeoHead lang={lang} page={page} />
      <SiteHeader lang={lang} currentPage={page} />
      <main className="flex-1 pb-14 lg:pb-0">{children}</main>
      <SiteFooter lang={lang} />
      <MobileBottomNav lang={lang} currentPage={page} />
    </div>
  );
}
