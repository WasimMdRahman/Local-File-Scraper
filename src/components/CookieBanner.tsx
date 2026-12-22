import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'redakt_cookie_consent_v1';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(COOKIE_CONSENT_KEY)) {
        return;
      }
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, []);

  function handleDismiss(choice: 'accepted' | 'dismissed') {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie notice"
      className="fixed bottom-4 left-4 right-4 z-40 max-w-sm rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_12px_32px_rgba(15,23,42,0.12)] sm:right-auto"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#0F172A]">
          <Cookie className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
          <span>Local storage &amp; cookies</span>
        </div>
        <button
          type="button"
          onClick={() => handleDismiss('dismissed')}
          aria-label="Dismiss cookie notice"
          className="cursor-pointer rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-[#475569]">
        Redakt uses zero tracking or ad cookies. We only use essential browser storage to save your
        custom rules and license key locally on this device.{' '}
        <Link
          to="/privacy"
          className="font-medium text-[#0F172A] underline underline-offset-2 hover:text-[#0F766E]"
        >
          Privacy Policy
        </Link>
      </p>

      <div className="mt-3.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleDismiss('accepted')}
          className="flex-1 cursor-pointer rounded-lg bg-[#0F172A] px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1E293B]"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => handleDismiss('dismissed')}
          className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[12.5px] font-medium text-[#475569] transition-colors hover:border-[#0F172A] hover:text-[#0F172A]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
