import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileSpreadsheet } from 'lucide-react';

type PreviewTab = 'original' | 'scrubbed' | 'restored';

interface RowData {
  client: string;
  clientToken: string;
  email: string;
  emailToken: string;
  account: string;
  accountToken: string;
  balance: string;
  status: string;
}

const SAMPLE_ROWS: RowData[] = [
  {
    client: 'Brampton Freight Co.',
    clientToken: '[ORG_1]',
    email: 'accounts@bramptonfreight.co.uk',
    emailToken: '[EMAIL_1]',
    account: 'GB29 NWBK 6016 1331',
    accountToken: '[ACCT_1]',
    balance: '$14,200',
    status: 'Overdue (18d)',
  },
  {
    client: 'Oakridge Dental Clinic',
    clientToken: '[ORG_2]',
    email: 'billing@oakridgedental.org',
    emailToken: '[EMAIL_2]',
    account: 'DE89 3704 0044 0532',
    accountToken: '[ACCT_2]',
    balance: '$8,750',
    status: 'Due in 5d',
  },
  {
    client: 'Priya Deshmukh',
    clientToken: '[PERSON_1]',
    email: 'priya.deshmukh@gmail.com',
    emailToken: '[EMAIL_3]',
    account: 'US64 SVBK 0021 9841',
    accountToken: '[ACCT_3]',
    balance: '$3,400',
    status: 'Paid',
  },
  {
    client: 'Alder & Stone Accounting',
    clientToken: '[ORG_3]',
    email: 'ap@alderstone.com',
    emailToken: '[EMAIL_4]',
    account: 'NL91 ABNA 0417 1643',
    accountToken: '[ACCT_4]',
    balance: '$22,900',
    status: 'Overdue (4d)',
  },
];

export function InteractivePreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('scrubbed');

  return (
    <div className="mt-12 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
      {/* Toolbar Header */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <FileSpreadsheet className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
          <span className="font-mono font-medium text-[#0F172A]">q4_client_invoices.csv</span>
          <span className="text-[#CBD5E1]">|</span>
          <span>4 sample rows</span>
        </div>

        <div
          className="flex w-full rounded-lg border border-[#E2E8F0] bg-white p-0.5 text-xs sm:inline-flex sm:w-auto"
          role="tablist"
          aria-label="Preview mode"
        >
          {(
            [
              { id: 'original', label: 'Original' },
              { id: 'scrubbed', label: 'Scrubbed' },
              { id: 'restored', label: 'AI → Restored' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 cursor-pointer rounded-md px-2.5 py-1.5 text-center font-medium transition-colors sm:flex-none sm:px-3 ${
                  selected
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      {activeTab === 'restored' ? (
        <div className="grid divide-y divide-[#E2E8F0] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>Pasted back from ChatGPT / Claude</span>
              <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] text-[#334155]">
                Tokenized
              </span>
            </div>
            <p className="font-mono text-[13px] leading-relaxed text-[#334155]">
              Two accounts need follow-up today:{' '}
              <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                [ORG_1]
              </span>{' '}
              (
              <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                [EMAIL_1]
              </span>
              ) owes $14,200 (18 days overdue), and{' '}
              <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                [ORG_3]
              </span>{' '}
              owes $22,900 on account{' '}
              <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                [ACCT_4]
              </span>
              .
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span>Restored in your browser</span>
              <span className="rounded bg-[#ECFDF5] px-2 py-0.5 font-mono text-[11px] text-[#047857]">
                4 tokens matched
              </span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#0F172A]">
              Two accounts need follow-up today:{' '}
              <strong className="font-semibold underline decoration-[#99F6E4] decoration-2 underline-offset-4">
                Brampton Freight Co.
              </strong>{' '}
              (
              <span className="font-mono text-[12.5px] text-[#334155]">
                accounts@bramptonfreight.co.uk
              </span>
              ) owes $14,200 (18 days overdue), and{' '}
              <strong className="font-semibold underline decoration-[#99F6E4] decoration-2 underline-offset-4">
                Alder &amp; Stone Accounting
              </strong>{' '}
              owes $22,900 on account{' '}
              <span className="font-mono text-[12.5px] text-[#334155]">NL91 ABNA 0417 1643</span>.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] font-medium text-[#64748B]">
                <th className="px-4 py-2.5 font-medium">
                  client_name
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 rounded bg-[#F0FDFA] px-1.5 py-0.5 font-mono text-[10.5px] text-[#0F766E]">
                      masked
                    </span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">
                  contact_email
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 rounded bg-[#F0FDFA] px-1.5 py-0.5 font-mono text-[10.5px] text-[#0F766E]">
                      masked
                    </span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">
                  iban_account
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 rounded bg-[#F0FDFA] px-1.5 py-0.5 font-mono text-[10.5px] text-[#0F766E]">
                      masked
                    </span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">balance</th>
                <th className="px-4 py-2.5 font-medium">status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] font-mono text-[12.5px]">
              {SAMPLE_ROWS.map((row) => (
                <tr key={row.accountToken} className="hover:bg-[#F8FAFC]">
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                        {row.clientToken}
                      </span>
                    ) : (
                      <span className="font-sans text-[13px] text-[#0F172A]">{row.client}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                        {row.emailToken}
                      </span>
                    ) : (
                      <span className="text-[#334155]">{row.email}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#CCFBF1] bg-[#F0FDFA] px-1.5 py-0.5 text-[#0F766E]">
                        {row.accountToken}
                      </span>
                    ) : (
                      <span className="text-[#334155]">{row.account}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-[#0F172A]">{row.balance}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-sans text-[13px] text-[#475569]">
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-[12px] text-[#475569]">
        <span className="font-mono text-[11.5px] text-[#64748B]">
          12 sensitive cells tokenized · 0 bytes uploaded
        </span>
        <Link
          to="/app"
          className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:text-[#115E59]"
        >
          Try with your own file
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
