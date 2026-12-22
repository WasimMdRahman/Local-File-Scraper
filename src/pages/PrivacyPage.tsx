import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-[14px] font-semibold">
            <BrandMark className="h-6 w-6" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-14">
        <h1 className="text-[26px] font-bold tracking-[-0.025em] sm:text-[30px]">Privacy Policy</h1>
        <p className="mt-2 text-[13px] text-[#64748B]">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-[14.5px] leading-[1.7] text-[#334155]">
          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              1. Your files never leave your device
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} processes all CSV, Excel, and plain-text files strictly inside your
              local browser memory. We have no file-upload backend, and we never transmit, log, or
              store the contents of your files or pasted text on any server.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              2. No tracking cookies or third-party analytics
            </h2>
            <p className="mt-2">
              We do not use advertising pixels, behavioral analytics scripts, session-replay tools,
              or cross-site tracking cookies.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              3. Local browser storage
            </h2>
            <p className="mt-2">
              Your custom word rules, custom auto-detect patterns, and activated license key are
              stored locally in your browser&apos;s{' '}
              <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[12.5px]">localStorage</code>{' '}
              so they stay available offline. Token maps (linking tokens like{' '}
              <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[12.5px]">[PERSON_1]</code>{' '}
              to original values) live only in temporary tab memory and are cleared automatically
              when you refresh or close the tab unless you manually download a local keyfile.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              4. Payments, hosting &amp; third-party sub-processors
            </h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <strong className="font-semibold text-[#0F172A]">
                  Dodo Payments (Merchant of Record):
                </strong>{' '}
                Handles checkout, payment card processing, tax/VAT/GST invoicing, fraud prevention,
                and license key delivery under its own privacy policy. We never see or store your
                full payment card details. When you activate a key inside {SITE_CONFIG.name}, only
                the license key string is verified; no file data is ever sent.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Cloudflare (Hosting &amp; Edge):</strong>{' '}
                Serves the static web application and license-verification endpoint. Cloudflare may
                process standard HTTP connection metadata (such as IP address) strictly for DDoS
                protection and security.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Google Fonts:</strong> Typography
                stylesheets are loaded on initial visit and cached locally by your browser/PWA.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              5. Support emails &amp; data retention
            </h2>
            <p className="mt-2">
              If you email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>{' '}
              for support, upgrades, or refunds, we keep your email correspondence only as long as
              needed to resolve your request and maintain basic billing/support records.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              6. Your privacy rights (GDPR, UK GDPR &amp; CCPA)
            </h2>
            <p className="mt-2">
              Because we do not collect accounts or store your files, we hold no file data about
              you. If you have emailed us or purchased a license and wish to access, correct, or
              delete your support emails or license records, contact{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>{' '}
              and we will respond within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              7. Children&apos;s privacy &amp; policy updates
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} is intended for business and professional use and is not directed
              at children under 16. We may update this policy if our infrastructure changes, and
              will update the &ldquo;Last updated&rdquo; date above when we do.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">8. Contact</h2>
            <p className="mt-2">
              For privacy questions, email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
