import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';

export function TermsPage() {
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
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.025em]">
          Terms of Service &amp; Limitations
        </h1>
        <p className="mt-2 font-mono text-[12px] text-[#78716C]">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-[14.5px] leading-[1.7] text-[#44403C]">
          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">1. What {SITE_CONFIG.name} does</h2>
            <p className="mt-2">
              {SITE_CONFIG.name} is a deterministic, client-side utility that runs locally inside
              your browser to help detect and replace sensitive fields in CSV, Excel, and plain-text
              files using column rules, regular-expression patterns, and user-defined custom rules.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              2. What {SITE_CONFIG.name} cannot do (Known Limitations)
            </h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <strong className="font-medium text-[#141413]">
                  Not a legal compliance guarantee:
                </strong>{' '}
                Using {SITE_CONFIG.name} does not by itself make a file or workflow compliant with
                GDPR, HIPAA, CCPA, SOC 2, or any other regulatory framework.
              </li>
              <li>
                <strong className="font-medium text-[#141413]">
                  Unstructured free-text sentences:
                </strong>{' '}
                While structured values (emails, phone numbers, IBANs, card numbers, SSNs, IPs, and
                custom patterns) are detected inline, arbitrary human names, company names, or
                street addresses buried inside unstructured free-text columns (such as &ldquo;Notes&rdquo;
                or &ldquo;Comments&rdquo;) are not automatically detected unless you mask the column
                or add those terms under Custom words.
              </li>
              <li>
                <strong className="font-medium text-[#141413]">
                  Ambiguous or non-standard column headers:
                </strong>{' '}
                Columns with generic headers (such as &ldquo;Col 1&rdquo; or &ldquo;Field A&rdquo;)
                may not be auto-flagged and must be toggled manually in the column strip.
              </li>
              <li>
                <strong className="font-medium text-[#141413]">No PDF / image OCR in v1:</strong>{' '}
                {SITE_CONFIG.name} currently supports structured spreadsheets (CSV, Excel) and plain
                text only.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              3. User responsibility to review output
            </h2>
            <p className="mt-2">
              You are solely responsible for reviewing the scrubbed output before copying,
              exporting, or uploading it to any third-party AI service, cloud platform, or external
              recipient. Always inspect flagged and unflagged columns before sharing sensitive data.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              4. One-time license &amp; usage
            </h2>
            <p className="mt-2">
              Paid licenses (Solo, Team, Company) grant a non-exclusive, non-transferable license to
              use {SITE_CONFIG.name} according to the seat count of your chosen tier. License keys
              may not be publicly redistributed or resold.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              5. Refund policy (14-day guarantee)
            </h2>
            <p className="mt-2">
              You can test {SITE_CONFIG.name} using the free tier before purchasing. If you buy a
              paid license and it does not fit your workflow, email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="text-[#141413] underline underline-offset-4"
              >
                {SITE_CONFIG.contactEmail}
              </a>{' '}
              within 14 days of purchase with your order receipt for a full refund. Upon refund, the
              associated license key is permanently deactivated.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">
              6. Disclaimer of warranty &amp; limitation of liability
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              without warranties of any kind, express or implied. To the maximum extent permitted by
              law, the creators of {SITE_CONFIG.name} shall not be liable for any direct, indirect,
              incidental, special, or consequential damages—including data disclosure, regulatory
              fines, or business interruption—arising from your use of the software.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#141413]">7. Contact</h2>
            <p className="mt-2">
              Questions about these terms? Email{' '}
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
