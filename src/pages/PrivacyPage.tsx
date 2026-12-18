import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#141413]">
      <header className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-[14px] font-semibold">
            <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#141413] font-mono text-[11px] font-medium text-[#FAFAF9]">
              R/
            </span>
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#57534E] hover:text-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14">
        <p className="font-mono text-[12px] uppercase tracking-wider text-[#78716C]">Legal</p>
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.025em]">Privacy Policy</h1>
        <p className="mt-2 font-mono text-[12px] text-[#78716C]">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-[14.5px] leading-[1.7] text-[#44403C]">
          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              1. Your files never leave your device
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} processes all CSV, Excel, and plain-text files strictly inside your
              local browser memory. We have no file-upload backend, and we never transmit, log, or
              store the contents of your files or pasted text on any server.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              2. Local browser storage
            </h2>
            <p className="mt-2">
              Your custom word rules, custom auto-detect patterns, and activated license key are
              stored locally in your browser&apos;s{' '}
              <code className="rounded bg-[#F4F4F2] px-1.5 py-0.5 text-[12.5px]">localStorage</code>{' '}
              so they persist offline. Session token maps (the mapping between tokens like{' '}
              <code className="rounded bg-[#F4F4F2] px-1.5 py-0.5 text-[12.5px]">[PERSON_1]</code>{' '}
              and original values) live only in temporary page memory and are cleared automatically
              when you refresh or close the tab unless you manually download a local keyfile.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              3. Payments &amp; license verification
            </h2>
            <p className="mt-2">
              If you purchase a paid license, billing details (such as your email address, payment
              method, and tax/invoice details) are handled directly by our third-party payment
              processor. We do not store your credit card information. When you activate a license
              key, only the license key itself is verified; no file contents are ever sent.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              4. Offline verification
            </h2>
            <p className="mt-2">
              You can independently verify our zero-upload architecture at any time by opening your
              browser&apos;s Network tab or disconnecting from the internet completely before
              loading and scrubbing a file.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">5. Contact</h2>
            <p className="mt-2">
              For privacy questions, email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="text-[#141413] underline underline-offset-4"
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
