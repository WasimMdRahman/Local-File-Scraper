export type LicenseTier = 'free' | 'solo' | 'small_team' | 'team' | 'business' | 'enterprise';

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
      parsed.tier === 'small_team' ||
      parsed.tier === 'team' ||
      parsed.tier === 'business' ||
      parsed.tier === 'enterprise'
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
  return (
    tier === 'solo' ||
    tier === 'small_team' ||
    tier === 'team' ||
    tier === 'business' ||
    tier === 'enterprise'
  );
}

export function isTeamOrAbove(tier: LicenseTier): boolean {
  return (
    tier === 'small_team' ||
    tier === 'team' ||
    tier === 'business' ||
    tier === 'enterprise'
  );
}

export function formatTierName(tier: string | null | undefined): string {
  const normalized = (tier || '').trim().toLowerCase().replace('-', '_');
  switch (normalized) {
    case 'solo':
      return 'Solo';
    case 'small_team':
    case 'smallteam':
      return 'Small Team';
    case 'team':
      return 'Team';
    case 'business':
      return 'Business';
    case 'enterprise':
      return 'Enterprise';
    default:
      return 'Free';
  }
}

function saveLicense(tier: LicenseTier, key: string): LicenseState {
  const license: LicenseState = {
    tier,
    key,
    activatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(license));
  } catch {
    // continue even if storage is restricted
  }
  return license;
}

/**
 * Verifies a license key against the Cloudflare Pages Function (/api/verify-license).
 * In local Vite dev mode (when /api/verify-license is not running), accepts
 * REDAKT-SOLO-DEMO and REDAKT-TEAM-DEMO for local testing only.
 */
export async function activateLicenseKey(
  rawKey: string
): Promise<{ ok: true; license: LicenseState } | { ok: false; error: string }> {
  const key = rawKey.trim();
  if (!key) {
    return { ok: false, error: 'Enter a license key.' };
  }

  // Local dev fallback keys (strictly disabled in production builds)
  if (import.meta.env.DEV) {
    const upper = key.toUpperCase();
    if (upper === 'REDAKT-SOLO-DEMO') {
      return { ok: true, license: saveLicense('solo', upper) };
    }
    if (upper === 'REDAKT-SMALL-TEAM-DEMO') {
      return { ok: true, license: saveLicense('small_team', upper) };
    }
    if (upper === 'REDAKT-TEAM-DEMO') {
      return { ok: true, license: saveLicense('team', upper) };
    }
    if (upper === 'REDAKT-BUSINESS-DEMO' || upper === 'REDAKT-COMPANY-DEMO') {
      return { ok: true, license: saveLicense('business', upper) };
    }
    if (upper === 'REDAKT-ENTERPRISE-DEMO') {
      return { ok: true, license: saveLicense('enterprise', upper) };
    }
  }

  try {
    const res = await fetch('/api/verify-license', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      tier?: LicenseTier;
      key?: string;
      error?: string;
    };

    if (!res.ok || !data.ok || !data.tier) {
      return {
        ok: false,
        error: data.error || 'Invalid or expired license key.',
      };
    }

    return { ok: true, license: saveLicense(data.tier, data.key || key) };
  } catch {
    return {
      ok: false,
      error:
        'Could not reach the verification server. Connect to the internet once to activate your key.',
    };
  }
}

/**
 * Downloads the paid-only Quick-Start & IT Security PDF guide via POST /api/guide
 * after verifying the user's active license key on the server.
 */
export async function downloadPaidGuidePdf(
  licenseKey: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  const key = (licenseKey || '').trim();
  if (!key) {
    return { ok: false, error: 'Activate a paid license key to download the PDF guide.' };
  }
  try {
    const res = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    });
    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        error: errData.error || 'Could not download the PDF guide.',
      };
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Redakt-Quick-Start-Guide.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Connect to the internet to download the PDF guide.',
    };
  }
}
