import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  HeartHandshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  buildWhatsAppHref,
  BUSINESS_CONFIG,
  Language,
} from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BookingForm } from '../components/BookingForm';
import { BrandImage } from '../components/BrandImage';
import { PricingGrid } from '../components/PricingGrid';
import { ServiceCards } from '../components/ServiceCards';

interface HomePageProps {
  lang: Language;
}

export function HomePage({ lang }: HomePageProps) {
  const dict = DICTIONARIES[lang];
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const whatsappHref = buildWhatsAppHref(
    lang === 'si'
      ? 'ආයුබෝවන් Lanka Home & Care, මාතර සේවාවක් පිළිබඳ විමසීමක් කිරීමට කැමතියි.'
      : 'Hello Lanka Home & Care, I would like to inquire about your services in Matara District.'
  );

  const trustIcons = [ShieldCheck, Users, MapPin, HeartHandshake];
  const previewFaqs = dict.faqsPage.items.slice(0, 4);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#174D36] text-white">
        <div className="mx-auto grid max-w-[1200px] items-stretch lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:py-16 lg:pr-10"
          >
            <p className="text-xs font-semibold tracking-wide text-[#F5B928]">
              {BUSINESS_CONFIG.tagline[lang]} · {BUSINESS_CONFIG.serviceArea.district}
            </p>

            <h1
              className="mt-3 font-display font-extrabold tracking-tight text-white leading-[1.15]"
              style={{
                fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                textWrap: 'balance',
              }}
            >
              {dict.home.heroHeadlineStart}{' '}
              <span className="text-[#F5B928]">{dict.home.heroHeadlineAccent}</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              {dict.home.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to={getPagePath(lang, 'book')}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#F5B928] px-6 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>{dict.common.bookService}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/40 bg-[#0F3726]/70 px-5 text-sm font-semibold text-white hover:bg-[#0F3726] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#F5B928]" aria-hidden="true" />
                  <span>{dict.common.whatsappInquiry}</span>
                </a>
              ) : (
                <a
                  href="#home-inquiry"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/40 bg-[#0F3726]/70 px-5 text-sm font-semibold text-white hover:bg-[#0F3726] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#F5B928]" aria-hidden="true" />
                  <span>{dict.home.heroSecondaryAction}</span>
                </a>
              )}
            </div>
          </motion.div>

          {/* Right Split Visual Composition */}
          <div className="relative min-h-[260px] sm:min-h-[340px] lg:min-h-[460px]">
            {/* Mobile & Tablet: Primary Home Visual */}
            <div className="h-full w-full lg:hidden">
              <BrandImage
                imageKey="hero-home"
                priority
                alt={
                  lang === 'si'
                    ? 'උද්‍යානයක් සහිත සුන්දර ශ්‍රී ලාංකික නිවසක්'
                    : 'Sri Lankan home with tropical garden in Matara District'
                }
                className="h-full w-full"
              />
            </div>

            {/* Desktop: Dual Diagonal Split Composition matching approved design */}
            <div className="hidden lg:grid h-full w-full grid-cols-[1.15fr_0.85fr] overflow-hidden">
              <div className="relative h-full overflow-hidden">
                <BrandImage
                  imageKey="hero-home"
                  priority
                  alt={
                    lang === 'si'
                      ? 'උද්‍යානයක් සහිත සුන්දර ශ්‍රී ලාංකික නිවසක්'
                      : 'Sri Lankan home with tropical garden in Matara District'
                  }
                  className="h-full w-full"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#174D36] to-transparent"
                />
              </div>

              <div className="relative h-full border-l-4 border-[#F5B928] overflow-hidden">
                <BrandImage
                  imageKey="hero-physio"
                  priority
                  alt={
                    lang === 'si'
                      ? 'වැඩිහිටි කාන්තාවකට නිවැසි භෞතචිකිත්සක සහාය ලබාදීම'
                      : 'Professional female physiotherapist helping an elderly woman at home'
                  }
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Short Intro + Two Service Cards */}
      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-18">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
            {dict.home.servicesHeading}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#4E5E55]">
            {dict.home.introText}
          </p>
        </div>

        <div className="mt-8">
          <ServiceCards lang={lang} />
        </div>

        {/* 3. Trust Strip (4 items) */}
        <div className="mt-10 grid gap-6 border-t border-[#E6EAE7] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {dict.home.trustItems.map((item, idx) => {
            const Icon = trustIcons[idx] ?? ShieldCheck;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE3DD] bg-[#F5F3EE] text-[#174D36]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#14261D]">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4E5E55]">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="bg-[#F5F3EE] border-y border-[#E6E2D8]">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-18">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
                {dict.home.howItWorksHeading}
              </h2>
              <p className="mt-2 text-base text-[#4E5E55]">{dict.home.howItWorksSubheading}</p>
            </div>
            <Link
              to={getPagePath(lang, 'how-it-works')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D36] hover:underline whitespace-nowrap"
            >
              <span>{dict.common.learnMore}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {dict.howItWorksPage.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-2xl border border-[#E2DDD0] bg-white p-6"
              >
                <div className="font-display text-sm font-bold text-[#174D36] tabular-nums">
                  {step.stepNumber}
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#14261D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5E55]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing Overview */}
      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-18">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
            {dict.home.pricingHeading}
          </h2>
          <p className="mt-2 text-base text-[#4E5E55]">{dict.home.pricingSubheading}</p>
        </div>

        <PricingGrid lang={lang} />
      </section>

      {/* 6. Why Choose Us + Matara District Service Area */}
      <section className="bg-[#EEF5F0] border-y border-[#D7E4DB]">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-18">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
              {dict.home.whyChooseHeading}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {dict.home.whyChoosePoints.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-[#D4E2D8] bg-white p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#174D36]">{point.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5E55]">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#1E593F] bg-[#174D36] p-6 text-white sm:p-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5B928]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.serviceArea.district}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-white">
                {dict.home.mataraHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">{dict.home.mataraBody}</p>

              <p className="mt-5 text-xs font-semibold text-[#F5B928]">
                {dict.home.mataraTownsLabel}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/90">
                {dict.home.mataraTowns.join(' · ')}
              </p>
            </div>

            <div className="mt-7">
              <Link
                to={getPagePath(lang, 'book')}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#F5B928] px-5 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
              >
                <span>{dict.common.bookService}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQs Preview */}
      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-18">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
            {dict.home.faqHeading}
          </h2>
          <Link
            to={getPagePath(lang, 'faqs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D36] hover:underline whitespace-nowrap"
          >
            <span>{dict.home.faqViewAll}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 divide-y divide-[#E3E7E4] rounded-2xl border border-[#DCE3DD] bg-white">
          {previewFaqs.map((item, idx) => {
            const expanded = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaqIndex(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F5F3EE]/60 transition-colors"
                >
                  <span className="font-display text-sm font-semibold text-[#14261D] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#174D36] transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="px-5 pb-5 text-sm leading-relaxed text-[#4E5E55]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Contact / Guest Inquiry Section */}
      <section id="home-inquiry" className="bg-[#F5F3EE] border-t border-[#E4E0D5]">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-18">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#14261D] sm:text-3xl">
              {dict.home.ctaHeading}
            </h2>
            <p className="mt-2 text-base text-[#4E5E55]">{dict.home.ctaBody}</p>
          </div>

          <BookingForm lang={lang} compact />
        </div>
      </section>
    </div>
  );
}
