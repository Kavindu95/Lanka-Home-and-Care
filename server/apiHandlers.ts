import fs from 'fs';
import path from 'path';
import { PRICING_PLANS, ServiceType } from '../src/config/pricing.js';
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
} from '../src/config/schedule.js';
import { demoStore } from './demoStore.js';
import {
  getSupabaseConfigStatus,
  getSupabaseServerClient,
  isProductionStrictDatabaseMode,
  isSupabaseConfigured,
} from './supabaseClient.js';
import { sendBookingWhatsAppNotification } from './whatsapp.js';

export interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(payload: unknown): unknown;
}

interface SupabaseQueryError {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

class DatabaseDiagnosticError extends Error {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly table: string;
  readonly pgCode?: string;

  constructor(params: {
    statusCode: number;
    errorCode: string;
    message: string;
    table: string;
    pgCode?: string;
  }) {
    super(params.message);
    this.statusCode = params.statusCode;
    this.errorCode = params.errorCode;
    this.table = params.table;
    this.pgCode = params.pgCode;
  }
}

const ROOT_DIR = process.cwd();
const BRAND_IMAGE_FILES = [
  'hero-home.jpg',
  'hero-physio.jpg',
  'card-property.jpg',
  'card-physio.jpg',
] as const;

function buildSupabaseError(table: string, err: SupabaseQueryError): DatabaseDiagnosticError {
  const code = err.code || '';
  const rawMessage = err.message || 'Database query failed.';

  if (code === '42P01' || code === 'PGRST205') {
    return new DatabaseDiagnosticError({
      statusCode: 503,
      errorCode: 'SUPABASE_SCHEMA_MISSING',
      table,
      pgCode: code,
      message: `Required Supabase table "public.${table}" was not found. Run supabase/schema.sql in the Supabase SQL Editor.`,
    });
  }

  if (code === '42703' || code === 'PGRST204') {
    return new DatabaseDiagnosticError({
      statusCode: 503,
      errorCode: 'SUPABASE_SCHEMA_MISMATCH',
      table,
      pgCode: code,
      message: `Supabase table "public.${table}" is missing an expected column (${rawMessage}). Re-run supabase/schema.sql in the Supabase SQL Editor.`,
    });
  }

  if (code === '42501' || /permission denied|row-level security|JWT|Invalid API key/i.test(rawMessage)) {
    return new DatabaseDiagnosticError({
      statusCode: 503,
      errorCode: 'SUPABASE_PERMISSION_ERROR',
      table,
      pgCode: code || undefined,
      message: `Supabase access denied on "public.${table}". Verify that SUPABASE_SERVICE_ROLE_KEY (not the anon key) is configured in Vercel.`,
    });
  }

  return new DatabaseDiagnosticError({
    statusCode: 503,
    errorCode: 'SUPABASE_QUERY_ERROR',
    table,
    pgCode: code || undefined,
    message: `Supabase query failed on "public.${table}": ${rawMessage}`,
  });
}

function sendMissingConfigResponse(res: ApiResponse) {
  const status = getSupabaseConfigStatus();
  return res.status(503).json({
    error: 'SUPABASE_NOT_CONFIGURED',
    message: `Server database configuration is missing or invalid in production (${status.missingEnvVars.join(', ')}). Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.`,
    missingEnvVars: status.missingEnvVars,
  });
}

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
  return digits.length >= 7 && digits.length <= 16 && raw.trim().length <= 32;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

function getQueryParam(req: ApiRequest, key: string): string {
  const raw = req.query?.[key];
  if (typeof raw === 'string') return raw.trim();
  if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0].trim();
  return '';
}

