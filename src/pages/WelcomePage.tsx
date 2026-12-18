import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Download, KeyRound } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import {
  activateLicenseKey,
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

  const [license, setLicense] = useState<LicenseState>(() => loadLicense());
  const [keyInput, setKeyInput] = useState(keyParam);
  const [error, setError] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);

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

  // Auto-activate if payment gateway redirected with ?key=...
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

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#141413]">
      <header className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-[14px] font-semibold">
            <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#141413] font-mono text-[11px] font-medium text-[#FAFAF9]">
              R/
            </span>
            <span>{SITE_CONFIG.name}</span>
          </Link>
          <Link to="/app" className="text-[13px] font-medium text-[#57534E] hover:text-[#141413]">
            Go to App
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-12">
        <div className="rounded-lg border border-[#E7E5E4] bg-white p-7 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Confirmation Header */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]">
              <Check className="h-4 w-4" />
            </span>
            <span className="font-mono text-[12px] uppercase tracking-wider text-[#15803D]">
              Payment confirmed
            </span>
          </div>

          <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-[#141413]">
            Welcome to {SITE_CONFIG.name}
            {planParam ? ` ${planParam.charAt(0).toUpperCase() + planParam.slice(1)}` : ''}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#57534E]">
            Activate your license key below and install {SITE_CONFIG.name} as a local offline app on
            your computer.
          </p>

          {/* Step 1: License Activation */}
          <div className="mt-6 border-t border-[#E7E5E4] pt-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-[#78716C]">
                Step 1 · Activate license
              </span>
              {isPro && (
                <span className="inline-flex items-center gap-1 font-mono text-[11.5px] font-medium uppercase text-[#15803D]">
                  <Check className="h-3.5 w-3.5" />
                  {license.tier} active
                </span>
              )}
            </div>

            {isPro ? (
              <div className="mt-2.5 flex items-center justify-between rounded-md border border-[#E7E5E4] bg-[#FAFAF9] px-3.5 py-2.5 text-[13px]">
                <span className="text-[#57534E]">Stored locally on this device</span>
                {license.key && (
                  <span className="font-mono text-[12px] text-[#141413]">{license.key}</span>
                )}
              </div>
            ) : (
              <form onSubmit={handleActivate} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste license key from your email"
                  className="min-w-0 flex-1 rounded-md border border-[#D6D3D1] bg-white px-3 py-2 font-mono text-[12.5px] text-[#141413] placeholder:text-[#A8A29E] focus:border-[#141413] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={activating}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-2 text-[13px] font-medium text-[#FAFAF9] hover:bg-[#292524] disabled:opacity-50"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {activating ? 'Checking…' : 'Activate'}
                </button>
              </form>
            )}
            {error && <p className="mt-1.5 text-[12.5px] text-[#B91C1C]">{error}</p>}
          </div>

          {/* Step 2: Download as PWA */}
          <div className="mt-6 border-t border-[#E7E5E4] pt-5">
            <span className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-[#78716C]">
              Step 2 · Install for offline use
            </span>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#57534E]">
              Install {SITE_CONFIG.name} onto your desktop so it opens directly into the scrubber
              and works with Wi-Fi turned off.
            </p>

            {isInstalled ? (
              <div className="mt-3 flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-[13px] font-medium text-[#15803D]">
                <Check className="h-4 w-4" />
                Installed as a local app on this device
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#141413] px-4 py-2.5 text-[13.5px] font-medium text-[#FAFAF9] transition-colors hover:bg-[#292524]"
                >
                  <Download className="h-4 w-4" />
                  Download as PWA (Offline App)
                </button>

                {showManualHint && (
                  <p className="mt-2.5 rounded-md border border-[#E7E5E4] bg-[#FAFAF9] px-3 py-2 text-[12px] leading-relaxed text-[#57534E]">
                    In Chrome, Edge, or Brave, click the{' '}
                    <strong className="font-medium text-[#141413]">Install</strong> icon in the
                    right side of your address bar. In Safari, click{' '}
                    <strong className="font-medium text-[#141413]">
                      Share → Add to Dock / Home Screen
                    </strong>
                    .
                  </p>
                )}
              </>
            )}
          </div>

          {/* Step 3: Launch App */}
          <div className="mt-6 border-t border-[#E7E5E4] pt-5">
            <Link
              to="/app"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#D6D3D1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#141413] transition-colors hover:border-[#141413]"
            >
              Open {SITE_CONFIG.name} Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
