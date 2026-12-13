import { useEffect } from 'react';
import { BUSINESS_CONFIG, Language, PageKey } from '../config/business';
import { DICTIONARIES, getPagePath } from '../i18n';

interface SeoHeadProps {
  lang: Language;
  page: PageKey;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHead({ lang, page }: SeoHeadProps) {
  const dict = DICTIONARIES[lang];
  const meta = dict.seo[page];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = meta.title;

    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : BUSINESS_CONFIG.domain;

    const canonicalUrl = `${origin}${getPagePath(lang, page)}`;
    const enUrl = `${origin}${getPagePath('en', page)}`;
    const siUrl = `${origin}${getPagePath('si', page)}`;

    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:locale', lang === 'si' ? 'si_LK' : 'en_LK');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', enUrl, 'en');
    upsertLink('alternate', siUrl, 'si');
    upsertLink('alternate', enUrl, 'x-default');

    // Structured data using verified business facts only
    const structuredData: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: BUSINESS_CONFIG.name,
      url: BUSINESS_CONFIG.domain,
      description: meta.description,
      areaServed: {
        '@type': 'AdministrativeArea',
        name: 'Matara District, Sri Lanka',
      },
      availableLanguage: ['English', 'Sinhala'],
      serviceType: ['Property Watch Inspection', 'Home Physiotherapy for Elders'],
    };

    if (page === 'faqs') {
      structuredData['@graph'] = [
        structuredData,
        {
          '@type': 'FAQPage',
          mainEntity: dict.faqsPage.items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ];
    }

    let script = document.getElementById('lhc-structured-data') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'lhc-structured-data';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }, [lang, page, meta.title, meta.description, dict.faqsPage.items]);

  return null;
}
