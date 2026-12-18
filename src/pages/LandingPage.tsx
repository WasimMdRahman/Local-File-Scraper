import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { InteractivePreview } from '../components/InteractivePreview';

const STEPS = [
  {
    num: '01',
    title: 'Drop a file or paste text',
    body: 'Load any CSV, Excel (.xlsx), or plain-text snippet directly in your browser. Sensitive columns and patterns—emails, phone numbers, IBANs, SSNs, card numbers—are flagged automatically. Add custom client or company names in one line.',
  },
  {
    num: '02',
    title: 'Review and scrub locally',
    body: 'Inspect every cell before anything leaves the screen. Toggle columns on or off, choose reversible tokens ([ORG_1]) or permanent redaction, then copy to your clipboard or download a clean spreadsheet.',
  },
  {
    num: '03',
    title: 'Restore the AI reply in one click',
    body: 'Run your analysis in ChatGPT, Claude, or Gemini using the scrubbed data. Paste the AI response back into Redakt—your local session key swaps the original names and account numbers back instantly.',
  },
];

const FAQS = [
  {
    q: 'Does this automatically make my files GDPR or HIPAA compliant?',
    a: 'No software tool alone grants legal compliance. Redakt is a deterministic local scrubbing utility that removes sensitive fields before you share data. You always review every flagged column and value before exporting.',
  },
  {
    q: 'How do I know my files are not being uploaded?',
    a: 'Open your browser DevTools (F12) → Network tab, or disconnect your Wi-Fi completely before dropping a file. Parsing, detection, tokenization, and restoration all execute locally in browser memory.',
  },
  {
    q: 'How does the one-time license work without a subscription?',
    a: 'After checkout you receive a license key by email. Paste it once inside the app to unlock Pro features permanently on your device, and install the app locally as an offline desktop PWA.',
  },
  {
    q: 'Why CSV, Excel, and text instead of PDFs?',
    a: 'Structured tables and text can be scrubbed with 100% deterministic accuracy and reversed cleanly after AI analysis without breaking layouts. PDF support is on the roadmap once v1 customers ask for it.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#141413]">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E7E5E4] bg-[#FAFAF9]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#141413] font-mono text-[11px] font-medium text-[#FAFAF9]"
              aria-hidden="true"
            >
              R/
            </span>
            <span>{SITE_CONFIG.name}</span>
          </a>

          <nav className="flex items-center gap-6 text-[13.5px] text-[#57534E]">
            <a href="#how-it-works" className="hidden transition-colors hover:text-[#141413] sm:inline">
              How it works
            </a>
            <a href="#privacy" className="hidden transition-colors hover:text-[#141413] sm:inline">
              Local proof
            </a>
            <a href="#pricing" className="transition-colors hover:text-[#141413]">
              Pricing
            </a>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-[13px] font-medium text-[#FAFAF9] transition-colors hover:bg-[#292524]"
            >
              Open App
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-6 pb-20 pt-16 sm:pt-24">
          <div className="max-w-2xl">
            <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#141413] sm:text-[46px]">
              Scrub client data locally before pasting into AI.
            </h1>
            <p className="mt-5 text-[16.5px] leading-[1.6] text-[#57534E]">
              Strip names, emails, phone numbers, and account IDs inside your browser—with zero
              uploads. Replace them with reversible tokens, analyze in ChatGPT or Claude, and
              restore the real values in one click.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-md bg-[#141413] px-5 py-2.5 text-[14px] font-medium text-[#FAFAF9] transition-colors hover:bg-[#292524]"
              >
                Try free in browser
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center rounded-md border border-[#D6D3D1] bg-white px-4 py-2.5 text-[14px] font-medium text-[#141413] transition-colors hover:border-[#A8A29E]"
              >
                One-time license from {SITE_CONFIG.pricing.solo.price}
              </a>
            </div>

            <p className="mt-4 font-mono text-[12px] text-[#78716C]">
              No account required · Installable offline PWA · Pay once, no subscription
            </p>
          </div>

          <InteractivePreview />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-[#E7E5E4] bg-white py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] uppercase tracking-wider text-[#78716C]">
                Workflow
              </p>
              <h2 className="mt-2.5 text-[26px] font-semibold tracking-[-0.025em] text-[#141413] sm:text-[30px]">
                Three steps. Nothing leaves your machine.
              </h2>
            </div>

            <div className="mt-12 grid gap-10 border-t border-[#E7E5E4] pt-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step) => (
                <div key={step.num}>
                  <span className="font-mono text-[12px] font-medium text-[#78716C]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.01em] text-[#141413]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#57534E]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Local-first proof */}
        <section id="privacy" className="border-t border-[#E7E5E4] py-20">
          <div className="mx-auto grid max-w-5xl gap-12 px-6 md:grid-cols-12 md:items-start">
            <div className="md:col-span-6">
              <p className="font-mono text-[12px] uppercase tracking-wider text-[#78716C]">
                Architecture
              </p>
              <h2 className="mt-2.5 text-[26px] font-semibold tracking-[-0.025em] text-[#141413] sm:text-[30px]">
                Don&apos;t trust a privacy policy. Verify it in 10 seconds.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#57534E]">
                Most online redactors upload your spreadsheet to their server, run a script, and
                promise to delete it later. {SITE_CONFIG.name} has no file-processing backend at
                all—it runs entirely in your browser tab and installs as an offline local app.
              </p>
              <p className="mt-3 text-[15px] leading-[1.65] text-[#57534E]">
                Built for accountants, consultants, analysts, HR teams, and engineers who use AI
                daily without risking client confidentiality.
              </p>
            </div>

            <div className="rounded-lg border border-[#E7E5E4] bg-white p-6 md:col-span-6">
              <div className="border-b border-[#E7E5E4] pb-3 font-mono text-[12px] font-medium text-[#141413]">
                How to verify zero-upload execution
              </div>
              <ol className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-[#44403C]">
                <li className="flex gap-3">
                  <span className="font-mono text-[12px] text-[#78716C]">1.</span>
                  <span>
                    Open <span className="font-mono text-[13px] text-[#141413]">/app</span> in
                    Chrome, Edge, or Brave.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[12px] text-[#78716C]">2.</span>
                  <span>
                    Open DevTools (<span className="font-mono text-[12.5px]">F12</span>) →{' '}
                    <strong className="font-medium text-[#141413]">Network</strong> tab, or switch
                    off your Wi-Fi completely.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-[12px] text-[#78716C]">3.</span>
                  <span>
                    Drop a CSV or Excel workbook and scrub it. Confirm{' '}
                    <span className="font-mono text-[12.5px] text-[#141413]">0 requests</span> are
                    sent.
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-[#E7E5E4] bg-white py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[12px] uppercase tracking-wider text-[#78716C]">
                Pricing
              </p>
              <h2 className="mt-2.5 text-[26px] font-semibold tracking-[-0.025em] text-[#141413] sm:text-[30px]">
                Pay once. Use offline forever.
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {/* Free */}
              <div className="flex flex-col justify-between rounded-lg border border-[#E7E5E4] bg-[#FAFAF9] p-6">
                <div>
                  <div className="text-[14px] font-semibold text-[#141413]">Free</div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] font-medium tracking-tight text-[#141413]">
                      $0
                    </span>
                    <span className="text-[13px] text-[#78716C]">no signup</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#57534E]">
                    Verify the workflow locally on sample files before paying a cent.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E7E5E4] pt-5 text-[13.5px] text-[#44403C]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#57534E]" />
                      <span>Up to 25 rows (CSV / Excel)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#57534E]" />
                      <span>Up to 2,000 characters (Text)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#57534E]" />
                      <span>Standard email, phone, card &amp; ID detection</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#57534E]" />
                      <span>100% local browser execution</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/app"
                  className="mt-8 inline-flex w-full items-center justify-center rounded-md border border-[#D6D3D1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#141413] transition-colors hover:border-[#A8A29E]"
                >
                  Try free in browser
                </Link>
              </div>

              {/* Solo */}
              <div className="flex flex-col justify-between rounded-lg border-2 border-[#141413] bg-white p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#141413]">Solo</span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                      Launch price
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-mono text-[32px] font-medium tracking-tight text-[#141413]">
                      {SITE_CONFIG.pricing.solo.price}
                    </span>
                    <span className="font-mono text-[14px] text-[#A8A29E] line-through">
                      {SITE_CONFIG.pricing.solo.regularPrice}
                    </span>
                    <span className="text-[13px] text-[#78716C]">one-time</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#57534E]">
                    For consultants, analysts, freelancers, and engineers working with client data.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E7E5E4] pt-5 text-[13.5px] text-[#141413]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>1 user · unlimited rows &amp; file sizes</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>1-click Restore AI response (Unmask)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Excel (.xlsx), CSV &amp; plain-text export</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Custom word &amp; client-name rules</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Installable offline desktop PWA</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/app?upgrade=solo"
                  className="mt-8 inline-flex w-full items-center justify-center rounded-md bg-[#141413] px-4 py-2 text-[13.5px] font-medium text-[#FAFAF9] transition-colors hover:bg-[#292524]"
                >
                  Get Solo License
                </Link>
              </div>

              {/* Team */}
              <div className="flex flex-col justify-between rounded-lg border border-[#E7E5E4] bg-white p-6">
                <div>
                  <div className="text-[14px] font-semibold text-[#141413]">Team</div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] font-medium tracking-tight text-[#141413]">
                      {SITE_CONFIG.pricing.team.price}
                    </span>
                    <span className="text-[13px] text-[#78716C]">one-time</span>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#57534E]">
                    For accounting firms, agencies, recruiters, and boutique consultancies.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E7E5E4] pt-5 text-[13.5px] text-[#44403C]">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Up to 10 team seats</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Everything in Solo</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Export &amp; share rule presets across staff</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Downloadable redaction summary log</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#141413]" />
                      <span>Company invoice &amp; VAT/GST receipt</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/app?upgrade=team"
                  className="mt-8 inline-flex w-full items-center justify-center rounded-md border border-[#141413] bg-white px-4 py-2 text-[13.5px] font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#FAFAF9]"
                >
                  Get Team License
                </Link>
              </div>
            </div>

            {/* Company / Self-hosted strip */}
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-lg border border-[#E7E5E4] bg-[#FAFAF9] px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <div className="text-[14.5px] font-semibold text-[#141413]">
                  Company &amp; Self-Hosted —{' '}
                  <span className="font-mono font-medium">{SITE_CONFIG.pricing.company.price}</span>{' '}
                  <span className="text-[13px] font-normal text-[#78716C]">one-time</span>
                </div>
                <p className="mt-1 text-[13.5px] text-[#57534E]">
                  Unlimited company seats plus a standalone offline static bundle you can host on
                  your internal intranet.
                </p>
              </div>
              <Link
                to="/app?upgrade=company"
                className="inline-flex shrink-0 items-center justify-center rounded-md border border-[#D6D3D1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#141413] transition-colors hover:border-[#A8A29E]"
              >
                Get Company License
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-[#E7E5E4] py-20">
          <div className="mx-auto max-w-5xl px-6">
            <p className="font-mono text-[12px] uppercase tracking-wider text-[#78716C]">FAQ</p>
            <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.02em] text-[#141413]">
              Straight answers
            </h2>

            <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {FAQS.map((item) => (
                <div key={item.q}>
                  <h3 className="text-[15px] font-semibold text-[#141413]">{item.q}</h3>
                  <p className="mt-2 text-[14px] leading-[1.65] text-[#57534E]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7E5E4] bg-white py-10">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 px-6 text-[13px] text-[#78716C] sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-[#141413]">{SITE_CONFIG.name}</span>
            <span>·</span>
            <span>100% client-side data scrubber.</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/app" className="transition-colors hover:text-[#141413]">
              Open App
            </Link>
            <a href="#pricing" className="transition-colors hover:text-[#141413]">
              Pricing
            </a>
            <Link to="/terms" className="transition-colors hover:text-[#141413]">
              Terms
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-[#141413]">
              Privacy
            </Link>
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="transition-colors hover:text-[#141413]">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
