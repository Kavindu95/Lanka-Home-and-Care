import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, HeartPulse, Home } from 'lucide-react';
import { Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BrandImage } from './BrandImage';

interface ServiceCardsProps {
  lang: Language;
}

export function ServiceCards({ lang }: ServiceCardsProps) {
  const dict = DICTIONARIES[lang];

  const propertyHighlights =
    lang === 'si'
      ? [
          'නියමිත නිවාස පරීක්ෂණ (මිනිත්තු 45)',
          'ඇතුළත හා පිටත දෘශ්‍ය පරීක්ෂාව',
          'ඡායාරූප සහ වීඩියෝ වාර්තා',
          'අවසර ලත් මීටර කියවීම් සහ WhatsApp යාවත්කාලීන',
        ]
      : [
          'Scheduled property visits (~45 mins)',
          'Interior & exterior visual checks',
          'Photo & video inspection reports',
          'Authorized meter checks & WhatsApp updates',
        ];

  const physioHighlights =
    lang === 'si'
      ? [
          'නිවසට පැමිණෙන භෞතචිකිත්සාව (මිනිත්තු 60)',
          'සායනික තක්සේරුව මත පදනම් වූ ප්‍රතිකාර',
          'චලන හැකියාව සහ පුනරුත්ථාපන සහාය',
          'රෝගියාගේ කැමැත්ත මත පවුලේ අයට ප්‍රගති වාර්තා',
        ]
      : [
          'Home-based physiotherapy (~60 mins)',
          'Assessment-based treatment plans',
          'Mobility & functional rehabilitation',
          'Family updates with patient consent',
        ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Property Watch Card */}
      <article className="grid gap-6 rounded-2xl border border-[#D4E2D8] bg-[#EEF5F0] p-6 sm:grid-cols-[1.1fr_0.9fr] sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#174D36] text-white">
              <Home className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#14261D]">
              {dict.propertyWatch.title}
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#2A3F34]">
            {dict.propertyWatch.subtitle}
          </p>

          <ul className="mt-4 space-y-2 text-sm text-[#14261D]">
            {propertyHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#174D36]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to={getPagePath(lang, 'property-watch')}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#174D36] bg-white px-4 text-sm font-semibold text-[#174D36] hover:bg-[#174D36] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>{dict.common.viewPlans}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={`${getPagePath(lang, 'book')}?service=property_watch`}
              className="text-sm font-semibold text-[#174D36] underline-offset-4 hover:underline"
            >
              {dict.common.bookService}
            </Link>
          </div>
        </div>

        <BrandImage
          imageKey="card-property"
          alt={
            lang === 'si'
              ? 'මාතර දේපළ නිරීක්ෂණ සේවාව — නිවසක් පරීක්ෂා කිරීම'
              : 'Property inspector checking a Sri Lankan home in Matara District'
          }
          className="aspect-[4/3] w-full rounded-xl border border-[#D4E2D8]"
        />
      </article>

      {/* Physiotherapy Card */}
      <article className="grid gap-6 rounded-2xl border border-[#F0DFBE] bg-[#FDF7EC] p-6 sm:grid-cols-[1.1fr_0.9fr] sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B928] text-[#14261D]">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#14261D]">
              {dict.physiotherapy.title}
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#2A3F34]">
            {dict.physiotherapy.subtitle}
          </p>

          <ul className="mt-4 space-y-2 text-sm text-[#14261D]">
            {physioHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D0A]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to={getPagePath(lang, 'physiotherapy')}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#C28308] bg-white px-4 text-sm font-semibold text-[#7A5103] hover:bg-[#F5B928] hover:text-[#14261D] transition-colors whitespace-nowrap"
            >
              <span>{dict.common.viewPlans}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={`${getPagePath(lang, 'book')}?service=physiotherapy`}
              className="text-sm font-semibold text-[#7A5103] underline-offset-4 hover:underline"
            >
              {dict.common.bookService}
            </Link>
          </div>
        </div>

        <BrandImage
          imageKey="card-physio"
          alt={
            lang === 'si'
              ? 'වැඩිහිටියන් සඳහා නිවැසි භෞතචිකිත්සක සේවාව'
              : 'Female physiotherapist assisting an elderly gentleman at home in Matara'
          }
          className="aspect-[4/3] w-full rounded-xl border border-[#F0DFBE]"
        />
      </article>
    </div>
  );
}
