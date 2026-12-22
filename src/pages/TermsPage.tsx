import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';

export function TermsPage() {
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
        <h1 className="text-[26px] font-bold tracking-[-0.025em] sm:text-[30px]">
          Terms of Service &amp; Limitations
        </h1>
        <p className="mt-2 text-[13px] text-[#64748B]">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-[14.5px] leading-[1.7] text-[#334155]">
          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              1. Acceptance &amp; what {SITE_CONFIG.name} does
            </h2>
            <p className="mt-2">
              By using {SITE_CONFIG.name} or purchasing a license, you agree to these Terms.{' '}
              {SITE_CONFIG.name} is a local browser utility that detects and replaces sensitive
              fields in CSV, Excel, and plain-text files using column rules, pattern matching, and
              custom rules you define.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">2. Known limitations</h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <strong className="font-semibold text-[#0F172A]">
                  Not a legal compliance guarantee:
                </strong>{' '}
                Using {SITE_CONFIG.name} does not by itself make a file or workflow compliant with
                GDPR, HIPAA, CCPA, SOC 2, or other regulations.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">
                  Unstructured free-text columns:
                </strong>{' '}
                Structured values (emails, phone numbers, IBANs, card numbers, SSNs, IPs, and
                custom patterns) are detected inline. Names, company names, or street addresses
                buried inside free-text notes are not caught automatically unless you mask the
                column or add those terms under Custom words.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Generic column headers:</strong>{' '}
                Columns with vague headers (such as &ldquo;Col 1&rdquo; or &ldquo;Field A&rdquo;)
                may not be auto-flagged and should be toggled manually.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Supported formats:</strong>{' '}
                {SITE_CONFIG.name} currently supports CSV, Excel spreadsheets, and plain text only
                (no PDF or image OCR).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              3. Your responsibility to review output
            </h2>
            <p className="mt-2">
              You are solely responsible for reviewing the scrubbed output before copying,
              exporting, or uploading it to any third-party AI tool or external recipient. Always
              inspect both flagged and unflagged columns before sharing sensitive data.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              4. One-time license, seats &amp; upgrades
            </h2>
            <p className="mt-2">
              Paid licenses (Solo, Small Team, Team, Business, Enterprise) grant a non-exclusive,
              non-transferable license to use {SITE_CONFIG.name} within the activation count of
              your chosen tier. Enterprise self-hosted bundles may be deployed only on your own
              organization&apos;s internal intranet and may not be resold or offered as a public
              service.
            </p>
            <p className="mt-2">
              To upgrade to a higher tier later, email your existing license key to{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>{' '}
              to receive a one-time discount code for the full amount you already paid.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              5. Payments, taxes &amp; Merchant of Record
            </h2>
            <p className="mt-2">
              Order checkout, payment processing, invoicing, and applicable sales tax, VAT, or GST
              are handled by our Merchant of Record, Dodo Payments. Your purchase is also subject
              to the payment processor&apos;s checkout terms.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              6. Refund policy (14-day window)
            </h2>
            <p className="mt-2">
              You can test {SITE_CONFIG.name} on the free tier before purchasing. If you buy a paid
              license and it does not fit your workflow, email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#0F172A] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>{' '}
              within 14 days of purchase with your order receipt for a full refund. Upon refund,
              the associated license key is permanently deactivated.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              7. Acceptable use &amp; intellectual property
            </h2>
            <p className="mt-2">
              You retain 100% ownership of all files and text you process with {SITE_CONFIG.name}.{' '}
              {SITE_CONFIG.name} retains all rights, title, and intellectual property in the
              software, branding, and code. You may not publicly share, resell, sublicense, or
              attempt to bypass license activation checks.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              8. Disclaimer, liability cap &amp; indemnification
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              without warranties of any kind, express or implied. To the maximum extent permitted by
              law, {SITE_CONFIG.name} shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages (including data disclosure, regulatory fines, or
              lost profits). In any event, our total aggregate liability arising out of or relating
              to the software is strictly limited to the amount you paid for your license in the 12
              months preceding the claim. You agree to indemnify and hold {SITE_CONFIG.name}{' '}
              harmless from any third-party claims resulting from data you choose to share after
              using the tool.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              9. Changes &amp; severability
            </h2>
            <p className="mt-2">
              We may update these Terms from time to time by posting the revised version on this
              page with a new &ldquo;Last updated&rdquo; date. If any provision is found
              unenforceable, the remaining provisions remain in full force.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">10. Contact</h2>
            <p className="mt-2">
              Questions about these terms? Email{' '}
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
