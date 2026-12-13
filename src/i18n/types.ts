import { PageKey } from '../config/business';

export interface FaqItem {
  question: string;
  answer: string;
  category: 'general' | 'property_watch' | 'physiotherapy' | 'booking';
}

export interface TranslationDictionary {
  langName: string;
  switchLabel: string;
  nav: {
    home: string;
    services: string;
    propertyWatch: string;
    physiotherapy: string;
    pricing: string;
    howItWorks: string;
    about: string;
    faqs: string;
    contact: string;
    bookService: string;
    mobileMenuOpen: string;
    mobileMenuClose: string;
  };
  seo: Record<
    PageKey,
    {
      title: string;
      description: string;
    }
  >;
  common: {
    bookService: string;
    getQuote: string;
    whatsappInquiry: string;
    viewPlans: string;
    learnMore: string;
    selectPlan: string;
    districtBadge: string;
    perMonth: string;
    oneTime: string;
    backToHome: string;
    notConfiguredNotice: string;
    demoModeBanner: string;
    illustrativeMediaNote: string;
  };
  home: {
    heroHeadlineStart: string;
    heroHeadlineAccent: string;
    heroSubtitle: string;
    heroSecondaryAction: string;
    introHeading: string;
    introText: string;
    servicesHeading: string;
    servicesSubheading: string;
    trustItems: Array<{
      title: string;
      subtitle: string;
    }>;
    howItWorksHeading: string;
    howItWorksSubheading: string;
    pricingHeading: string;
    pricingSubheading: string;
    whyChooseHeading: string;
    whyChoosePoints: Array<{
      title: string;
      description: string;
    }>;
    mataraHeading: string;
    mataraBody: string;
    mataraTownsLabel: string;
    mataraTowns: string[];
    faqHeading: string;
    faqViewAll: string;
    ctaHeading: string;
    ctaBody: string;
  };
  propertyWatch: {
    title: string;
    subtitle: string;
    durationLabel: string;
    durationValue: string;
    idealForHeading: string;
    idealForText: string;
    includedHeading: string;
    includedItems: string[];
    limitationsHeading: string;
    limitationsItems: string[];
    ctaButton: string;
  };
  physiotherapy: {
    title: string;
    subtitle: string;
    durationLabel: string;
    durationValue: string;
    approachHeading: string;
    approachText: string;
    includedHeading: string;
    includedItems: string[];
    clinicalStandardsHeading: string;
    clinicalStandardsItems: string[];
    scheduleNoteHeading: string;
    scheduleNoteText: string;
    ctaButton: string;
  };
  about: {
    heading: string;
    subheading: string;
    storyHeading: string;
    storyParagraphs: string[];
    missionHeading: string;
    missionText: string;
    valuesHeading: string;
    values: Array<{
      title: string;
      description: string;
    }>;
    coverageHeading: string;
    coverageText: string;
  };
  servicesPage: {
    heading: string;
    subheading: string;
    scopeNote: string;
  };
  pricingPage: {
    heading: string;
    subheading: string;
    propertySectionTitle: string;
    physioSectionTitle: string;
    travelNote: string;
    popularLabel: string;
  };
  howItWorksPage: {
    heading: string;
    subheading: string;
    steps: Array<{
      stepNumber: string;
      title: string;
      description: string;
    }>;
    serviceSpecificHeading: string;
    propertyFlowTitle: string;
    propertyFlowSteps: string[];
    physioFlowTitle: string;
    physioFlowSteps: string[];
  };
  faqsPage: {
    heading: string;
    subheading: string;
    categories: {
      all: string;
      general: string;
      property_watch: string;
      physiotherapy: string;
      booking: string;
    };
    items: FaqItem[];
  };
  contactPage: {
    heading: string;
    subheading: string;
    channelsHeading: string;
    phoneLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    locationLabel: string;
    socialsLabel: string;
    pendingValue: string;
    whatsappPendingNote: string;
    quickInquiryHeading: string;
    quickInquiryText: string;
  };
  legal: {
    privacyHeading: string;
    privacyUpdated: string;
    privacySections: Array<{
      title: string;
      paragraphs: string[];
    }>;
    termsHeading: string;
    termsUpdated: string;
    termsSections: Array<{
      title: string;
      paragraphs: string[];
    }>;
  };
  booking: {
    heading: string;
    subheading: string;
    noLoginNote: string;
    serviceLabel: string;
    packageLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailOptional: string;
    emailPlaceholder: string;
    preferredLangLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
    physioLocationLabel: string;
    physioLocationPlaceholder: string;
    physioSelectLocationFirst: string;
    physioAddressNotesLabel: string;
    physioAddressNotesPlaceholder: string;
    preferredDateLabel: string;
    physioDateHeading: string;
    physioSchedulePolicyNote: string;
    physioTimeSlotsHeading: string;
    physioDurationBadge: string;
    physioPendingConfirmationNote: string;
    noSlotsForDate: string;
    slotAvailable: string;
    slotUnavailable: string;
    slotConfirmed: string;
    slotReserved: string;
    messageLabel: string;
    messagePlaceholderProperty: string;
    messagePlaceholderPhysio: string;
    consentText: string;
    submitButton: string;
    submittingButton: string;
    validation: {
      nameRequired: string;
      phoneInvalid: string;
      emailInvalid: string;
      locationRequired: string;
      physioLocationRequired: string;
      dateRequired: string;
      slotRequired: string;
      consentRequired: string;
      packageRequired: string;
    };
    success: {
      title: string;
      demoTitle: string;
      referenceLabel: string;
      pendingNotice: string;
      whatsappNotConfiguredNote: string;
      supabaseStoredNote: string;
      demoModeNote: string;
      newInquiryButton: string;
    };
    errorGeneric: string;
    loadingAvailability: string;
  };
  footer: {
    tagline: string;
    coverageNote: string;
    servicesHeading: string;
    companyHeading: string;
    legalHeading: string;
    contactHeading: string;
    copyright: string;
  };
}
