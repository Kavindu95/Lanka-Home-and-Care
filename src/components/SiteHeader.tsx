import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { Language, PageKey } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BrandLogo } from './BrandLogo';

interface SiteHeaderProps {
  lang: Language;
  currentPage: PageKey;
}

export function SiteHeader({ lang, currentPage }: SiteHeaderProps) {
  const dict = DICTIONARIES[lang];
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const otherLang: Language = lang === 'en' ? 'si' : 'en';
  const switchTarget = `${getPagePath(otherLang, currentPage)}${location.search}`;

  const isServicesActive =
    currentPage === 'services' ||
    currentPage === 'property-watch' ||
    currentPage === 'physiotherapy';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E7E4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[70px] lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to={getPagePath(lang, 'home')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174D36] rounded-md"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo variant="dark" />
        </Link>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#2A3F34]"
        >
          <Link
            to={getPagePath(lang, 'home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'home'
                ? 'border-[#F5B928] text-[#174D36] font-semibold'
                : 'border-transparent hover:text-[#174D36]'
            }`}
          >
            {dict.nav.home}
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isServicesActive
                  ? 'border-[#F5B928] text-[#174D36] font-semibold'
                  : 'border-transparent hover:text-[#174D36]'
              }`}
            >
              <span>{dict.nav.services}</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="rounded-xl border border-[#DCE3DD] bg-white p-1.5 shadow-lg">
                  <Link
                    to={getPagePath(lang, 'services')}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#14261D] hover:bg-[#EEF5F0] transition-colors"
                  >
                    {dict.nav.services}
                  </Link>
                  <Link
                    to={getPagePath(lang, 'property-watch')}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#14261D] hover:bg-[#EEF5F0] transition-colors"
                  >
                    {dict.nav.propertyWatch}
                  </Link>
                  <Link
                    to={getPagePath(lang, 'physiotherapy')}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#14261D] hover:bg-[#FDF7EC] transition-colors"
                  >
                    {dict.nav.physiotherapy}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to={getPagePath(lang, 'pricing')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'pricing'
                ? 'border-[#F5B928] text-[#174D36] font-semibold'
                : 'border-transparent hover:text-[#174D36]'
            }`}
          >
            {dict.nav.pricing}
          </Link>

          <Link
            to={getPagePath(lang, 'how-it-works')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'how-it-works'
                ? 'border-[#F5B928] text-[#174D36] font-semibold'
                : 'border-transparent hover:text-[#174D36]'
            }`}
          >
            {dict.nav.howItWorks}
          </Link>

          <Link
            to={getPagePath(lang, 'about')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'about'
                ? 'border-[#F5B928] text-[#174D36] font-semibold'
                : 'border-transparent hover:text-[#174D36]'
            }`}
          >
            {dict.nav.about}
          </Link>

          <Link
            to={getPagePath(lang, 'contact')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'contact'
                ? 'border-[#F5B928] text-[#174D36] font-semibold'
                : 'border-transparent hover:text-[#174D36]'
            }`}
          >
            {dict.nav.contact}
          </Link>
        </nav>

        {/* Zone 3: Language Switch + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to={switchTarget}
            hrefLang={otherLang}
            aria-label={`Switch language to ${dict.switchLabel}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4DDD6] bg-[#F5F3EE] px-2.5 text-xs font-semibold text-[#174D36] hover:bg-[#E8ECE6] transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.switchLabel}</span>
          </Link>

          <Link
            to={getPagePath(lang, 'book')}
            className="hidden sm:inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B928] px-4 text-sm font-semibold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174D36]"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{dict.nav.bookService}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? dict.nav.mobileMenuClose : dict.nav.mobileMenuOpen}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE3DD] text-[#174D36] lg:hidden hover:bg-[#EEF5F0]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#E3E7E4] bg-white px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {(
              [
                ['home', dict.nav.home],
                ['services', dict.nav.services],
                ['property-watch', dict.nav.propertyWatch],
                ['physiotherapy', dict.nav.physiotherapy],
                ['pricing', dict.nav.pricing],
                ['how-it-works', dict.nav.howItWorks],
                ['about', dict.nav.about],
                ['faqs', dict.nav.faqs],
                ['contact', dict.nav.contact],
              ] as Array<[PageKey, string]>
            ).map(([pageKey, label]) => (
              <Link
                key={pageKey}
                to={getPagePath(lang, pageKey)}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  currentPage === pageKey
                    ? 'bg-[#EEF5F0] text-[#174D36] font-semibold'
                    : 'text-[#2A3F34] hover:bg-[#F5F3EE]'
                }`}
              >
                {label}
              </Link>
            ))}

            <Link
              to={getPagePath(lang, 'book')}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F5B928] px-4 text-sm font-semibold text-[#14261D] hover:bg-[#E0A517]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{dict.nav.bookService}</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
