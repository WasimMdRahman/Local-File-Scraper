import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, X, Check, Download } from 'lucide-react';
import {
  activateLicenseKey,
  clearLicense,
  downloadPaidGuidePdf,
  formatTierName,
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

function TierLink({
  tier,
  name,
  price,
  onClose,
}: {
  tier: 'solo' | 'smallTeam' | 'team';
  name: string;
  price: string;
  onClose: () => void;
}) {
  const planSlug = tier === 'smallTeam' ? 'small_team' : tier;
  const className =
    'flex flex-col rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition-colors hover:border-[#0F172A]';

  return (
    <Link to={`/checkout?plan=${planSlug}`} onClick={onClose} className={className}>
      <span className="font-medium text-[#0F172A]">{name}</span>
      <span className="font-mono text-[#475569]">{price} once</span>
    </Link>
  );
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
  const [downloadingGuide, setDownloadingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [showInstallHint, setShowInstallHint] = useState(false);

  if (!open) return null;

  const isPro = isProTier(license.tier);
  const nextUpgradePlan =
    license.tier === 'solo'
      ? 'small_team'
      : license.tier === 'small_team'
        ? 'team'
        : license.tier === 'team'
          ? 'business'
          : license.tier === 'business'
            ? 'enterprise'
            : null;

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

  async function handleDownloadGuide() {
    setGuideError(null);
    setDownloadingGuide(true);
    const res = await downloadPaidGuidePdf(license.key);
    setDownloadingGuide(false);
    if (!res.ok) {
      setGuideError(res.error);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <h2 id="license-modal-title" className="text-[15px] font-semibold text-[#0F172A]">
            {isPro ? 'Active License' : 'Activate License Key'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {isPro ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[#475569]">Current plan</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium uppercase text-[#0F172A]">
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                    {formatTierName(license.tier)}
                  </span>
                </div>
                {license.key && (
                  <div className="mt-2 flex items-center justify-between text-[12.5px]">
                    <span className="text-[#64748B]">Key</span>
                    <span className="font-mono text-[#0F172A]">{license.key}</span>
                  </div>
                )}
              </div>

              {nextUpgradePlan && (
                <div className="space-y-2">
                  <Link
                    to={`/checkout?plan=${nextUpgradePlan}`}
                    onClick={onClose}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#115E59]"
                  >
                    Upgrade Plan
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <p className="text-[12px] leading-relaxed text-[#64748B]">
                    Your {formatTierName(license.tier)} payment is credited automatically at
                    checkout so you only pay the difference. Need help? Email{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="font-medium text-[#0F172A] underline underline-offset-2"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                    .
                  </p>
                </div>
              )}

              <div>
                <button
                  type="button"
                  disabled={downloadingGuide}
                  onClick={handleDownloadGuide}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-white disabled:opacity-50"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#0F766E]" />
                  {downloadingGuide ? 'Preparing PDF…' : 'Download Quick-Start Guide (PDF)'}
                </button>
                {guideError && (
                  <p className="mt-1.5 text-[12px] text-[#B91C1C]">{guideError}</p>
                )}
              </div>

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
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#0F172A] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#0F172A] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Install Offline Desktop App
                  </button>
                  {showInstallHint && (
                    <p className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12px] text-[#475569]">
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
                  className="cursor-pointer text-[13px] text-[#64748B] underline underline-offset-4 hover:text-[#0F172A]"
                >
                  Remove key from this device
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E293B]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <p className="text-[13.5px] leading-relaxed text-[#475569]">
                Paste your one-time license key to unlock unlimited rows, Excel export, custom word
                rules, and 1-click AI restoration.
              </p>

              <div>
                <label
                  htmlFor="license-key-input"
                  className="block text-[12px] font-medium text-[#334155]"
                >
                  License key
                </label>
                <input
                  id="license-key-input"
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste your license key"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  autoFocus
                />
                {error && <p className="mt-1.5 text-[12.5px] text-[#B91C1C]">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-lg bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B] disabled:opacity-50"
              >
                {submitting ? 'Verifying…' : 'Activate License'}
              </button>

              <div className="border-t border-[#E2E8F0] pt-4">
                <div className="text-[12px] font-medium text-[#475569]">Need a license?</div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-[12px]">
                  <TierLink
                    tier="solo"
                    name="Solo (1)"
                    price={SITE_CONFIG.pricing.solo.price}
                    onClose={onClose}
                  />
                  <TierLink
                    tier="smallTeam"
                    name="Small (5)"
                    price={SITE_CONFIG.pricing.smallTeam.price}
                    onClose={onClose}
                  />
                  <TierLink
                    tier="team"
                    name="Team (15)"
                    price={SITE_CONFIG.pricing.team.price}
                    onClose={onClose}
                  />
                </div>
                {import.meta.env.DEV && (
                  <p className="mt-3 font-mono text-[11px] text-[#64748B]">
                    Dev keys: REDAKT-SOLO-DEMO · REDAKT-SMALL-TEAM-DEMO · REDAKT-TEAM-DEMO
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
