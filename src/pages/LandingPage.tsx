import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Check, FileSpreadsheet, Scale, ShieldCheck, Users, WifiOff } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { InteractivePreview } from '../components/InteractivePreview';
import { BrandMark } from '../components/BrandMark';

type PaidTierKey = keyof typeof SITE_CONFIG.checkoutUrls;

function CheckoutButton({
  tier,
  label,
  primary = false,
  compact = false,
}: {
  tier: PaidTierKey;
  label: string;
  primary?: boolean;
  compact?: boolean;
}) {
  const planSlug = tier === 'smallTeam' ? 'small_team' : tier;
  const className = primary
    ? 'inline-flex w-full items-center justify-center rounded-lg bg-[#0F172A] px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B]'
    : compact
      ? 'inline-flex shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A]'
      : 'inline-flex w-full items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#F8FAFC]';

  return (
    <Link to={`/checkout?plan=${planSlug}`} className={className}>
      {label}
    </Link>
  );
}

const STEPS = [
  {
    step: 'Step 1',
    title: 'Drop a spreadsheet or paste text',
    body: 'Open any CSV, Excel (.xlsx), or plain-text snippet in your browser. Sensitive columns like emails, phone numbers, IBANs, SSNs, and card numbers are flagged right away, and you can add custom client names in one line.',
  },
  {
    step: 'Step 2',
    title: 'Review and scrub locally',
    body: 'Check every flagged column before anything leaves your screen. Toggle columns on or off, pick reversible tokens like [ORG_1] or permanent redaction, then copy to your clipboard or download a clean file.',
  },
  {
    step: 'Step 3',
    title: 'Restore the AI reply in one click',
    body: 'Run your analysis in ChatGPT, Claude, or Gemini using the scrubbed data. Paste the reply back into Redakt and your local session map puts the real names and account numbers back instantly.',
  },
];

const USE_CASES = [
  {
    icon: FileSpreadsheet,
    team: 'Accounting & Tax Firms',
    body: 'Scrub client ledgers, bank IBANs, and tax IDs before running variance checks or reconciliations in ChatGPT or Claude.',
  },
  {
    icon: Scale,
    team: 'Law & Consulting Practices',
    body: 'Mask client names, deal codenames, and counterparty emails before drafting summaries or reviewing structured tables.',
  },
  {
    icon: Users,
    team: 'Recruiting & HR Teams',
    body: 'Hide candidate names, phone numbers, and salaries before comparing applicant sheets or writing interview briefs.',
  },
  {
    icon: Briefcase,
    team: 'Operations & Finance',
    body: 'Clean vendor exports, invoice trackers, and customer support logs locally without sending files to a third-party cloud.',
  },
];

const TECHNICAL_SPECS = [
  { label: 'Where scrubbing runs', value: 'Inside your browser tab (JavaScript)' },
  { label: 'File bytes uploaded', value: '0 bytes (no file-processing backend)' },
  { label: 'Token lookup storage', value: 'Tab memory only (clears on close/refresh)' },
  { label: 'Offline usage', value: 'Installable desktop PWA (works with Wi-Fi off)' },
  { label: 'Supported formats', value: 'CSV, Excel (.xlsx / .xls), plain text' },
  { label: 'License check', value: 'One-time online key check on activation' },
];

