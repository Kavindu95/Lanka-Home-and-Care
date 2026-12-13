/**
 * Future-Ready Admin & Operations Architecture Blueprint
 *
 * Intentionally NOT exposed as public routes in the initial launch build.
 * When adding the private operations portal later:
 * 1. Authenticate staff via Supabase Auth + verified role claims (`admin`, `coordinator`, `physiotherapist`).
 * 2. Enforce strict server-side authorization and Supabase RLS policies per role.
 */

export interface AdminRoadmapCapabilities {
  inquiryManagement: {
    statuses: Array<'pending' | 'contacted' | 'confirmed' | 'cancelled'>;
    actions: ['assign_coordinator', 'verify_travel_fee', 'confirm_booking', 'archive'];
  };
  appointmentConfirmation: {
    requiresManualVerification: true;
    preventsOverlappingConfirmedSlots: true;
    travelBufferMinutes: number;
  };
  availabilityManagement: {
    editableWorkingDaysPerWeek: boolean;
    editableDailyHours: boolean;
    holidayOverrides: boolean;
  };
  customerRecords: {
    overseasContactSupport: boolean;
    authorizationDocumentTracking: boolean;
    patientConsentFlag: boolean;
  };
  subscriptionManagement: {
    propertyWatchCadence: Array<'monthly' | 'biweekly' | 'weekly'>;
    physiotherapyCarePlans: Array<'single' | 'monthly_4' | 'monthly_8'>;
  };
  inspectionReports: {
    mediaAttachments: Array<'photo' | 'video'>;
    checklistItems: Array<'doors_windows_locks' | 'leaks_damage' | 'meter_readings'>;
  };
  revenueReporting: {
    currency: 'LKR';
    separateTravelLedger: boolean;
  };
}
