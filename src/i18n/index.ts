import { Language, PageKey } from '../config/business';
import { en } from './en';
import { si } from './si';
import { TranslationDictionary } from './types';

export const DICTIONARIES: Record<Language, TranslationDictionary> = {
  en,
  si,
};

export const PAGE_SLUGS: Record<PageKey, string> = {
  home: '',
  about: 'about',
  services: 'services',
  'property-watch': 'property-watch',
  physiotherapy: 'physiotherapy',
  pricing: 'pricing',
  'how-it-works': 'how-it-works',
  faqs: 'faqs',
  contact: 'contact',
  privacy: 'privacy',
  terms: 'terms',
  book: 'book',
};

export function getPagePath(lang: Language, page: PageKey): string {
  const slug = PAGE_SLUGS[page];
  return slug ? `/${lang}/${slug}` : `/${lang}`;
}

export function resolvePageFromPath(pathname: string): { lang: Language; page: PageKey } {
  const parts = pathname.split('/').filter(Boolean);
  const lang: Language = parts[0] === 'si' ? 'si' : 'en';
  const slug = parts[1] ?? '';

  const matched = (Object.entries(PAGE_SLUGS) as Array<[PageKey, string]>).find(
    ([, value]) => value === slug
  );

  return {
    lang,
    page: matched ? matched[0] : 'home',
  };
}
