import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Lock, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';
import { formatTierName, isProTier, loadLicense } from '../lib/license';

type PlanSlug = 'solo' | 'small_team' | 'team' | 'business' | 'enterprise';

interface PlanInfo {
  slug: PlanSlug;
  name: string;
  price: string;
  activations: string;
  summary: string;
  features: string[];
}

const PLANS: Record<PlanSlug, PlanInfo> = {
  solo: {
    slug: 'solo',
    name: 'Solo',
    price: SITE_CONFIG.pricing.solo.price,
    activations: '1 activation',
    summary: 'For individuals scrubbing client spreadsheets and text locally.',
    features: [
      '1 activation · unlimited rows & file sizes',
      '1-click Restore AI response (Unmask)',
      'Excel (.xlsx), CSV & plain-text export',
      'Custom word & client-name rules',
      'Installable offline desktop PWA',
    ],
  },
  small_team: {
    slug: 'small_team',
    name: 'Small Team',
    price: SITE_CONFIG.pricing.smallTeam.price,
    activations: 'Up to 5 activations',
    summary: 'For boutique practices, small agencies, and teams of up to 5.',
    features: [
      'Up to 5 activations ($20/seat)',
      'Everything in Solo',
      'Export & share rule presets across staff',
      'Downloadable redaction summary log',
      'Company invoice & VAT/GST receipt',
    ],
  },
  team: {
    slug: 'team',
    name: 'Team',
    price: SITE_CONFIG.pricing.team.price,
    activations: 'Up to 15 activations',
    summary: 'For accounting firms, recruiting agencies, and growing ops teams.',
    features: [
      'Up to 15 activations (save $125 vs. Solo)',
      'Everything in Small Team',
      'Single license key for team-wide rollout',
      'Direct setup help via email',
    ],
  },
  business: {
    slug: 'business',
    name: 'Business',
    price: SITE_CONFIG.pricing.business.price,
    activations: 'Up to 50 activations',
    summary: 'For mid-size firms and multi-department rollouts.',
    features: [
      'Up to 50 activations ($12/seat)',
      'Everything in Team',
      'Single license key for firm-wide deployment',
      'Company invoice & VAT/GST receipt',
    ],
  },
  enterprise: {
    slug: 'enterprise',
    name: 'Enterprise & Self-Hosted',
    price: SITE_CONFIG.pricing.enterprise.price,
    activations: 'Unlimited seats',
    summary: 'Unlimited company seats plus standalone offline intranet bundle.',
    features: [
      'Unlimited activations across your organization',
      'Standalone offline static bundle for internal intranet',
      'Everything in Business',
      'Direct onboarding & support via email',
    ],
  },
};

function parsePlanParam(raw: string | null): PlanSlug {
  const normalized = (raw || '').trim().toLowerCase().replace('-', '_');
  if (normalized === 'smallteam' || normalized === 'small_team') return 'small_team';
  if (
    normalized === 'solo' ||
    normalized === 'team' ||
    normalized === 'business' ||
    normalized === 'enterprise'
  ) {
    return normalized;
  }
  return 'solo';
}

const TIER_PRICE_NUM: Record<PlanSlug, number> = {
  solo: 25,
  small_team: 100,
  team: 250,
  business: 600,
  enterprise: 1500,
};

