import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Download, KeyRound, Lock } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { BrandMark } from '../components/BrandMark';
import {
  activateLicenseKey,
  downloadPaidGuidePdf,
  formatTierName,
  isProTier,
  loadLicense,
  type LicenseState,
} from '../lib/license';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function WelcomePage() {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get('plan');
  const keyParam = searchParams.get('key') ?? '';
  const fromCheckout = Boolean(planParam || keyParam);

  const [license, setLicense] = useState<LicenseState>(() => loadLicense());
  const [keyInput, setKeyInput] = useState(keyParam);
  const [error, setError] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);
  const [downloadingGuide, setDownloadingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);

  const isPro = isProTier(license.tier);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setShowManualHint(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!keyParam || isPro) return;
    let cancelled = false;
    activateLicenseKey(keyParam).then((res) => {
      if (!cancelled && res.ok) {
        setLicense(res.license);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [keyParam, isPro]);

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setActivating(true);
    const res = await activateLicenseKey(keyInput);
    setActivating(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLicense(res.license);
  }

  async function handleInstallPwa() {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
      return;
    }
    setShowManualHint((prev) => !prev);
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
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="flex h-14 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link to="/" className="flex items-center gap-2 text-[14px] font-semibold">
            <BrandMark className="h-6 w-6" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <Link to="/app" className="text-[13px] font-medium text-[#475569] hover:text-[#0F172A]">
            Go to App
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 shadow-xs">
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#0F172A]">
            {fromCheckout
              ? `Welcome to ${SITE_CONFIG.name}${planParam ? ` ${formatTierName(planParam)}` : ''}`
              : `Activate your ${SITE_CONFIG.name} license`}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
            {fromCheckout
              ? 'Thank you for your purchase. Paste the license key from your email below, then install Redakt for offline use.'
              : 'Paste the license key from your receipt email below, then install Redakt as an offline desktop app.'}
          </p>

          {/* Step 1: License Activation */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold text-[#0F172A]">
                1. Activate license key
              </span>
              {isPro && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase text-[#047857]">
                  <Check className="h-3.5 w-3.5" />
                  {formatTierName(license.tier)} active
                </span>
              )}
            </div>

            {isPro ? (
              <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[13px]">
                <span className="text-[#475569]">Stored locally on this device</span>
                {license.key && (
                  <span className="font-mono text-[12px] text-[#0F172A]">{license.key}</span>
                )}
              </div>
            ) : (
              <form onSubmit={handleActivate} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste license key from your email"
                  className="min-w-0 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={activating}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#1E293B] disabled:opacity-50"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {activating ? 'Checking…' : 'Activate'}
                </button>
              </form>
            )}
            {error && <p className="mt-1.5 text-[12.5px] text-[#B91C1C]">{error}</p>}
          </div>

          {/* Step 2: Install Offline App */}
          <div
            className={`mt-6 border-t border-[#E2E8F0] pt-5 transition-opacity ${
              isPro ? 'opacity-100' : 'opacity-55'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold text-[#0F172A]">
                2. Install for offline use
              </span>
              {!isPro && (
                <span className="inline-flex items-center gap-1 text-[11.5px] text-[#64748B]">
                  <Lock className="h-3 w-3" />
                  Activate key first
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
              Install {SITE_CONFIG.name} onto your desktop so it opens directly into the scrubber
              and works with Wi-Fi turned off.
            </p>

            {isPro && isInstalled ? (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-[13px] font-medium text-[#047857]">
                <Check className="h-4 w-4" />
                Installed as a local app on this device
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!isPro}
                  onClick={handleInstallPwa}
                  className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13.5px] font-medium transition-colors ${
                    isPro
                      ? 'cursor-pointer bg-[#0F172A] text-white hover:bg-[#1E293B]'
                      : 'cursor-not-allowed bg-[#CBD5E1] text-[#64748B]'
                  }`}
                >
                  {isPro ? <Download className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  Install Offline Desktop App
                </button>

                {isPro && showManualHint && (
                  <p className="mt-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12px] leading-relaxed text-[#475569]">
                    In Chrome, Edge, or Brave, click the{' '}
                    <strong className="font-medium text-[#0F172A]">Install</strong> icon in the
                    right side of your address bar. In Safari, click{' '}
                    <strong className="font-medium text-[#0F172A]">
                      Share → Add to Dock / Home Screen
                    </strong>
                    .
                  </p>
                )}
              </>
            )}
          </div>

          {/* Step 3: Launch App & Paid Quick-Start Guide */}
          <div className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5">
            {isPro && (
              <div>
                <button
                  type="button"
                  disabled={downloadingGuide}
                  onClick={handleDownloadGuide}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-[13.5px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-white disabled:opacity-50"
                >
                  <BookOpen className="h-4 w-4 text-[#0F766E]" />
                  {downloadingGuide ? 'Preparing PDF…' : 'Download Quick-Start Guide (PDF)'}
                </button>
                {guideError && (
                  <p className="mt-1.5 text-[12px] text-[#B91C1C]">{guideError}</p>
                )}
              </div>
            )}

            {isPro ? (
              <Link
                to="/app"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#0F172A] bg-white px-4 py-2 text-[13.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                Open {SITE_CONFIG.name} Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-[13.5px] font-medium text-[#94A3B8]"
              >
                <Lock className="h-3.5 w-3.5" />
                Open {SITE_CONFIG.name} Workspace
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
