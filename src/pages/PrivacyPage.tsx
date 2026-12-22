import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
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

      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-[30px] font-bold tracking-[-0.025em]">Privacy Policy</h1>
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
              2. Local browser storage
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
              3. Payments &amp; license verification
            </h2>
            <p className="mt-2">
              When you purchase a paid license, billing details (email address, payment method, and
              invoice details) are handled directly by our payment processor. We never see or store
              your card details. When you activate a license key, only the key string is checked;
              no file contents are ever sent.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              4. Offline verification
            </h2>
            <p className="mt-2">
              You can verify our zero-upload design at any time by opening your browser&apos;s
              Network tab or disconnecting from the internet before loading and scrubbing a file.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">5. Contact</h2>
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