export function CheckoutPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [existingLicense] = useState(() => loadLicense());
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>(() =>
    parsePlanParam(searchParams.get('plan'))
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plan = PLANS[selectedPlan];
  const isTeamPlan = selectedPlan !== 'solo';

  const existingTierPrice =
    isProTier(existingLicense.tier) && existingLicense.key
      ? TIER_PRICE_NUM[existingLicense.tier as PlanSlug] ?? 0
      : 0;
  const selectedPriceNum = TIER_PRICE_NUM[selectedPlan];
  const upgradeCredit =
    existingTierPrice > 0 && existingTierPrice < selectedPriceNum ? existingTierPrice : 0;
  const netPayableUsd = selectedPriceNum - upgradeCredit;
  const formattedNetPrice = `$${netPayableUsd.toLocaleString('en-US')}`;

  function handleSelectPlan(slug: PlanSlug) {
    setSelectedPlan(slug);
    setError(null);
    setSearchParams({ plan: slug }, { replace: true });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCompany = company.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so we can send your license key.');
      return;
    }
    if (!agreedTerms) {
      setError('Please agree to the Terms of Service to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan,
          name: trimmedName,
          email: trimmedEmail,
          company: trimmedCompany || undefined,
          ...(upgradeCredit > 0 && existingLicense.key
            ? {
                existingLicenseKey: existingLicense.key,
                existingTier: existingLicense.tier,
              }
            : {}),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.checkoutUrl) {
        setError(data.error || 'Unable to start checkout right now. Please try again.');
        setSubmitting(false);
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setError('Could not connect to the checkout server. Please check your internet connection.');
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-[14.5px] font-semibold">
            <BrandMark className="h-6 w-6" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <Link
            to="/#pricing"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to pricing
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-xl">
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[30px]">
            Complete your order
          </h1>
          <p className="mt-2 text-[14.5px] text-[#475569]">
            Enter your details below to continue to secure payment with Dodo Payments. Your
            one-time license key is emailed immediately after checkout.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Details Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-7"
          >
            {/* Plan Selector */}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#0F172A]">
                Selected license tier
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.values(PLANS) as PlanInfo[]).map((item) => {
                  const active = item.slug === selectedPlan;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => handleSelectPlan(item.slug)}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#94A3B8]'
                      }`}
                    >
                      <div className="text-[12.5px] font-semibold">{item.name.split(' ')[0]}</div>
                      <div
                        className={`font-mono text-[12px] ${
                          active ? 'text-[#99F6E4]' : 'text-[#475569]'
                        }`}
                      >
                        {item.price}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Full name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Email address <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
                <p className="mt-1.5 text-[12px] text-[#64748B]">
                  Your license key and invoice receipt will be delivered to this email.
                </p>
              </div>

              <div>
                <label
                  htmlFor="checkout-company"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Company / Organization{' '}
                  <span className="font-normal text-[#64748B]">
                    {isTeamPlan ? '(recommended for invoice)' : '(optional)'}
                  </span>
                </label>
                <input
                  id="checkout-company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Alder & Stone Accounting"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[13px] text-[#475569]">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#0F172A]"
                />
                <span>
                  I agree to the{' '}
                  <Link
                    to="/terms"
                    target="_blank"
                    className="font-medium text-[#0F172A] underline underline-offset-2"
                  >
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    className="font-medium text-[#0F172A] underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>{' '}
                  (includes a 14-day refund guarantee).
                </span>
              </label>

              {error && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#991B1B]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#1E293B] disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                {submitting
                  ? 'Redirecting to Dodo Payments…'
                  : `Continue to Payment · ${formattedNetPrice}`}
              </button>
            </div>
          </form>

          {/* Right: Order Summary */}
          <aside className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#0F172A]">{plan.name} License</h2>
                <p className="mt-0.5 text-[13px] text-[#64748B]">{plan.activations}</p>
              </div>
              <div className="text-right">
                {upgradeCredit > 0 ? (
                  <>
                    <div className="font-mono text-[13px] text-[#94A3B8] line-through">
                      {plan.price}
                    </div>
                    <div className="font-mono text-[24px] font-semibold text-[#0F766E]">
                      {formattedNetPrice}
                    </div>
                    <div className="text-[11.5px] text-[#0F766E]">after upgrade credit</div>
                  </>
                ) : (
                  <>
                    <div className="font-mono text-[24px] font-semibold text-[#0F172A]">
                      {plan.price}
                    </div>
                    <div className="text-[11.5px] text-[#64748B]">one-time</div>
                  </>
                )}
              </div>
            </div>

            {upgradeCredit > 0 && (
              <div className="mt-4 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-[12.5px] text-[#065F46]">
                <strong>-${upgradeCredit} upgrade credit</strong> applied automatically from your
                active <strong>{formatTierName(existingLicense.tier)}</strong> license. You only
                pay the difference today.
              </div>
            )}

            <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">{plan.summary}</p>

            <ul className="mt-5 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-[13.5px] text-[#334155]">
              {plan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[12.5px] text-[#475569]">
              <div className="flex items-center gap-2 font-medium text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
                <span>Secure checkout via Dodo Payments</span>
              </div>
              <p className="leading-relaxed">
                No recurring subscription. Applicable VAT/GST is calculated automatically on the
                next screen, and you are covered by our 14-day refund policy.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
