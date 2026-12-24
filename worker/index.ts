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

import { REDAKT_GUIDE_PDF_BASE64 } from './guide-data';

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

const TIER_PRICE_USD: Record<Tier, number> = {
  solo: 25,
  small_team: 100,
  team: 250,
  business: 600,
  enterprise: 1500,
};

function resolveProductIdForPlan(plan: string, env: Env): { tier: Tier; productId: string } | null {
  const normalized = plan.trim().toLowerCase().replace('-', '_');
  if (normalized === 'solo') {
    return { tier: 'solo', productId: (env.DODO_SOLO_PRODUCT_ID || '').trim() };
  }
  if (normalized === 'small_team' || normalized === 'smallteam') {
    return { tier: 'small_team', productId: (env.DODO_SMALL_TEAM_PRODUCT_ID || '').trim() };
  }
  if (normalized === 'team') {
    return { tier: 'team', productId: (env.DODO_TEAM_PRODUCT_ID || '').trim() };
  }
  if (normalized === 'business') {
    return {
      tier: 'business',
      productId: (env.DODO_BUSINESS_PRODUCT_ID || env.DODO_COMPANY_PRODUCT_ID || '').trim(),
    };
  }
  if (normalized === 'enterprise') {
    return { tier: 'enterprise', productId: (env.DODO_ENTERPRISE_PRODUCT_ID || '').trim() };
  }
  return null;
}

async function handleCreateCheckout(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  if (!env.DODO_API_KEY) {
    return jsonResponse(
      {
        ok: false,
        error: 'Checkout is not configured yet. Add DODO_API_KEY in Cloudflare Worker Secrets.',
      },
      503
    );
  }

  let body: {
    plan?: string;
    name?: string;
    email?: string;
    company?: string;
    existingLicenseKey?: string;
    existingTier?: string;
  };
  try {
    body = (await request.json()) as {
      plan?: string;
      name?: string;
      email?: string;
      company?: string;
      existingLicenseKey?: string;
      existingTier?: string;
    };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
  }

  const planInfo = resolveProductIdForPlan(body.plan || '', env);
  if (!planInfo) {
    return jsonResponse({ ok: false, error: 'Invalid license plan selected.' }, 400);
  }
  if (!planInfo.productId) {
    return jsonResponse(
      {
        ok: false,
        error: `Product ID for the "${planInfo.tier}" plan is not configured in Cloudflare yet.`,
      },
      503
    );
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const company = typeof body.company === 'string' ? body.company.trim().slice(0, 140) : '';

  if (!name) {
    return jsonResponse({ ok: false, error: 'Full name is required.' }, 400);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ ok: false, error: 'A valid email address is required.' }, 400);
  }

  const baseUrl =
    env.DODO_TEST_MODE === 'true'
      ? 'https://test.dodopayments.com'
      : 'https://live.dodopayments.com';

  const origin = new URL(request.url).origin;
  const returnUrl = `${origin}/welcome?plan=${encodeURIComponent(planInfo.tier)}`;

  // Automated upgrade credit: if user has an active lower-tier license key,
  // validate it with Dodo and auto-generate a 1-use discount code for the difference.
  let appliedDiscountCode: string | undefined;
  let upgradedFromTier: Tier | undefined;
  const existingKey =
    typeof body.existingLicenseKey === 'string' ? body.existingLicenseKey.trim() : '';

  if (existingKey) {
    try {
      const valRes = await fetch(`${baseUrl}/licenses/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.DODO_API_KEY}`,
        },
        body: JSON.stringify({ license_key: existingKey }),
      });

      const valData = (await valRes.json().catch(() => ({}))) as {
        valid?: boolean;
        product_id?: string;
        status?: string;
      };

      const isValid = valRes.ok && (valData.valid === true || valData.status === 'active');
      if (isValid) {
        let detectedTier: Tier | null = null;
        if (valData.product_id) {
          detectedTier = resolveTierFromId(valData.product_id, {
            solo: env.DODO_SOLO_PRODUCT_ID,
            smallTeam: env.DODO_SMALL_TEAM_PRODUCT_ID,
            team: env.DODO_TEAM_PRODUCT_ID,
            business: env.DODO_BUSINESS_PRODUCT_ID || env.DODO_COMPANY_PRODUCT_ID,
            enterprise: env.DODO_ENTERPRISE_PRODUCT_ID,
          });
        } else {
          // Fallback: look up license key record to confirm product_id if validate omitted it
          const listRes = await fetch(
            `${baseUrl}/license_keys?page_size=20`,
            {
              headers: { Authorization: `Bearer ${env.DODO_API_KEY}` },
            }
          ).catch(() => null);
          const listData = listRes?.ok
            ? ((await listRes.json().catch(() => ({}))) as {
                items?: Array<{ key?: string; license_key?: string; product_id?: string; status?: string }>;
              })
            : null;
          const match = listData?.items?.find(
            (item) =>
              (item.key === existingKey || item.license_key === existingKey) &&
              item.status === 'active'
          );
          if (match?.product_id) {
            detectedTier = resolveTierFromId(match.product_id, {
              solo: env.DODO_SOLO_PRODUCT_ID,
              smallTeam: env.DODO_SMALL_TEAM_PRODUCT_ID,
              team: env.DODO_TEAM_PRODUCT_ID,
              business: env.DODO_BUSINESS_PRODUCT_ID || env.DODO_COMPANY_PRODUCT_ID,
              enterprise: env.DODO_ENTERPRISE_PRODUCT_ID,
            });
          } else if (
            body.existingTier === 'solo' ||
            body.existingTier === 'small_team' ||
            body.existingTier === 'team' ||
            body.existingTier === 'business'
          ) {
            detectedTier = body.existingTier;
          }
        }

        if (detectedTier) {
          const creditUsd = TIER_PRICE_USD[detectedTier];
          const targetUsd = TIER_PRICE_USD[planInfo.tier];
          if (creditUsd > 0 && creditUsd < targetUsd) {
            const basisPoints = Math.min(9900, Math.max(1, Math.round((creditUsd / targetUsd) * 10000)));
            const discRes = await fetch(`${baseUrl}/discounts`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${env.DODO_API_KEY}`,
              },
              body: JSON.stringify({
                amount: basisPoints,
                type: 'percentage',
                name: `Upgrade credit (${detectedTier} to ${planInfo.tier})`,
                usage_limit: 1,
                restricted_to: [planInfo.productId],
              }),
            });

            const discData = (await discRes.json().catch(() => ({}))) as {
              code?: string;
              message?: string;
              error?: string;
            };

            if (!discRes.ok || !discData.code) {
              return jsonResponse(
                {
                  ok: false,
                  error:
                    'Could not apply automatic upgrade credit right now. Please email contact@redakt.pro with your license key for an upgrade code.',
                },
                502
              );
            }

            appliedDiscountCode = discData.code;
            upgradedFromTier = detectedTier;
          }
        }
      }
    } catch {
      return jsonResponse(
        {
          ok: false,
          error:
            'Could not verify your existing license for upgrade credit. Please try again or email contact@redakt.pro.',
        },
        502
      );
    }
  }

  const payload: Record<string, unknown> = {
    product_cart: [{ product_id: planInfo.productId, quantity: 1 }],
    return_url: returnUrl,
    ...(appliedDiscountCode ? { discount_code: appliedDiscountCode } : {}),
    customer: {
      email,
      name,
    },
    metadata: {
      plan_tier: planInfo.tier,
      ...(company ? { company_name: company } : {}),
      ...(upgradedFromTier ? { upgraded_from_tier: upgradedFromTier } : {}),
      ...(upgradedFromTier && existingKey ? { previous_license_key: existingKey } : {}),
    },
  };

  try {
    const res = await fetch(`${baseUrl}/checkouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.DODO_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      checkout_url?: string;
      session_id?: string;
      message?: string;
      error?: string;
    };

    if (!res.ok || !data.checkout_url) {
      return jsonResponse(
        {
          ok: false,
          error: data.message || data.error || 'Could not create Dodo Payments checkout session.',
        },
        res.status >= 400 ? res.status : 502
      );
    }

    return jsonResponse({
      ok: true,
      checkoutUrl: data.checkout_url,
      sessionId: data.session_id || null,
    });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Unable to reach Dodo Payments. Please try again.' },
      502
    );
  }
}