function parseJsonBody(req: ApiRequest): { ok: true; body: Record<string, unknown> } | { ok: false } {
  if (req.body === undefined || req.body === null) {
    return { ok: true, body: {} };
  }
  if (typeof req.body === 'string') {
    const trimmed = req.body.trim();
    if (!trimmed) return { ok: true, body: {} };
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object') {
        return { ok: true, body: parsed as Record<string, unknown> };
      }
      return { ok: false };
    } catch {
      return { ok: false };
    }
  }
  if (typeof req.body === 'object') {
    return { ok: true, body: req.body as Record<string, unknown> };
  }
  return { ok: false };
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
    if (isProductionStrictDatabaseMode()) {
      const status = getSupabaseConfigStatus();
      throw new DatabaseDiagnosticError({
        statusCode: 503,
        errorCode: 'SUPABASE_NOT_CONFIGURED',
        table: 'availability',
        message: `Missing or invalid server database environment variables: ${status.missingEnvVars.join(', ')}.`,
      });
    }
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
        .select('id, available_date, location, start_time, end_time, is_available')
        .gte('available_date', todayColombo)
        .order('available_date', { ascending: true }),
      supabase
        .from('appointments')
        .select('appointment_date, start_time, end_time, status')
        .gte('appointment_date', todayColombo)
        .neq('status', 'cancelled'),
    ]);

  if (winError) {
    console.error('[availability] Supabase availability table query error:', winError);
    throw buildSupabaseError('availability', winError);
  }
  if (apptError) {
    console.error('[availability] Supabase appointments table query error:', apptError);
    throw buildSupabaseError('appointments', apptError);
  }

  type OverrideRow = AvailabilityWindow & { location?: string | null };
  const overrides = (overrideRows ?? []) as OverrideRow[];
  const windows = baseWindows
    .map((win) => {
      const override =
        overrides.find((o) => o.available_date === win.available_date && o.location === location) ??
        overrides.find((o) => o.available_date === win.available_date && !o.location);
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

export async function handleHealth(_req: ApiRequest, res: ApiResponse) {
  const config = getSupabaseConfigStatus();

  if (!config.configured) {
    if (config.isVercelProduction) {
      return res.status(503).json({
        ok: false,
        mode: 'unconfigured',
        error: 'SUPABASE_NOT_CONFIGURED',
        missingEnvVars: config.missingEnvVars,
        message: `Missing or invalid Vercel Environment Variables: ${config.missingEnvVars.join(', ')}.`,
      });
    }
    return res.status(200).json({
      ok: true,
      mode: 'demo',
      supabaseConfigured: false,
    });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return res.status(503).json({
      ok: false,
      mode: 'unconfigured',
      error: 'SUPABASE_INIT_FAILED',
      message: 'Failed to initialize Supabase client.',
    });
  }

  const [inqCheck, availCheck, apptCheck] = await Promise.all([
    supabase.from('inquiries').select('id').limit(1),
    supabase.from('availability').select('id').limit(1),
    supabase.from('appointments').select('id').limit(1),
  ]);

  const errors: Record<string, string> = {};
  if (inqCheck.error) errors.inquiries = `${inqCheck.error.code || 'ERR'}: ${inqCheck.error.message}`;
  if (availCheck.error) errors.availability = `${availCheck.error.code || 'ERR'}: ${availCheck.error.message}`;
  if (apptCheck.error) errors.appointments = `${apptCheck.error.code || 'ERR'}: ${apptCheck.error.message}`;

  if (Object.keys(errors).length > 0) {
    console.error('[health] Supabase schema/connectivity check failed:', errors);
    return res.status(503).json({
      ok: false,
      mode: 'supabase',
      error: 'SUPABASE_SCHEMA_OR_CONNECTION_ERROR',
      tables: {
        inquiries: !inqCheck.error,
        availability: !availCheck.error,
        appointments: !apptCheck.error,
      },
      tableErrors: errors,
    });
  }

  return res.status(200).json({
    ok: true,
    mode: 'supabase',
    tables: {
      inquiries: true,
      availability: true,
      appointments: true,
    },
  });
}

export function handleMediaStatus(_req: ApiRequest, res: ApiResponse) {
  const imagesDir = path.join(ROOT_DIR, 'public', 'images');
  const available: Record<string, boolean> = {};
  for (const file of BRAND_IMAGE_FILES) {
    try {
      available[file] = fs.existsSync(path.join(imagesDir, file));
    } catch {
      available[file] = false;
    }
  }
  return res.status(200).json({ available });
}

export async function handleAvailability(req: ApiRequest, res: ApiResponse) {
  try {
    if (isProductionStrictDatabaseMode() && !isSupabaseConfigured()) {
      return sendMissingConfigResponse(res);
    }

    const rawLocation = getQueryParam(req, 'location');

    if (!rawLocation) {
      return res.status(200).json({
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
        message: `Unsupported physiotherapy service location "${rawLocation}". Supported locations: ${PHYSIOTHERAPY_LOCATIONS.join(', ')}.`,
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

    return res.status(200).json({
      mode,
      policy: PHYSIOTHERAPY_SCHEDULE_POLICY,
      locations: PHYSIOTHERAPY_LOCATIONS,
      selectedLocation: location,
      dates,
    });
  } catch (error) {
    console.error('[availability] Unhandled error:', error);
    if (error instanceof DatabaseDiagnosticError) {
      return res.status(error.statusCode).json({
        error: error.errorCode,
        message: error.message,
        table: error.table,
        code: error.pgCode ?? null,
      });
    }
    return res.status(500).json({
      error: 'AVAILABILITY_ERROR',
      message: error instanceof Error ? error.message : 'Unable to fetch availability.',
    });
  }
}

export async function handleCreateInquiry(req: ApiRequest, res: ApiResponse) {
  try {
    if (isProductionStrictDatabaseMode() && !isSupabaseConfigured()) {
      return sendMissingConfigResponse(res);
    }

    const parsed = parseJsonBody(req);
    if (!parsed.ok) {
      return res.status(400).json({
        error: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      });
    }
    const body = parsed.body;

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
      if (isProductionStrictDatabaseMode()) {
        return sendMissingConfigResponse(res);
      }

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

    const { data: existingDup, error: dupError } = await supabase
      .from('inquiries')
      .select('id, preferred_time')
      .eq('phone', phone)
      .eq('service_type', serviceType)
      .eq('preferred_date', preferredDate)
      .neq('status', 'cancelled')
      .limit(10);

    if (dupError) {
      console.error('[inquiries] Supabase duplicate check error:', dupError);
      throw buildSupabaseError('inquiries', dupError);
    }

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
      if (insertError?.code === '23514') {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: insertError.message || 'Submitted inquiry data did not satisfy database constraints.',
        });
      }
      console.error('[inquiries] Supabase insert inquiry error:', insertError);
      throw buildSupabaseError('inquiries', insertError ?? { message: 'Empty insert result' });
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
        if (apptError.code === '23P01' || apptError.code === '23505') {
          return res.status(409).json({
            error: 'SLOT_UNAVAILABLE',
            message: 'Selected appointment slot is no longer available.',
          });
        }
        console.error('[inquiries] Supabase insert appointment error:', apptError);
        throw buildSupabaseError('appointments', apptError);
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
    console.error('[inquiries] Unhandled error:', error);
    if (error instanceof DatabaseDiagnosticError) {
      return res.status(error.statusCode).json({
        error: error.errorCode,
        message: error.message,
        table: error.table,
        code: error.pgCode ?? null,
      });
    }
    return res.status(500).json({
      error: 'SERVER_ERROR',
      message: error instanceof Error ? error.message : 'Unable to process inquiry.',
    });
  }
}
