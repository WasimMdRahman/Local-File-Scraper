import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Lock, ServerOff, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';

const NETWORK_TABLE = [
  {
    endpoint: 'redakt.pro (static assets)',
    purpose: 'Loads the HTML, JS, and CSS bundle into browser cache / offline PWA.',
    clientDataSent: 'None (0 bytes)',
  },
  {
    endpoint: 'POST /api/verify-license',
    purpose: 'One-time online check when activating a paid license key.',
    clientDataSent: 'License key string only (0 file bytes)',
  },
  {
    endpoint: 'fonts.googleapis.com (public web)',
    purpose: 'Loads web typography on first visit (omitted in Enterprise air-gapped bundle).',
    clientDataSent: 'None (0 bytes)',
  },
  {
    endpoint: 'File parsing, detection & scrubbing',
    purpose: 'Executed 100% locally in browser memory (works with Wi-Fi turned off).',
    clientDataSent: 'No network request made',
  },
];

export function SecurityPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="flex h-16 w-full items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <BrandMark className="h-6 w-6" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <div className="flex items-center gap-5 text-[13.5px] font-medium text-[#475569]">
            <Link to="/#pricing" className="hover:text-[#0F172A]">
              Pricing
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[#0F172A] hover:text-[#0F766E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDFA] px-3 py-1 text-[12px] font-semibold text-[#0F766E]">
          <ShieldCheck className="h-3.5 w-3.5" />
          IT &amp; Security Review
        </div>

        <h1 className="mt-4 text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[34px]">
          Security &amp; Procurement Overview
        </h1>
        <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-[#475569]">
          A concise technical reference for IT managers, security reviewers, and firm partners
          evaluating {SITE_CONFIG.name} for team or enterprise deployment.
        </p>

        {/* 3 Core Guarantees */}
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <ServerOff className="h-5 w-5 text-[#0F766E]" />
            <h2 className="mt-3 text-[15px] font-semibold text-[#0F172A]">
              No file-processing backend
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
              Redakt has no server endpoint that accepts CSV, Excel, or text files. All parsing and
              scrubbing run locally inside the user&apos;s browser tab.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <Lock className="h-5 w-5 text-[#0F766E]" />
            <h2 className="mt-3 text-[15px] font-semibold text-[#0F172A]">
              Zero telemetry or tracking
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
              No analytics scripts, no session replay, no ad pixels, and no user accounts. Custom
              rules stay strictly in local browser storage.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
            <h2 className="mt-3 text-[15px] font-semibold text-[#0F172A]">
              Air-gapped intranet ready
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
              Enterprise licenses include a standalone static bundle (`dist/`) you can host on your
              internal intranet with zero external network calls.
            </p>
          </div>
        </div>

        {/* Network Activity Table */}
        <section className="mt-12">
          <h2 className="text-[19px] font-bold text-[#0F172A]">Complete network activity map</h2>
          <p className="mt-1.5 text-[14px] text-[#475569]">
            IT teams can verify every line below using Chrome DevTools (Network tab) or by turning
            off Wi-Fi completely before loading a spreadsheet.
          </p>

          <div className="mt-5 overflow-x-auto rounded-xl border border-[#E2E8F0]">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#475569]">
                  <th className="px-4 py-3">Endpoint / Resource</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Client File Data Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {NETWORK_TABLE.map((row) => (
                  <tr key={row.endpoint}>
                    <td className="px-4 py-3 font-mono text-[12.5px] text-[#0F172A]">
                      {row.endpoint}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{row.purpose}</td>
                    <td className="px-4 py-3 font-medium text-[#0F766E]">{row.clientDataSent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Compliance & Procurement Q&A */}
        <section className="mt-12 grid gap-8 border-t border-[#E2E8F0] pt-10 md:grid-cols-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Do we need a Data Processing Agreement (DPA)?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
              In most organizations, no DPA is required because {SITE_CONFIG.name} never receives,
              transmits, or stores any customer or employee personal data on remote servers. Your
              data stays strictly inside your employees&apos; own browsers.
            </p>
          </div>

          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              How are session token maps cleared?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
              The lookup table linking tokens like <code className="font-mono">[ORG_1]</code> to
              real names lives strictly in temporary JavaScript tab memory. Refreshing or closing
              the tab wipes it immediately unless the user explicitly exports a local keyfile.
            </p>
          </div>

          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              How does Enterprise self-hosting work?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
              Enterprise buyers receive a compiled static bundle with licensing unlocked built-in
              and external fonts removed. Your IT team drops the folder onto any internal static
              server (Nginx, Apache, IIS, S3, or intranet) with zero database or Node.js runtime.
            </p>
          </div>

          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Vendor questionnaires, quotes &amp; invoices
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
              Checkout, VAT/GST, and tax invoices are issued automatically by Dodo Payments
              (Merchant of Record). Need a formal PDF quote, purchase order, or vendor security
              form signed? Email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="mt-12 flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center">
          <div>
            <div className="text-[15px] font-semibold text-[#0F172A]">
              Ready to test with Wi-Fi turned off?
            </div>
            <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#475569]">
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                No account signup
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                14-day refund guarantee
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                One-time licensing
              </li>
            </ul>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/app"
              className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#0F172A] hover:border-[#0F172A]"
            >
              Open App
            </Link>
            <Link
              to="/checkout?plan=enterprise"
              className="inline-flex items-center justify-center rounded-lg bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1E293B]"
            >
              Get Enterprise
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
