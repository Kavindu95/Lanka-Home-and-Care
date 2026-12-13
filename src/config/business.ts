export type Language = 'en' | 'si';

export type PageKey =
  | 'home'
  | 'about'
  | 'services'
  | 'property-watch'
  | 'physiotherapy'
  | 'pricing'
  | 'how-it-works'
  | 'faqs'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'book';

export const BUSINESS_CONFIG = {
  name: 'Lanka Home & Care',
  domain: 'https://lankahomeandcare.com',
  tagline: {
    en: 'Your Property. Your Family. Our Responsibility.',
    si: 'ඔබේ දේපළ. ඔබේ පවුල. අපේ වගකීම.',
  },
  serviceArea: {
    district: 'Matara District',
    country: 'Sri Lanka',
    en: 'Matara District, Sri Lanka (Initial Launch Area)',
    si: 'මාතර දිස්ත්‍රික්කය, ශ්‍රී ලංකාව (ආරම්භක සේවා ප්‍රදේශය)',
  },
  contact: {
    phone: (import.meta.env.VITE_BUSINESS_PHONE || '').trim() || null,
    whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').trim() || null,
    email: (import.meta.env.VITE_BUSINESS_EMAIL || '').trim() || null,
    socials: {
      facebook: (import.meta.env.VITE_FACEBOOK_URL || '').trim() || null,
      instagram: (import.meta.env.VITE_INSTAGRAM_URL || '').trim() || null,
      linkedin: (import.meta.env.VITE_LINKEDIN_URL || '').trim() || null,
    },
  },
} as const;

export function getSanitizedWhatsAppNumber(): string | null {
  const raw = BUSINESS_CONFIG.contact.whatsappNumber;
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 9 ? digits : null;
}

export function buildWhatsAppHref(message: string): string | null {
  const digits = getSanitizedWhatsAppNumber();
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const BRAND_IMAGE_SPECS = [
  {
    key: 'hero-home' as const,
    filename: 'hero-home.jpg',
    path: '/images/hero-home.jpg',
    description: 'Sri Lankan home with a lush garden (Hero & Property visual)',
  },
  {
    key: 'hero-physio' as const,
    filename: 'hero-physio.jpg',
    path: '/images/hero-physio.jpg',
    description: 'Female physiotherapist assisting an elderly woman (Desktop Hero)',
  },
  {
    key: 'card-property' as const,
    filename: 'card-property.jpg',
    path: '/images/card-property.jpg',
    description: 'Property inspector checking a home (Property Watch card)',
  },
  {
    key: 'card-physio' as const,
    filename: 'card-physio.jpg',
    path: '/images/card-physio.jpg',
    description: 'Female physiotherapist assisting an elderly man (Physiotherapy card)',
  },
];

export type BrandImageKey = (typeof BRAND_IMAGE_SPECS)[number]['key'];