function decodeBase64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function handleDownloadGuide(request: Request, env: Env): Promise<Response> {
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
    return jsonResponse({ ok: false, error: 'Active paid license key required.' }, 401);
  }

  if (!env.DODO_API_KEY) {
    return jsonResponse({ ok: false, error: 'License server not configured.' }, 503);
  }

  const baseUrl =
    env.DODO_TEST_MODE === 'true'
      ? 'https://test.dodopayments.com'
      : 'https://live.dodopayments.com';

  try {
    const valRes = await fetch(`${baseUrl}/licenses/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.DODO_API_KEY}`,
      },
      body: JSON.stringify({ license_key: key }),
    });

    const valData = (await valRes.json().catch(() => ({}))) as {
      valid?: boolean;
      status?: string;
    };

    const isValid = valRes.ok && (valData.valid === true || valData.status === 'active');
    if (!isValid) {
      return jsonResponse(
        { ok: false, error: 'A valid paid license key is required to download the guide.' },
        401
      );
    }

    const pdfBytes = decodeBase64ToBytes(REDAKT_GUIDE_PDF_BASE64);
    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Redakt-Quick-Start-Guide.pdf"',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Could not verify license to download guide. Please try again.' },
      502
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/verify-license') {
      return handleVerifyLicense(request, env);
    }
    if (url.pathname === '/api/create-checkout') {
      return handleCreateCheckout(request, env);
    }
    if (url.pathname === '/api/guide') {
      return handleDownloadGuide(request, env);
    }
    return new Response('Not found', { status: 404 });
  },
};