const FAQS = [
  {
    q: 'Does Redakt make my files GDPR or HIPAA compliant on its own?',
    a: 'No tool can grant legal compliance by itself. Redakt is a local scrubbing utility that removes sensitive fields before you share data with AI tools. You should still review flagged columns before exporting.',
  },
  {
    q: 'When does Redakt connect to the internet?',
    a: 'Only once when you activate a paid license key (just the key string is checked, never your files). After activation, you can install Redakt as a desktop PWA and run it completely offline.',
  },
  {
    q: 'How does the one-time license work?',
    a: 'After checkout, you receive a license key by email. Paste it once inside the app to unlock unlimited rows, Excel export, custom word rules, and 1-click AI restoration permanently on your device.',
  },
  {
    q: 'Can it handle large spreadsheets with 10,000+ rows?',
    a: 'Yes. Redakt processes tens of thousands of rows locally in your browser, previews the first 200 rows to keep scrolling fast, and includes the full scrubbed dataset when you copy or download.',
  },
  {
    q: 'Can I upgrade my license later if my team grows?',
    a: `Yes. Email your existing license key to ${SITE_CONFIG.contactEmail} and we will send a one-time discount code for the full amount you already paid, so you only pay the difference.`,
  },
  {
    q: 'Do you offer refunds if it does not fit my workflow?',
    a: `Yes. Every paid license includes a 14-day refund window. Email ${SITE_CONFIG.contactEmail} with your receipt within 14 days for a full refund, and we will deactivate the key.`,
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      {/* Navigation (Full Width) */}
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
          <a href="#" className="flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-tight">
            <BrandMark className="h-6 w-6" />
            <span>{SITE_CONFIG.name}</span>
          </a>

          <nav className="flex items-center gap-3.5 text-[13.5px] font-medium text-[#475569] sm:gap-6">
            <a href="#how-it-works" className="hidden transition-colors hover:text-[#0F172A] md:inline">
              How it works
            </a>
            <Link to="/security" className="hidden transition-colors hover:text-[#0F172A] sm:inline">
              Security &amp; IT
            </Link>
            <a href="#pricing" className="transition-colors hover:text-[#0F172A]">
              Pricing
            </a>
            <Link
              to="/app"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1E293B] sm:px-3.5"
            >
              Open App
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-6 pb-20 pt-14 sm:pt-20">
          <div className="max-w-2xl">
            <h1 className="text-[34px] font-bold leading-[1.14] tracking-[-0.03em] text-[#0F172A] sm:text-[46px]">
              Scrub client data locally before pasting into AI.
            </h1>
            <p className="mt-5 text-[16.5px] leading-[1.65] text-[#475569]">
              Strip names, emails, phone numbers, and account IDs directly in your browser with
              zero uploads. Swap them for reversible tokens, analyze in ChatGPT or Claude, and
              restore the real values in one click.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1E293B]"
              >
                Try free in browser
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-[14px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A]"
              >
                One-time license from {SITE_CONFIG.pricing.solo.price}
              </a>
            </div>

            <p className="mt-4 text-[13px] text-[#64748B]">
              No account needed · Works offline as a desktop PWA · Pay once, no subscription
            </p>
          </div>

          <InteractivePreview />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-xl">
              <h2 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[30px]">
                How Redakt works
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
                Clean a spreadsheet in seconds, run your prompt in any AI chat, and swap the real
                details back in before sending your work to a client.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-6"
                >
                  <span className="inline-block rounded-md bg-[#F0FDFA] px-2.5 py-1 text-[12px] font-semibold text-[#0F766E]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-[16px] font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-2 text-[14px] leading-[1.65] text-[#475569]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Built for teams handling sensitive client data */}
        <section className="border-t border-[#E2E8F0] bg-white py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-2xl">
              <h2 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[30px]">
                Built for teams handling confidential client files
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
                When one leaked spreadsheet can break an NDA or client trust, Redakt gives your
                staff a fast local safety step before pasting into AI tools.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {USE_CASES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.team}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                  >
                    <Icon className="h-5 w-5 text-[#0F766E]" />
                    <h3 className="mt-3.5 text-[15px] font-semibold text-[#0F172A]">{item.team}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569]">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Local-first proof (Asymmetric 2-column split) */}
        <section id="privacy" className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-6">
                <h2 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[30px]">
                  Verify the zero-upload guarantee yourself
                </h2>
                <p className="mt-3.5 text-[15px] leading-[1.65] text-[#475569]">
                  Most online redactors upload your file to a remote server and promise to delete it
                  later. Redakt has no file-upload backend at all, so you can verify it in ten
                  seconds:
                </p>

                <ol className="mt-6 space-y-3.5 text-[14.5px] text-[#334155]">
                  <li className="flex items-start gap-3">
                    <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <span>
                      Open <strong className="font-semibold text-[#0F172A]">/app</strong> and turn
                      off your Wi-Fi (or open DevTools → Network tab).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <span>
                      Load a sample CSV or paste sensitive text, scrub it, and export the result.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <span>
                      Confirm that <strong className="font-semibold text-[#0F172A]">0 bytes</strong>{' '}
                      leave your browser. Closing the tab wipes the token map automatically.
                    </span>
                  </li>
                </ol>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                  <div className="border-b border-[#E2E8F0] px-5 py-3 text-[12.5px] font-semibold text-[#0F172A]">
                    Technical summary
                  </div>
                  <dl className="divide-y divide-[#E2E8F0] text-[13.5px]">
                    {TECHNICAL_SPECS.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex flex-col justify-between gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <dt className="text-[#64748B]">{spec.label}</dt>
                        <dd className="font-medium text-[#0F172A] sm:text-right">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-xl">
              <h2 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[30px]">
                Simple one-time licensing
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
                Pay once based on how many people need Redakt. Every paid tier includes unlimited
                rows, offline desktop install, and a 14-day refund window.
              </p>
            </div>

            {/* Free preview bar */}
            <div className="mt-9 flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-[14px] font-semibold text-[#0F172A]">
                  Free Preview · <span className="font-mono">$0</span>{' '}
                  <span className="text-[12.5px] font-normal text-[#64748B]">no signup</span>
                </div>
                <p className="mt-1 text-[13.5px] text-[#475569]">
                  Try it on 3 built-in sample CSVs (first 25 rows) or paste up to 2,000 characters
                  of text before buying.
                </p>
              </div>
              <Link
                to="/app"
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A]"
              >
                Try free in browser
              </Link>
            </div>

            {/* Primary 3 paid tiers: Solo ($25), Small Team ($100), Team ($250) */}
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {/* Solo */}
              <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6">
                <div>
                  <div className="text-[15px] font-semibold text-[#0F172A]">Solo</div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] font-semibold tracking-tight text-[#0F172A]">
                      {SITE_CONFIG.pricing.solo.price}
                    </span>
                    <span className="text-[13px] text-[#64748B]">one-time</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
                    For consultants, analysts, freelancers, and engineers working with client files.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-[13.5px] text-[#334155]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>1 activation · unlimited rows &amp; file sizes</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>1-click Restore AI response (Unmask)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Excel (.xlsx), CSV &amp; plain-text export</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Custom word &amp; client-name rules</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Installable offline desktop PWA</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8">
                  <CheckoutButton tier="solo" label="Get Solo License" />
                </div>
              </div>

              {/* Small Team */}
              <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6">
                <div>
                  <div className="text-[15px] font-semibold text-[#0F172A]">Small Team</div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] font-semibold tracking-tight text-[#0F172A]">
                      {SITE_CONFIG.pricing.smallTeam.price}
                    </span>
                    <span className="text-[13px] text-[#64748B]">one-time</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
                    For boutique practices, small agencies, and founding teams of up to 5.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-[13.5px] text-[#334155]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Up to 5 activations ($20/seat)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Everything in Solo</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Export &amp; share rule presets across staff</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Downloadable redaction summary log</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Company invoice &amp; VAT/GST receipt</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8">
                  <CheckoutButton tier="smallTeam" label="Get Small Team License" />
                </div>
              </div>

              {/* Team */}
              <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-[#0F172A]">Team</span>
                    <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0F766E]">
                      Best value
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] font-semibold tracking-tight text-[#0F172A]">
                      {SITE_CONFIG.pricing.team.price}
                    </span>
                    <span className="text-[13px] text-[#64748B]">one-time</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
                    For accounting firms, recruiting agencies, and growing operations teams.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5 text-[13.5px] text-[#0F172A]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Up to 15 activations (save $125 vs. Solo)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Everything in Small Team</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Single license key for team-wide rollout</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                      <span>Direct setup help via email</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8">
                  <CheckoutButton tier="team" label="Get Team License" primary />
                </div>
              </div>
            </div>

            {/* Larger organizations: Business ($600) & Enterprise ($1,500) */}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <div className="text-[14.5px] font-semibold text-[#0F172A]">
                    Business ·{' '}
                    <span className="font-mono">{SITE_CONFIG.pricing.business.price}</span>{' '}
                    <span className="text-[12.5px] font-normal text-[#64748B]">one-time</span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#475569]">
                    Up to 50 activations ($12/seat) with all Team features included.
                  </p>
                </div>
                <CheckoutButton tier="business" label="Get Business" compact />
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <div className="text-[14.5px] font-semibold text-[#0F172A]">
                    Enterprise &amp; Self-Hosted ·{' '}
                    <span className="font-mono">{SITE_CONFIG.pricing.enterprise.price}</span>{' '}
                    <span className="text-[12.5px] font-normal text-[#64748B]">one-time</span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#475569]">
                    Unlimited seats plus a standalone offline static bundle for your intranet.
                  </p>
                </div>
                <CheckoutButton tier="enterprise" label="Get Enterprise" compact />
              </div>
            </div>

            {/* Corporate procurement / quote / IT review strip */}
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-4 text-[13.5px] text-[#475569] sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 sm:items-center">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] sm:mt-0" />
                <span>
                  Need a formal PDF quote, purchase order, or IT security review for Business or
                  Enterprise?
                </span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-4 font-medium">
                <Link
                  to="/security"
                  className="text-[#0F766E] underline underline-offset-4 hover:text-[#115E59]"
                >
                  IT &amp; Security Review
                </Link>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent('Redakt Business / Enterprise Quote Request')}`}
                  className="text-[#0F172A] underline underline-offset-4 hover:text-[#0F766E]"
                >
                  Request a quote
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-[#E2E8F0] bg-white py-20">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F172A]">
              Frequently asked questions
            </h2>

            <div className="mt-8 grid gap-x-10 gap-y-8 border-t border-[#E2E8F0] pt-8 md:grid-cols-2">
              {FAQS.map((item) => (
                <div key={item.q}>
                  <h3 className="text-[15px] font-semibold text-[#0F172A]">{item.q}</h3>
                  <p className="mt-2 text-[14px] leading-[1.65] text-[#475569]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer (Full Width) */}
      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-12">
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5 text-[15px] font-semibold text-[#0F172A]">
                <BrandMark className="h-6 w-6" />
                <span>{SITE_CONFIG.name}</span>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#64748B]">
                Local browser-side PII scrubber for CSV, Excel, and plain text. Your files never
                leave your machine.
              </p>
            </div>

            <div className="text-[13.5px]">
              <div className="font-semibold text-[#0F172A]">Product</div>
              <ul className="mt-3 space-y-2 text-[#475569]">
                <li>
                  <Link to="/app" className="hover:text-[#0F172A]">
                    Open Scrubber App
                  </Link>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#0F172A]">
                    How it works
                  </a>
                </li>
                <li>
                  <Link to="/security" className="hover:text-[#0F172A]">
                    IT &amp; Security Review
                  </Link>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[#0F172A]">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>

            <div className="text-[13.5px]">
              <div className="font-semibold text-[#0F172A]">Support &amp; Legal</div>
              <ul className="mt-3 space-y-2 text-[#475569]">
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="hover:text-[#0F172A]"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#0F172A]">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#0F172A]">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#E2E8F0] pt-6 text-[12.5px] text-[#64748B] sm:flex-row">
            <span>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</span>
            <span>Questions, quotes, or upgrades? Email {SITE_CONFIG.contactEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
