import express, { Request, Response, Router } from 'express';
import fs from 'fs';
import path from 'path';
import { PRICING_PLANS, ServiceType } from '../src/config/pricing';
import {
  AvailabilityWindow,
  BookedInterval,
  buildLocationAvailabilityWindows,
  computeSlotsForWindow,
  getColomboTodayIso,
  getScheduleWindowForLocationAndDate,
  minutesToTime,
  normalizePhysioLocation,
  PHYSIOTHERAPY_LOCATIONS,
  PHYSIOTHERAPY_SCHEDULE_POLICY,
  PhysioLocation,
  timeToMinutes,
} from '../src/config/schedule';
import { demoStore } from './demoStore';
import { getSupabaseServerClient, isSupabaseConfigured } from './supabaseClient';
import { sendBookingWhatsAppNotification } from './whatsapp';

const ROOT_DIR = process.cwd();
const BRAND_IMAGE_FILES = [
  'hero-home.jpg',
  'hero-physio.jpg',
  'card-property.jpg',
  'card-physio.jpg',
] as const;

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isNotPastColomboDate(isoDate: string): boolean {
  return isoDate >= getColomboTodayIso();
}

function normalizePhone(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

async function loadLocationAvailabilityData(location: PhysioLocation): Promise<{
  mode: 'supabase' | 'demo';
  windows: AvailabilityWindow[];
  appointments: BookedInterval[];
}> {
  const supabase = getSupabaseServerClient();
  const todayColombo = getColomboTodayIso();
  const baseWindows = buildLocationAvailabilityWindows(
    location,
    todayColombo,
    PHYSIOTHERAPY_SCHEDULE_POLICY.lookaheadDays
  );

  if (!supabase) {
    return {
      mode: 'demo',
      windows: baseWindows,
      appointments: demoStore.appointments,
    };
  }

  const [{ data: overrideRows, error: winError }, { data: apptData, error: apptError }] =
    await Promise.all([
      supabase
        .from('availability')
        .select('id, available_date, start_time, end_time, is_available')
        .gte('available_date', todayColombo)
        .order('available_date', { ascending: true }),
      supabase
        .from('appointments')
        .select('appointment_date, start_time, end_time, status')
        .gte('appointment_date', todayColombo)
        .neq('status', 'cancelled'),
    ]);

  if (winError || apptError) {
    throw new Error('Failed to load physiotherapy schedule from database.');
  }

  const overrides = (overrideRows ?? []) as AvailabilityWindow[];
  const windows = baseWindows
    .map((win) => {
      const override = overrides.find((o) => o.available_date === win.available_date);
      if (!override) return win;
      if (!override.is_available) return null;

      // Keep any custom DB bounds within the location's rule window
      const ruleStart = timeToMinutes(win.start_time);
      const ruleEnd = timeToMinutes(win.end_time);
      const customStart = Math.max(ruleStart, timeToMinutes(override.start_time));
      const customEnd = Math.min(ruleEnd, timeToMinutes(override.end_time));
      if (customEnd - customStart < PHYSIOTHERAPY_SCHEDULE_POLICY.sessionDurationMinutes) {
        return null;
      }

      return {
        ...win,
        id: override.id,
        start_time: minutesToTime(customStart),
        end_time: minutesToTime(customEnd),
      };
    })
    .filter((w): w is AvailabilityWindow => w !== null);

  return {
    mode: 'supabase',
    windows,
    appointments: (apptData ?? []) as BookedInterval[],
  };
}

export function handleHealth(_req: Request, res: Response) {
  res.json({
    ok: true,
    mode: isSupabaseConfigured() ? 'supabase' : 'demo',
  });
}

export function handleMediaStatus(_req: Request, res: Response) {
  const imagesDir = path.join(ROOT_DIR, 'public', 'images');
  const available: Record<string, boolean> = {};
  for (const file of BRAND_IMAGE_FILES) {
    available[file] = fs.existsSync(path.join(imagesDir, file));
  }
  res.json({ available });
}

export async function handleAvailability(req: Request, res: Response) {
  try {
    const rawLocation = typeof req.query.location === 'string' ? req.query.location.trim() : '';

    if (!rawLocation) {
      return res.json({
        mode: isSupabaseConfigured() ? 'supabase' : 'demo',
        policy: PHYSIOTHERAPY_SCHEDULE_POLICY,
        locations: PHYSIOTHERAPY_LOCATIONS,
        selectedLocation: null,
        dates: [],
      });
    }

    const location = normalizePhysioLocation(rawLocation);
    if (!location) {
      return res.status(400).json({
        error: 'INVALID_LOCATION',
        message: 'Unsupported physiotherapy service location.',
      });
    }

    const { mode, windows, appointments } = await loadLocationAvailabilityData(location);
    const now = new Date();

    const dates = windows
      .map((win) => {
        const slots = computeSlotsForWindow(
          win,
          appointments,
          PHYSIOTHERAPY_SCHEDULE_POLICY,
          now
        );
        // Hide today's date if every slot is already in the past
        const nonPastSlots = slots.filter((s) => s.reason !== 'past_time');
        if (nonPastSlots.length === 0) return null;

        return {
          id: win.id,
          date: win.available_date,
          windowStart: win.start_time.slice(0, 5),
          windowEnd: win.end_time.slice(0, 5),
          slots,
          hasAvailableSlots: slots.some((s) => s.available),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    return res.json({
      mode,
      policy: PHYSIOTHERAPY_SCHEDULE_POLICY,
      locations: PHYSIOTHERAPY_LOCATIONS,
      selectedLocation: location,
      dates,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'AVAILABILITY_ERROR',
      message: error instanceof Error ? error.message : 'Unable to fetch availability.',
    });
  }
}

export async function handleCreateInquiry(req: Request, res: Response) {
  try {
    const body = req.body ?? {};
    const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : '';
    const phone = typeof body.phone === 'string' ? normalizePhone(body.phone) : '';
    const emailRaw = typeof body.email === 'string' ? body.email.trim() : '';
    const language = body.language === 'si' ? 'si' : 'en';
    const serviceType: ServiceType | null =
      body.service_type === 'property_watch' || body.service_type === 'physiotherapy'
        ? body.service_type
        : null;
    const packageId = typeof body.package === 'string' ? body.package.trim() : '';
    let location = typeof body.location === 'string' ? body.location.trim() : '';
    const preferredDate = typeof body.preferred_date === 'string' ? body.preferred_date.trim() : '';
    const preferredTime =
      typeof body.preferred_time === 'string' ? body.preferred_time.trim().slice(0, 5) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    const consentAccepted = body.consent_accepted === true;

    if (customerName.length < 2 || customerName.length > 120) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'customer_name' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'phone' });
    }
    if (emailRaw && !isValidEmail(emailRaw)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'email' });
    }
    if (!serviceType) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'service_type' });
    }
    const matchedPlan = PRICING_PLANS.find(
      (plan) => plan.id === packageId && plan.serviceType === serviceType
    );
    if (!matchedPlan) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'package' });
    }
    if (location.length < 2 || location.length > 200) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'location' });
    }
    if (!isValidIsoDate(preferredDate) || !isNotPastColomboDate(preferredDate)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'preferred_date' });
    }
    if (!consentAccepted) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'consent_accepted' });
    }

    let slotEndTime: string | null = null;
    const normalizedPreferredTime: string | null =
      serviceType === 'physiotherapy' ? preferredTime : null;

    if (serviceType === 'physiotherapy') {
      const physioLoc = normalizePhysioLocation(location);
      if (!physioLoc) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          field: 'location',
          message: 'Please select a valid physiotherapy service location.',
        });
      }
      location = physioLoc;

      if (!/^\d{2}:\d{2}$/.test(preferredTime)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', field: 'preferred_time' });
      }

      const ruleWindow = getScheduleWindowForLocationAndDate(physioLoc, preferredDate);
      if (!ruleWindow) {
        return res.status(409).json({
          error: 'SLOT_UNAVAILABLE',
          message: `Selected date (${preferredDate}) is not available for ${physioLoc}.`,
        });
      }

      const { windows, appointments } = await loadLocationAvailabilityData(physioLoc);
      const targetWindow = windows.find(
        (w) => w.available_date === preferredDate && w.is_available
      );
      if (!targetWindow) {
        return res.status(409).json({
          error: 'SLOT_UNAVAILABLE',
          message: 'Selected date is not open for physiotherapy appointments.',
        });
      }

      const slots = computeSlotsForWindow(
        targetWindow,
        appointments,
        PHYSIOTHERAPY_SCHEDULE_POLICY,
        new Date()
      );
      const matchingSlot = slots.find((s) => s.startTime === preferredTime && s.available);
      if (!matchingSlot) {
        return res.status(409).json({
          error: 'SLOT_UNAVAILABLE',
          message:
            'Selected physiotherapy time slot is unavailable or overlaps an existing appointment.',
        });
      }

      slotEndTime = minutesToTime(
        timeToMinutes(preferredTime) + PHYSIOTHERAPY_SCHEDULE_POLICY.sessionDurationMinutes
      );
    }

    const supabase = getSupabaseServerClient();

    if (!supabase) {
      const duplicateDemo = demoStore.inquiries.find(
        (inq) =>
          inq.status !== 'cancelled' &&
          inq.phone === phone &&
          inq.service_type === serviceType &&
          inq.preferred_date === preferredDate &&
          (inq.preferred_time ?? null) === normalizedPreferredTime
      );

      if (duplicateDemo) {
        return res.status(409).json({
          error: 'DUPLICATE_SUBMISSION',
          message: 'A matching active inquiry for this date and phone number already exists.',
        });
      }

      const referenceId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
      demoStore.inquiries.push({
        id: referenceId,
        customer_name: customerName,
        phone,
        email: emailRaw || null,
        language,
        service_type: serviceType,
        package: matchedPlan.id,
        location,
        preferred_date: preferredDate,
        preferred_time: normalizedPreferredTime,
        message: message || null,
        status: 'pending',
        created_at: new Date().toISOString(),
      });

      if (serviceType === 'physiotherapy' && normalizedPreferredTime && slotEndTime) {
        demoStore.appointments.push({
          appointment_date: preferredDate,
          start_time: normalizedPreferredTime,
          end_time: slotEndTime,
          status: 'pending',
        });
      }

      const whatsappResult = await sendBookingWhatsAppNotification({
        referenceId,
        customerName,
        phone,
        language,
        serviceType,
        packageName: matchedPlan.en.name,
        location,
        preferredDate,
        preferredTime: normalizedPreferredTime,
      });

      return res.status(201).json({
        mode: 'demo',
        persistedToDatabase: false,
        referenceId,
        status: 'pending',
        whatsappNotification: whatsappResult,
      });
    }

    const { data: existingDup } = await supabase
      .from('inquiries')
      .select('id, preferred_time')
      .eq('phone', phone)
      .eq('service_type', serviceType)
      .eq('preferred_date', preferredDate)
      .neq('status', 'cancelled')
      .limit(10);

    const hasExactDup = (existingDup ?? []).some((row) =>
      serviceType === 'property_watch'
        ? true
        : (row.preferred_time ?? '').slice(0, 5) === normalizedPreferredTime
    );
    if (hasExactDup) {
      return res.status(409).json({
        error: 'DUPLICATE_SUBMISSION',
        message: 'A matching inquiry already exists for this phone number and date.',
      });
    }

    const { data: insertedInquiry, error: insertError } = await supabase
      .from('inquiries')
      .insert({
        customer_name: customerName,
        phone,
        email: emailRaw || null,
        language,
        service_type: serviceType,
        package: matchedPlan.id,
        location,
        preferred_date: preferredDate,
        preferred_time: normalizedPreferredTime ? `${normalizedPreferredTime}:00` : null,
        message: message || null,
        status: 'pending',
        consent_accepted: true,
      })
      .select('id')
      .single();

    if (insertError || !insertedInquiry) {
      if (insertError?.code === '23505') {
        return res.status(409).json({
          error: 'DUPLICATE_SUBMISSION',
          message: 'A matching active inquiry already exists.',
        });
      }
      throw new Error('Could not save inquiry to database.');
    }

    if (serviceType === 'physiotherapy' && normalizedPreferredTime && slotEndTime) {
      const { error: apptError } = await supabase.from('appointments').insert({
        inquiry_id: insertedInquiry.id,
        appointment_date: preferredDate,
        start_time: `${normalizedPreferredTime}:00`,
        end_time: `${slotEndTime}:00`,
        status: 'pending',
      });

      if (apptError) {
        await supabase.from('inquiries').delete().eq('id', insertedInquiry.id);
        return res.status(409).json({
          error: 'SLOT_UNAVAILABLE',
          message: 'Selected appointment slot is no longer available.',
        });
      }
    }

    const whatsappResult = await sendBookingWhatsAppNotification({
      referenceId: insertedInquiry.id,
      customerName,
      phone,
      language,
      serviceType,
      packageName: matchedPlan.en.name,
      location,
      preferredDate,
      preferredTime: normalizedPreferredTime,
    });

    return res.status(201).json({
      mode: 'supabase',
      persistedToDatabase: true,
      referenceId: insertedInquiry.id,
      status: 'pending',
      whatsappNotification: whatsappResult,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'SERVER_ERROR',
      message: error instanceof Error ? error.message : 'Unable to process inquiry.',
    });
  }
}

export function createApiRouter(): Router {
  const router = Router();
  router.use(express.json({ limit: '64kb' }));
  router.get('/health', handleHealth);
  router.get('/media-status', handleMediaStatus);
  router.get('/availability', handleAvailability);
  router.post('/inquiries', handleCreateInquiry);
  return router;
}
