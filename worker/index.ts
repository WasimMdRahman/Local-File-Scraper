/**
 * Cloudflare Worker entry for Redakt
 *
 * Handles POST /api/verify-license against Dodo Payments or Polar.sh.
 * Static assets and SPA routes (/, /app, /welcome, /terms, /privacy) are
 * served directly by Cloudflare Workers Static Assets.
 *
 * Configure in Cloudflare Worker → Settings → Variables and Secrets:
 *   Option A (Dodo Payments):
 *     DODO_API_KEY
 *     DODO_TEST_MODE          (optional, "true" for test.dodopayments.com)
 *     DODO_SOLO_PRODUCT_ID    (optional)
 *     DODO_TEAM_PRODUCT_ID    (optional)
 *     DODO_COMPANY_PRODUCT_ID (optional)
 *
 *   Option B (Polar.sh):
 *     POLAR_ORGANIZATION_ID
 *     POLAR_SOLO_BENEFIT_ID   (optional)
 *     POLAR_TEAM_BENEFIT_ID   (optional)
 *     POLAR_COMPANY_BENEFIT_ID(optional)
 */

interface Env {
  DODO_API_KEY?: string;
  DODO_TEST_MODE?: string;
  DODO_SOLO_PRODUCT_ID?: string;
  DODO_SMALL_TEAM_PRODUCT_ID?: string;
  DODO_TEAM_PRODUCT_ID?: string;
  DODO_BUSINESS_PRODUCT_ID?: string;
  DODO_ENTERPRISE_PRODUCT_ID?: string;
  DODO_COMPANY_PRODUCT_ID?: string;
  POLAR_ORGANIZATION_ID?: string;
  POLAR_SOLO_BENEFIT_ID?: string;
  POLAR_SMALL_TEAM_BENEFIT_ID?: string;
  POLAR_TEAM_BENEFIT_ID?: string;
  POLAR_BUSINESS_BENEFIT_ID?: string;
  POLAR_ENTERPRISE_BENEFIT_ID?: string;
  POLAR_COMPANY_BENEFIT_ID?: string;
}

type Tier = 'solo' | 'small_team' | 'team' | 'business' | 'enterprise';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function resolveTierFromId(
  id: string | undefined,
  env: {
    solo?: string;
    smallTeam?: string;
    team?: string;
    business?: string;
    enterprise?: string;
  }
): Tier {
  if (id && env.enterprise && id === env.enterprise) return 'enterprise';
  if (id && env.business && id === env.business) return 'business';
  if (id && env.team && id === env.team) return 'team';
  if (id && env.smallTeam && id === env.smallTeam) return 'small_team';
  return 'solo';
}

async function handleVerifyLicense(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let key = '';
  try {
    const body = (await request.json()) as { key?: string };
    key = typeof body.key === 'string' ? body.key.trim() : '';
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
  }

  if (!key) {
    return jsonResponse({ ok: false, error: 'License key is required.' }, 400);
  }

  // 1. Dodo Payments verification
  if (env.DODO_API_KEY) {
    const baseUrl =
      env.DODO_TEST_MODE === 'true'
        ? 'https://test.dodopayments.com'
        : 'https://live.dodopayments.com';

    try {
      const res = await fetch(`${baseUrl}/licenses/activate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.DODO_API_KEY}`,
        },
        body: JSON.stringify({
          license_key: key,
          name: 'Redakt Local PWA',
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        product_id?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        return jsonResponse(
          {
            ok: false,
            error: data.message || data.error || 'License key could not be verified.',
          },
          400
        );
      }

      const tier = resolveTierFromId(data.product_id, {
        solo: env.DODO_SOLO_PRODUCT_ID,
        smallTeam: env.DODO_SMALL_TEAM_PRODUCT_ID,
        team: env.DODO_TEAM_PRODUCT_ID,
        business: env.DODO_BUSINESS_PRODUCT_ID || env.DODO_COMPANY_PRODUCT_ID,
        enterprise: env.DODO_ENTERPRISE_PRODUCT_ID,
      });

      return jsonResponse({ ok: true, tier, key });
    } catch {
      return jsonResponse(
        { ok: false, error: 'Unable to reach license server. Please try again.' },
        502
      );
    }
  }

  // 2. Polar.sh verification
  if (env.POLAR_ORGANIZATION_ID) {
    try {
      const res = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          organization_id: env.POLAR_ORGANIZATION_ID,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        status?: string;
        benefit_id?: string;
        detail?: string;
      };

      if (!res.ok || data.status !== 'granted') {
        return jsonResponse(
          {
            ok: false,
            error: data.detail || 'Invalid or revoked license key.',
          },
          400
        );
      }

      const tier = resolveTierFromId(data.benefit_id, {
        solo: env.POLAR_SOLO_BENEFIT_ID,
        smallTeam: env.POLAR_SMALL_TEAM_BENEFIT_ID,
        team: env.POLAR_TEAM_BENEFIT_ID,
        business: env.POLAR_BUSINESS_BENEFIT_ID || env.POLAR_COMPANY_BENEFIT_ID,
        enterprise: env.POLAR_ENTERPRISE_BENEFIT_ID,
      });

      return jsonResponse({ ok: true, tier, key });
    } catch {
      return jsonResponse(
        { ok: false, error: 'Unable to reach license server. Please try again.' },
        502
      );
    }
  }

  return jsonResponse(
    {
      ok: false,
      error:
        'License verification is not configured yet. Add DODO_API_KEY or POLAR_ORGANIZATION_ID in Cloudflare Worker Variables.',
    },
    503
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/verify-license') {
      return handleVerifyLicense(request, env);
    }
    return new Response('Not found', { status: 404 });
  },
};
