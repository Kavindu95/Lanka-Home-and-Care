import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null | undefined;
let cachedConfigKey: string | undefined;

export interface SupabaseConfigStatus {
  configured: boolean;
  hasUrl: boolean;
  validUrl: boolean;
  hasServiceRoleKey: boolean;
  missingEnvVars: string[];
  isVercelProduction: boolean;
}

function getRawSupabaseUrl(): string {
  return (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
}

function getRawServiceRoleKey(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isProductionStrictDatabaseMode(): boolean {
  return process.env.VERCEL_ENV === 'production';
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const url = getRawSupabaseUrl();
  const key = getRawServiceRoleKey();
  const hasUrl = Boolean(url);
  const validUrl = isValidHttpUrl(url);
  const hasServiceRoleKey = Boolean(key);

  const missingEnvVars: string[] = [];
  if (!hasUrl || !validUrl) {
    missingEnvVars.push('SUPABASE_URL');
  }
  if (!hasServiceRoleKey) {
    missingEnvVars.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  return {
    configured: validUrl && hasServiceRoleKey,
    hasUrl,
    validUrl,
    hasServiceRoleKey,
    missingEnvVars,
    isVercelProduction: isProductionStrictDatabaseMode(),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigStatus().configured;
}

export function getSupabaseServerClient(): SupabaseClient | null {
  const status = getSupabaseConfigStatus();
  if (!status.configured) {
    cachedClient = null;
    cachedConfigKey = undefined;
    return null;
  }

  const url = getRawSupabaseUrl();
  const key = getRawServiceRoleKey();
  const nextKey = `${url}::${key.length}`;

  if (cachedClient && cachedConfigKey === nextKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedConfigKey = nextKey;
    return cachedClient;
  } catch (err) {
    console.error('[supabaseClient] Failed to initialize Supabase client:', err);
    cachedClient = null;
    cachedConfigKey = undefined;
    return null;
  }
}
