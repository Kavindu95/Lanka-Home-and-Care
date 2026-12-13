import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BUSINESS_CONFIG, Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
  lang: Language;
}

export function SiteFooter({ lang }: SiteFooterProps) {
  const dict = DICTIONARIES[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0F3726] text-white border-t border-[#1E593F]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to={getPagePath(lang, 'home')} className="inline-block">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm font-medium text-[#F5B928]">{dict.footer.tagline}</p>
            <p className="text-sm leading-relaxed text-white/80">{dict.footer.coverageNote}</p>
          </div>

          {/* Services Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {dict.footer.servicesHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to={getPagePath(lang, 'services')} className="hover:text-[#F5B928] transition-colors">
                  {dict.nav.services}
                </Link>
              </li>
              <li>
                <Link
                  to={getPagePath(lang, 'property-watch')}
                  className="hover:text-[#F5B928] transition-colors"
                >
                  {dict.nav.propertyWatch}
                </Link>
              </li>
              <li>
                <Link
                  to={getPagePath(lang, 'physiotherapy')}
                  className="hover:text-[#F5B928] transition-colors"
                >
                  {dict.nav.physiotherapy}
                </Link>
              </li>
              <li>
                <Link to={getPagePath(lang, 'pricing')} className="hover:text-[#F5B928] transition-colors">
                  {dict.nav.pricing}
                </Link>
              </li>
            </ul>
          </div>

          {/* Explore & Legal Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {dict.footer.companyHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to={getPagePath(lang, 'about')} className="hover:text-[#F5B928] transition-colors">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  to={getPagePath(lang, 'how-it-works')}
                  className="hover:text-[#F5B928] transition-colors"
                >
                  {dict.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link to={getPagePath(lang, 'faqs')} className="hover:text-[#F5B928] transition-colors">
                  {dict.nav.faqs}
                </Link>
              </li>
              <li>
                <Link to={getPagePath(lang, 'book')} className="hover:text-[#F5B928] transition-colors">
                  {dict.nav.bookService}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Policies Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              {dict.footer.contactHeading}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B928]" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.serviceArea[lang]}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B928]" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.contact.phone || dict.common.notConfiguredNotice}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B928]" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.contact.email || dict.common.notConfiguredNotice}</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-white/70">
              <Link to={getPagePath(lang, 'privacy')} className="hover:text-white underline">
                {dict.legal.privacyHeading}
              </Link>
              <Link to={getPagePath(lang, 'terms')} className="hover:text-white underline">
                {dict.legal.termsHeading}
              </Link>
              <Link to={getPagePath(lang, 'contact')} className="hover:text-white underline">
                {dict.nav.contact}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>
            © {year} {dict.footer.copyright}
          </p>
          <p>
            {BUSINESS_CONFIG.domain.replace('https://', '')} · {BUSINESS_CONFIG.serviceArea.district}
          </p>
        </div>
      </div>
    </footer>
  );
}
