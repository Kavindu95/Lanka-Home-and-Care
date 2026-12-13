import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { BUSINESS_CONFIG, Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { BrandImage } from '../components/BrandImage';

export function AboutPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const ab = dict.about;

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{ab.subheading}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {ab.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">{ab.missionText}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#14261D]">{ab.storyHeading}</h2>
            {ab.storyParagraphs.map((para) => (
              <p key={para} className="text-base leading-relaxed text-[#4E5E55]">
                {para}
              </p>
            ))}
          </div>

          <BrandImage
            imageKey="hero-home"
            alt={
              lang === 'si'
                ? 'මාතර දිස්ත්‍රික්කයේ සේවාව සපයන නිවාස පරිසරය'
                : 'Sri Lankan residential home in Matara District'
            }
            className="aspect-[16/10] w-full rounded-2xl border border-[#DCE3DD]"
          />
        </div>

        <div className="mt-14">
          <h2 className="font-display text-2xl font-bold text-[#14261D]">{ab.valuesHeading}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {ab.values.map((val) => (
              <div
                key={val.title}
                className="rounded-2xl border border-[#DCE3DD] bg-[#F5F3EE] p-6"
              >
                <h3 className="font-display text-lg font-bold text-[#174D36]">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5E55]">{val.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 rounded-2xl border border-[#D4E2D8] bg-[#EEF5F0] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#174D36]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>{BUSINESS_CONFIG.serviceArea.district}</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#14261D]">
              {ab.coverageHeading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#2A3F34]">{ab.coverageText}</p>
          </div>
          <Link
            to={getPagePath(lang, 'book')}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#F5B928] px-5 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
          >
            <span>{dict.common.bookService}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
