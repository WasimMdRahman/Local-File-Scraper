import { useState } from 'react';
import { X, Check, Download } from 'lucide-react';
import {
  activateLicenseKey,
  clearLicense,
  isProTier,
  type LicenseState,
} from '../lib/license';
import { SITE_CONFIG } from '../config';

interface LicenseModalProps {
  open: boolean;
  onClose: () => void;
  license: LicenseState;
  onLicenseChange: (next: LicenseState) => void;
  canInstallPwa?: boolean;
  isPwaInstalled?: boolean;
  onInstallPwa?: () => void;
}

export function LicenseModal({
  open,
  onClose,
  license,
  onLicenseChange,
  canInstallPwa = false,
  isPwaInstalled = false,
  onInstallPwa,
}: LicenseModalProps) {
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showInstallHint, setShowInstallHint] = useState(false);

  if (!open) return null;

  const isPro = isProTier(license.tier);

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await activateLicenseKey(keyInput);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    onLicenseChange(res.license);
    setKeyInput('');
    onClose();
  }

  function handleDeactivate() {
    const next = clearLicense();
    onLicenseChange(next);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-[#E7E5E4] bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-[#E7E5E4] px-5 py-4">
          <h2 id="license-modal-title" className="text-[15px] font-semibold text-[#141413]">
            {isPro ? 'Active License' : 'Activate License Key'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-[#78716C] hover:bg-[#F4F4F2] hover:text-[#141413]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {isPro ? (
            <div className="space-y-4">
              <div className="rounded-md border border-[#E7E5E4] bg-[#FAFAF9] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[#57534E]">Current plan</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium uppercase text-[#141413]">
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                    {license.tier}
                  </span>
                </div>
                {license.key && (
                  <div className="mt-2 flex items-center justify-between text-[12.5px]">
                    <span className="text-[#78716C]">Key</span>
                    <span className="font-mono text-[#141413]">{license.key}</span>
                  </div>
                )}
              </div>

              <p className="text-[13px] leading-relaxed text-[#57534E]">
                Your license is stored locally in this browser. Unlimited rows, custom rules, Excel
                export, and 1-click AI restoration are unlocked offline.
              </p>

              {!isPwaInstalled && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (canInstallPwa && onInstallPwa) {
                        onInstallPwa();
                      } else {
                        setShowInstallHint((v) => !v);
                      }
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#141413] bg-white px-4 py-2 text-[13px] font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#FAFAF9]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download as PWA (Offline App)
                  </button>
                  {showInstallHint && (
                    <p className="mt-2 rounded border border-[#E7E5E4] bg-[#FAFAF9] px-3 py-2 text-[12px] text-[#57534E]">
                      Click the Install icon in your browser&apos;s address bar (or Share → Add to
                      Dock in Safari).
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleDeactivate}
                  className="cursor-pointer text-[13px] text-[#78716C] underline underline-offset-4 hover:text-[#141413]"
                >
                  Remove key from this device
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-md bg-[#141413] px-4 py-1.5 text-[13px] font-medium text-[#FAFAF9] hover:bg-[#292524]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <p className="text-[13.5px] leading-relaxed text-[#57534E]">
                Paste your one-time license key to unlock unlimited rows, Excel export, custom word
                rules, and 1-click AI restoration.
              </p>

              <div>
                <label
                  htmlFor="license-key-input"
                  className="block text-[12px] font-medium text-[#44403C]"
                >
                  License key
                </label>
                <input
                  id="license-key-input"
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="REDAKT-SOLO-XXXX-XXXX"
                  className="mt-1.5 w-full rounded-md border border-[#D6D3D1] bg-white px-3 py-2 font-mono text-[13px] text-[#141413] placeholder:text-[#A8A29E] focus:border-[#141413] focus:outline-none"
                  autoFocus
                />
                {error && <p className="mt-1.5 text-[12.5px] text-[#B91C1C]">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-md bg-[#141413] px-4 py-2 text-[13.5px] font-medium text-[#FAFAF9] transition-colors hover:bg-[#292524] disabled:opacity-50"
              >
                {submitting ? 'Verifying…' : 'Activate License'}
              </button>

              <div className="border-t border-[#E7E5E4] pt-4">
                <div className="text-[12px] font-medium text-[#57534E]">Need a license?</div>
                <div className="mt-2 grid grid-cols-2 gap-2.5 text-[12.5px]">
                  <a
                    href={SITE_CONFIG.checkoutUrls.solo}
                    onClick={onClose}
                    className="flex flex-col rounded-md border border-[#E7E5E4] bg-[#FAFAF9] p-2.5 transition-colors hover:border-[#141413]"
                  >
                    <span className="font-medium text-[#141413]">Solo</span>
                    <span className="font-mono text-[#57534E]">
                      {SITE_CONFIG.pricing.solo.price} once
                    </span>
                  </a>
                  <a
                    href={SITE_CONFIG.checkoutUrls.team}
                    onClick={onClose}
                    className="flex flex-col rounded-md border border-[#E7E5E4] bg-[#FAFAF9] p-2.5 transition-colors hover:border-[#141413]"
                  >
                    <span className="font-medium text-[#141413]">Team (10 seats)</span>
                    <span className="font-mono text-[#57534E]">
                      {SITE_CONFIG.pricing.team.price} once
                    </span>
                  </a>
                </div>
                {import.meta.env.DEV && (
                  <p className="mt-3 font-mono text-[11px] text-[#78716C]">
                    Dev test keys: REDAKT-SOLO-DEMO · REDAKT-TEAM-DEMO
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
