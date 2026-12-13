export type ServiceType = 'property_watch' | 'physiotherapy';

export interface PricingPlan {
  id: string;
  serviceType: ServiceType;
  priceLkr: number;
  featured?: boolean;
  en: {
    name: string;
    cadence: string;
    summary: string;
    deliverables: string[];
  };
  si: {
    name: string;
    cadence: string;
    summary: string;
    deliverables: string[];
  };
}

export const PRICING_NOTICE = {
  en: 'Prices are provisional and subject to confirmation. Travel charges are separate.',
  si: 'මිල ගණන් තාවකාලික වන අතර තහවුරු කිරීමට යටත් වේ. ගමන් ගාස්තු වෙනම අදාළ වේ.',
} as const;

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'pw-basic',
    serviceType: 'property_watch',
    priceLkr: 3500,
    en: {
      name: 'Basic',
      cadence: '1 visit / month',
      summary: 'Monthly scheduled check-in for low-maintenance homes and vacant properties.',
      deliverables: [
        'Approximately 45-minute visual inspection',
        'Doors, windows, locks & visible leaks check',
        'Meter reading check (when accessible & authorized)',
        'Photo & video inspection update via WhatsApp',
      ],
    },
    si: {
      name: 'මූලික පැකේජය (Basic)',
      cadence: 'මසකට එක් පරීක්ෂාවක්',
      summary: 'අඩු නඩත්තු අවශ්‍ය නිවාස සහ හිස් දේපළ සඳහා මාසික නිරීක්ෂණ සේවාව.',
      deliverables: [
        'මිනිත්තු 45 ක පමණ දෘශ්‍ය පරීක්ෂාව',
        'දොරවල්, ජනෙල්, අගුල් සහ ජල කාන්දුවීම් පරීක්ෂාව',
        'අවසර ලත් පරිදි ජල හා විදුලි මීටර කියවීම',
        'WhatsApp හරහා ඡායාරූප, වීඩියෝ සහ වාර්තාව',
      ],
    },
  },
  {
    id: 'pw-standard',
    serviceType: 'property_watch',
    priceLkr: 6500,
    featured: true,
    en: {
      name: 'Standard',
      cadence: '2 visits / month',
      summary: 'Bi-weekly property inspections ideal for overseas Sri Lankan homeowners.',
      deliverables: [
        'Two 45-minute scheduled inspections per month',
        'Interior & exterior visual condition checks',
        'Authorized meter readings & moisture observation',
        'Structured inspection reports with photos & video',
      ],
    },
    si: {
      name: 'සම්මත පැකේජය (Standard)',
      cadence: 'මසකට පරීක්ෂා 2 ක්',
      summary: 'විදේශගත ශ්‍රී ලාංකික නිවාස හිමියන් සඳහා වඩාත් සුදුසු සති දෙකකට වරක් පරීක්ෂාව.',
      deliverables: [
        'මසකට මිනිත්තු 45 ක නියමිත පරීක්ෂා දෙකක්',
        'නිවසේ ඇතුළත හා පිටත දෘශ්‍ය තත්ත්ව පරීක්ෂාව',
        'මීටර කියවීම් සහ තෙතමනය / හානි නිරීක්ෂණය',
        'ඡායාරූප හා වීඩියෝ සමඟ ව්‍යුහගත වාර්තා',
      ],
    },
  },
  {
    id: 'pw-premium',
    serviceType: 'property_watch',
    priceLkr: 11500,
    en: {
      name: 'Premium',
      cadence: '4 visits / month',
      summary: 'Weekly visual monitoring for homes requiring close seasonal attention.',
      deliverables: [
        'Four 45-minute weekly scheduled visits per month',
        'Comprehensive exterior, roof-line & interior check',
        'Authorized utility meter logging every visit',
        'Weekly WhatsApp report with timestamped media',
      ],
    },
    si: {
      name: 'ප්‍රිමියම් පැකේජය (Premium)',
      cadence: 'මසකට පරීක්ෂා 4 ක්',
      summary: 'වැඩි අවධානයක් අවශ්‍ය දේපළ සඳහා සතිපතා සිදු කරන නිරීක්ෂණ සේවාව.',
      deliverables: [
        'සතිපතා මිනිත්තු 45 ක නියමිත පරීක්ෂා හතරක්',
        'ඇතුළත, පිටත සහ වහල ආශ්‍රිත දෘශ්‍ය පරීක්ෂාව',
        'සෑම පැමිණීමකදීම අවසර ලත් මීටර සටහන් කිරීම',
        'දින හා වේලා සහිත සතිපතා WhatsApp වාර්තා',
      ],
    },
  },
  {
    id: 'pt-single',
    serviceType: 'physiotherapy',
    priceLkr: 5000,
    en: {
      name: 'Single Session',
      cadence: '1 session',
      summary: 'Initial clinical home assessment and 60-minute guided physiotherapy session.',
      deliverables: [
        'Approximately 60-minute home visit',
        'Functional mobility & balance assessment',
        'Tailored safe exercise guidance',
        'Family update with patient consent',
      ],
    },
    si: {
      name: 'තනි සැසිය (Single Session)',
      cadence: 'එක් සැසියක්',
      summary: 'මූලික සායනික තක්සේරුව සහ මිනිත්තු 60 ක නිවැසි භෞතචිකිත්සක සැසිය.',
      deliverables: [
        'මිනිත්තු 60 ක පමණ නිවසට පැමිණෙන සැසිය',
        'චලන හැකියාව සහ සමබරතාවය තක්සේරු කිරීම',
        'ආරක්ෂිත ව්‍යායාම මඟපෙන්වීම',
        'රෝගියාගේ කැමැත්ත මත පවුලේ අයට ප්‍රගති දැනුම්දීම',
      ],
    },
  },
  {
    id: 'pt-basic',
    serviceType: 'physiotherapy',
    priceLkr: 19000,
    featured: true,
    en: {
      name: 'Basic Care',
      cadence: '4 sessions / month',
      summary: 'Structured weekly rehabilitation support guided by clinical assessment.',
      deliverables: [
        'Four 60-minute home physiotherapy sessions',
        'Mobility, strength & gait training',
        'Ongoing progress monitoring',
        'Family updates with patient consent',
      ],
    },
    si: {
      name: 'මූලික සත්කාර (Basic Care)',
      cadence: 'මසකට සැසි 4 ක්',
      summary: 'සායනික තක්සේරුව මත පදනම් වූ සතිපතා පුනරුත්ථාපන සහාය.',
      deliverables: [
        'මිනිත්තු 60 ක නිවැසි භෞතචිකිත්සක සැසි හතරක්',
        'චලන හැකියාව, ශක්තිය සහ ඇවිදීමේ පුහුණුව',
        'අඛණ්ඩ ප්‍රගති නිරීක්ෂණය',
        'රෝගියාගේ කැමැත්ත මත පවුලේ අයට යාවත්කාලීන කිරීම්',
      ],
    },
  },
  {
    id: 'pt-advanced',
    serviceType: 'physiotherapy',
    priceLkr: 36000,
    en: {
      name: 'Advanced Care',
      cadence: '8 sessions / month',
      summary: 'Consistent twice-weekly elder rehabilitation when clinically recommended.',
      deliverables: [
        'Eight 60-minute home physiotherapy sessions',
        'Progressive functional rehabilitation plan',
        'Detailed clinical progress tracking',
        'Coordinated family updates with patient consent',
      ],
    },
    si: {
      name: 'උසස් සත්කාර (Advanced Care)',
      cadence: 'මසකට සැසි 8 ක්',
      summary: 'සායනිකව නිර්දේශිත අවස්ථාවලදී සතියකට දෙවරක් ලබාදෙන පුනරුත්ථාපන සේවාව.',
      deliverables: [
        'මිනිත්තු 60 ක නිවැසි භෞතචිකිත්සක සැසි අටක්',
        'ප්‍රගතිශීලී ක්‍රියාකාරී පුනරුත්ථාපන සැලැස්ම',
        'සවිස්තරාත්මක ප්‍රගති සටහන් තබා ගැනීම',
        'රෝගියාගේ කැමැත්ත මත පවුලේ අයට සම්බන්ධීකරණ වාර්තා',
      ],
    },
  },
];

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-US')}`;
}
