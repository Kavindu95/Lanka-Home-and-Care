import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Language } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';
import { FaqItem } from '../i18n/types';

type FilterCategory = 'all' | FaqItem['category'];

export function FaqsPage({ lang }: { lang: Language }) {
  const dict = DICTIONARIES[lang];
  const fq = dict.faqsPage;
  const [category, setCategory] = useState<FilterCategory>('all');
  const [openQuestion, setOpenQuestion] = useState<string | null>(fq.items[0]?.question ?? null);

  const filtered = useMemo(
    () => (category === 'all' ? fq.items : fq.items.filter((i) => i.category === category)),
    [category, fq.items]
  );

  return (
    <div>
      <section className="bg-[#174D36] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-xs font-semibold text-[#F5B928]">{dict.common.districtBadge}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {fq.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/90">{fq.subheading}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', fq.categories.all],
              ['general', fq.categories.general],
              ['property_watch', fq.categories.property_watch],
              ['physiotherapy', fq.categories.physiotherapy],
              ['booking', fq.categories.booking],
            ] as Array<[FilterCategory, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                category === key
                  ? 'bg-[#174D36] text-white'
                  : 'border border-[#DCE3DD] bg-[#F5F3EE] text-[#2A3F34] hover:bg-[#E7EAE4]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 divide-y divide-[#E3E7E4] rounded-2xl border border-[#DCE3DD] bg-white">
          {filtered.map((item) => {
            const expanded = openQuestion === item.question;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenQuestion(expanded ? null : item.question)}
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

        <div className="mt-10 flex justify-center">
          <Link
            to={getPagePath(lang, 'book')}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#F5B928] px-6 text-sm font-bold text-[#14261D] hover:bg-[#E0A517] transition-colors whitespace-nowrap"
          >
            <span>{dict.common.bookService}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
