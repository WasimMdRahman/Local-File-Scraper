import { useState } from 'react';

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
    client: 'Northwind Logistics Ltd',
    clientToken: '[ORG_1]',
    email: 'm.chen@northwind.co',
    emailToken: '[EMAIL_1]',
    account: 'DE89 3704 0044 0532',
    accountToken: '[ACCT_1]',
    balance: '$14,200',
    status: 'Overdue (18d)',
  },
  {
    client: 'Harborview Medical Group',
    clientToken: '[ORG_2]',
    email: 'billing@harborview.org',
    emailToken: '[EMAIL_2]',
    account: 'GB29 NWBK 6016 1331',
    accountToken: '[ACCT_2]',
    balance: '$8,750',
    status: 'Due in 5d',
  },
  {
    client: 'David Alvarez',
    clientToken: '[PERSON_1]',
    email: 'd.alvarez@gmail.com',
    emailToken: '[EMAIL_3]',
    account: 'US64 SVBK 0021 9841',
    accountToken: '[ACCT_3]',
    balance: '$3,400',
    status: 'Paid',
  },
  {
    client: 'Kestrel Advisory Partners',
    clientToken: '[ORG_3]',
    email: 'ap@kestreladvisory.com',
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
    <div className="mt-12 rounded-lg border border-[#E7E5E4] bg-white">
      {/* Window Header */}
      <div className="flex flex-col gap-3 border-b border-[#E7E5E4] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-[#57534E]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
          <span className="font-mono font-medium text-[#141413]">q4_client_invoices.csv</span>
          <span className="text-[#A8A29E]">·</span>
          <span>Local session</span>
        </div>

        <div
          className="inline-flex rounded-md border border-[#E7E5E4] bg-[#FAFAF9] p-0.5 text-xs"
          role="tablist"
          aria-label="Preview mode"
        >
          {(
            [
              { id: 'original', label: '1. Original' },
              { id: 'scrubbed', label: '2. Scrubbed' },
              { id: 'restored', label: '3. AI → Restored' },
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
                className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                  selected
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#57534E] hover:text-[#141413]'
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
        <div className="grid divide-y divide-[#E7E5E4] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-5">
            <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
              <span>Pasted from ChatGPT / Claude</span>
              <span className="font-mono normal-case text-[#57534E]">Tokenized</span>
            </div>
            <p className="font-mono text-[13px] leading-relaxed text-[#44403C]">
              Two accounts require immediate follow-up:{' '}
              <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1 py-0.5 text-[#141413]">
                [ORG_1]
              </span>{' '}
              (
              <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1 py-0.5 text-[#141413]">
                [EMAIL_1]
              </span>
              ) owes $14,200 (18 days overdue), and{' '}
              <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1 py-0.5 text-[#141413]">
                [ORG_3]
              </span>{' '}
              owes $22,900 on account{' '}
              <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1 py-0.5 text-[#141413]">
                [ACCT_4]
              </span>
              .
            </p>
          </div>

          <div className="bg-[#FAFAF9]/60 p-5">
            <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
              <span>Restored locally (1 click)</span>
              <span className="font-mono normal-case text-[#15803D]">4 tokens matched</span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#141413]">
              Two accounts require immediate follow-up:{' '}
              <strong className="font-medium underline decoration-[#D6D3D1] underline-offset-4">
                Northwind Logistics Ltd
              </strong>{' '}
              (
              <span className="font-mono text-[12.5px] text-[#44403C]">m.chen@northwind.co</span>)
              owes $14,200 (18 days overdue), and{' '}
              <strong className="font-medium underline decoration-[#D6D3D1] underline-offset-4">
                Kestrel Advisory Partners
              </strong>{' '}
              owes $22,900 on account{' '}
              <span className="font-mono text-[12.5px] text-[#44403C]">NL91 ABNA 0417 1643</span>.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E5E4] bg-[#FAFAF9] text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                <th className="px-4 py-2.5 font-medium">
                  client_name
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 font-mono normal-case text-[#141413]">· masked</span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">
                  contact_email
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 font-mono normal-case text-[#141413]">· masked</span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">
                  iban_account
                  {activeTab === 'scrubbed' && (
                    <span className="ml-1.5 font-mono normal-case text-[#141413]">· masked</span>
                  )}
                </th>
                <th className="px-4 py-2.5 font-medium">balance</th>
                <th className="px-4 py-2.5 font-medium">status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EFEA] font-mono text-[12.5px]">
              {SAMPLE_ROWS.map((row) => (
                <tr key={row.accountToken} className="hover:bg-[#FAFAF9]">
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1.5 py-0.5 text-[#141413]">
                        {row.clientToken}
                      </span>
                    ) : (
                      <span className="font-sans text-[13px] text-[#141413]">{row.client}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1.5 py-0.5 text-[#141413]">
                        {row.emailToken}
                      </span>
                    ) : (
                      <span className="text-[#44403C]">{row.email}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    {activeTab === 'scrubbed' ? (
                      <span className="rounded border border-[#D6D3D1] bg-[#F4F4F2] px-1.5 py-0.5 text-[#141413]">
                        {row.accountToken}
                      </span>
                    ) : (
                      <span className="text-[#44403C]">{row.account}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-[#141413]">{row.balance}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-sans text-[13px] text-[#57534E]">
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E4] bg-[#FAFAF9] px-4 py-2 font-mono text-[11.5px] text-[#78716C]">
        <span>4 rows · 3 columns flagged · 12 sensitive cells tokenized</span>
        <span className="text-[#44403C]">Uploaded to server: 0 bytes</span>
      </div>
    </div>
  );
}
