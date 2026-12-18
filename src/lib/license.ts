export type LicenseTier = 'free' | 'solo' | 'team' | 'company';

export interface LicenseState {
  tier: LicenseTier;
  key: string | null;
  activatedAt: string | null;
}

export const FREE_MAX_ROWS = 25;
export const FREE_MAX_CHARS = 2000;

const STORAGE_KEY = 'redakt_license_v1';

export function loadLicense(): LicenseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tier: 'free', key: null, activatedAt: null };
    const parsed = JSON.parse(raw) as Partial<LicenseState>;
    if (
      parsed.tier === 'solo' ||
      parsed.tier === 'team' ||
      parsed.tier === 'company'
    ) {
      return {
        tier: parsed.tier,
        key: parsed.key ?? null,
        activatedAt: parsed.activatedAt ?? null,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { tier: 'free', key: null, activatedAt: null };
}

export function clearLicense(): LicenseState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { tier: 'free', key: null, activatedAt: null };
}

export function isProTier(tier: LicenseTier): boolean {
  return tier === 'solo' || tier === 'team' || tier === 'company';
}

export function isTeamOrAbove(tier: LicenseTier): boolean {
  return tier === 'team' || tier === 'company';
}

/**
 * Validates and activates a one-time license key.
 * Includes built-in demo keys so you can test Solo/Team locally before
 * connecting LemonSqueezy or Gumroad's license validation endpoint.
 */
export async function activateLicenseKey(
  rawKey: string
): Promise<{ ok: true; license: LicenseState } | { ok: false; error: string }> {
  const key = rawKey.trim().toUpperCase();
  if (!key) {
    return { ok: false, error: 'Enter a license key.' };
  }

  let resolvedTier: LicenseTier | null = null;

  if (key === 'REDAKT-SOLO-DEMO') {
    resolvedTier = 'solo';
  } else if (key === 'REDAKT-TEAM-DEMO') {
    resolvedTier = 'team';
  } else if (key === 'REDAKT-COMPANY-DEMO') {
    resolvedTier = 'company';
  } else if (/^REDAKT-SOLO-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key)) {
    resolvedTier = 'solo';
  } else if (/^REDAKT-TEAM-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key)) {
    resolvedTier = 'team';
  } else if (/^REDAKT-COMP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key)) {
    resolvedTier = 'company';
  }

  if (!resolvedTier) {
    return {
      ok: false,
      error:
        'Invalid license key. To test Pro features locally, try REDAKT-SOLO-DEMO or REDAKT-TEAM-DEMO.',
    };
  }

  const license: LicenseState = {
    tier: resolvedTier,
    key,
    activatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(license));
  } catch {
    // continue even if storage is restricted
  }

  return { ok: true, license };
}
