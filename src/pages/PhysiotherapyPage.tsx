import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Clock, HeartPulse, ShieldAlert } from 'lucide-react';
import { Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BrandImage } from '../components/BrandImage';
import { PricingGrid } from '../components/PricingGrid';

export function PhysiotherapyPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const pt = dict.physiotherapy;

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-16">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5B928]">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
              <span>{dict.common.districtBadge}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {pt.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-white/90">{pt.subtitle}</p>
            <div className="mt-5 flex items-center gap-2 text-sm font-medium text-[#F5B928]">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {pt.durationLabel}: {pt.durationValue}
              </span>
            </div>
            <div className="mt-7">
              <Link
                to={`${getPagePath(lang, 'book')}?service=physiotherapy`}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#F5B928] px-6 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>{pt.ctaButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <BrandImage
            imageKey="card-physio"
            priority
            alt={
              lang === 'si'
                ? 'වැඩිහිටි පුද්ගලයෙකුට නිවැසි භෞතචිකිත්සාව ලබාදීම'
                : 'Female physiotherapist assisting an elderly man at home'
            }
            className="aspect-[4/3] w-full rounded-2xl border border-white/15"
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="rounded-2xl border border-[#EFE2C2] bg-[#FDF7EC] p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#14261D]">{pt.approachHeading}</h2>
          <p className="mt-2 text-base leading-relaxed text-[#4E5E55]">{pt.approachText}</p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#EFE2C2] bg-[#FDF7EC]/60 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#14261D]">{pt.includedHeading}</h2>
            <ul className="mt-5 space-y-3 text-sm text-[#14261D]">
              {pt.includedItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D0A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#DCE3DD] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#14261D] flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#174D36]" aria-hidden="true" />
              <span>{pt.clinicalStandardsHeading}</span>
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#4E5E55]">
              {pt.clinicalStandardsItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#174D36]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#D4E2D8] bg-[#EEF5F0] p-6">
          <h3 className="font-display text-lg font-bold text-[#14261D]">{pt.scheduleNoteHeading}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#2A3F34]">{pt.scheduleNoteText}</p>
        </div>
      </section>

      <section className="bg-[#F5F3EE] border-t border-[#E6E2D8]">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <PricingGrid lang={lang} filterService="physiotherapy" />
        </div>
      </section>
    </div>
  );
}
