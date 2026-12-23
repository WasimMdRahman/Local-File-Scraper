import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { SITE_CONFIG } from '../config';
import {
  FREE_MAX_CHARS,
  FREE_MAX_ROWS,
  formatTierName,
  isProTier,
  isTeamOrAbove,
  loadLicense,
  type LicenseState,
} from '../lib/license';
import {
  DEFAULT_ENABLED_PATTERNS,
  PATTERN_DEFINITIONS,
  compileCustomPattern,
  detectColumnSensitivity,
  generateRedactionSummary,
  restoreText,
  scrubTable,
  scrubText,
  type CustomPattern,
  type CustomPatternKind,
  type CustomRule,
  type PatternId,
  type RedactionMode,
} from '../lib/scrubber';
import { SAMPLE_DATASETS } from '../lib/sampleDatasets';
import {
  downloadTextFile,
  exportXlsxFile,
  parseUploadedFile,
  tableToCsvString,
  type ParsedPayload,
} from '../lib/fileParser';
import { LicenseModal } from '../components/LicenseModal';
import { BrandMark } from '../components/BrandMark';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type WorkspaceTab = 'scrub' | 'restore';
type TableViewMode = 'scrubbed' | 'original';

const RULES_STORAGE_KEY = 'redakt_custom_rules_v1';
const PATTERNS_STORAGE_KEY = 'redakt_custom_patterns_v1';
const PREVIEW_MAX_ROWS = 200;

function loadSavedRules(): CustomRule[] {
  try {
    const raw = localStorage.getItem(RULES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

function loadSavedPatterns(): CustomPattern[] {
  try {
    const raw = localStorage.getItem(PATTERNS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore
  }
  return [];
}

export function ScrubberApp() {
  const [searchParams] = useSearchParams();
  const [license, setLicense] = useState<LicenseState>(() => loadLicense());
  const [licenseModalOpen, setLicenseModalOpen] = useState(
    () => searchParams.get('upgrade') !== null
  );

  // Offline & PWA install state
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [refreshingApp, setRefreshingApp] = useState(false);

  // Workspace tabs
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('scrub');
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [payload, setPayload] = useState<ParsedPayload | null>(null);
  const [tableView, setTableView] = useState<TableViewMode>('scrubbed');
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Scrubbing settings
  const [mode, setMode] = useState<RedactionMode>('token');
  const [enabledPatterns, setEnabledPatterns] = useState<Record<PatternId, boolean>>(
    DEFAULT_ENABLED_PATTERNS
  );
  const [maskedColumns, setMaskedColumns] = useState<Record<number, boolean>>({});
  const [unmaskedColumns, setUnmaskedColumns] = useState<Record<number, boolean>>({});
  const [columnPrefixes, setColumnPrefixes] = useState<Record<number, string>>({});

  // Custom rules & custom auto-detect patterns
  const [customRules, setCustomRules] = useState<CustomRule[]>(() => loadSavedRules());
  const [newRuleTerm, setNewRuleTerm] = useState('');
  const [newRuleLabel, setNewRuleLabel] = useState('ORG');

  const [customPatterns, setCustomPatterns] = useState<CustomPattern[]>(() => loadSavedPatterns());
  const [addingPattern, setAddingPattern] = useState(false);
  const [newPatternName, setNewPatternName] = useState('');
  const [newPatternPrefix, setNewPatternPrefix] = useState('');
  const [newPatternKind, setNewPatternKind] = useState<CustomPatternKind>('simple');
  const [newPatternValue, setNewPatternValue] = useState('');
  const [newPatternError, setNewPatternError] = useState<string | null>(null);

  // Restore tab state
  const [aiResponseInput, setAiResponseInput] = useState('');
  const [importedTokenMap, setImportedTokenMap] = useState<Record<string, string> | null>(null);

  // Copy feedback & unsaved export tracking
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasExported, setHasExported] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const rulesImportRef = useRef<HTMLInputElement>(null);
  const mapImportRef = useRef<HTMLInputElement>(null);

  const isPro = isProTier(license.tier);
  const isTeam = isTeamOrAbove(license.tier);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(customRules));
    } catch {
      // ignore
    }
  }, [customRules]);

  useEffect(() => {
    try {
      localStorage.setItem(PATTERNS_STORAGE_KEY, JSON.stringify(customPatterns));
    } catch {
      // ignore
    }
  }, [customPatterns]);

  useEffect(() => {
    const hasUnsavedWork =
      payload !== null &&
      !hasExported &&
      (payload.kind === 'table' || payload.content.trim().length > 0);

    if (!hasUnsavedWork) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [payload, hasExported]);

  function applyPayload(next: ParsedPayload) {
    setErrorMsg(null);
    setPayload(next);
    setHasExported(false);
    setImportedTokenMap(null);
    setTableView('scrubbed');

    if (next.kind === 'table') {
      const nextMasked: Record<number, boolean> = {};
      const nextPrefixes: Record<number, string> = {};
      next.headers.forEach((header, idx) => {
        const detection = detectColumnSensitivity(header);
        nextMasked[idx] = detection.flagged;
        nextPrefixes[idx] = detection.prefix;
      });
      setMaskedColumns(nextMasked);
      setUnmaskedColumns({});
      setColumnPrefixes(nextPrefixes);
    }
  }

  async function handleFileSelect(file: File) {
    if (!isPro) {
      setLicenseModalOpen(true);
      return;
    }
    try {
      const parsed = await parseUploadedFile(file);
      applyPayload(parsed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not parse file.');
    }
  }

  function handleStartPlainText() {
    applyPayload({
      kind: 'text',
      fileName: 'pasted_notes.txt',
      content: '',
    });
  }

  async function handleInstallClick() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }

  async function handleRefreshApp() {
    if (!navigator.onLine) {
      setErrorMsg('You are currently offline. Connect to the internet to check for app updates.');
      return;
    }
    setRefreshingApp(true);
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.update().catch(() => undefined)));
      }
    } catch {
      // ignore SW update errors and proceed to reload
    }
    window.location.reload();
  }

  function triggerCopy(text: string, id: string) {
    if (id === 'csv-copy' || id === 'text-copy') {
      setHasExported(true);
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    });
  }

  function handleAddCustomRule(e: React.FormEvent) {
    e.preventDefault();
    if (!isPro) {
      setLicenseModalOpen(true);
      return;
    }
    const trimmed = newRuleTerm.trim();
    if (!trimmed) return;
    const next: CustomRule = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      term: trimmed,
      label: newRuleLabel.trim().toUpperCase() || 'CUSTOM',
    };
    setCustomRules((prev) => [...prev, next]);
    setNewRuleTerm('');
  }

  function handleAddCustomPattern(e: React.FormEvent) {
    e.preventDefault();
    setNewPatternError(null);

    const name = newPatternName.trim();
    if (!name) {
      setNewPatternError('Enter a field name (e.g., Employee ID).');
      return;
    }

    const compiled = compileCustomPattern(newPatternKind, newPatternValue);
    if (compiled.error) {
      setNewPatternError(compiled.error);
      return;
    }

    const derivedPrefix = (newPatternPrefix.trim() || name)
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'CUSTOM';

    const next: CustomPattern = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      prefix: derivedPrefix,
      kind: newPatternKind,
      pattern: newPatternValue.trim(),
      enabled: true,
    };

    setCustomPatterns((prev) => [...prev, next]);
    setNewPatternName('');
    setNewPatternPrefix('');
    setNewPatternValue('');
    setNewPatternError(null);
    setAddingPattern(false);
  }

  function handleExportRules() {
    if (!isTeam) {
      setLicenseModalOpen(true);
      return;
    }
    downloadTextFile(
      JSON.stringify({ customRules, customPatterns }, null, 2),
      'redakt_rules_preset.json',
      'application/json'
    );
  }

  async function handleImportRules(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawRules = Array.isArray(parsed) ? parsed : parsed?.customRules;
      const rawPatterns = Array.isArray(parsed?.customPatterns) ? parsed.customPatterns : null;

      if (!Array.isArray(rawRules) && !Array.isArray(rawPatterns)) {
        throw new Error('Invalid rules file.');
      }

      if (Array.isArray(rawRules)) {
        const validRules: CustomRule[] = rawRules
          .filter((item) => item && typeof item.term === 'string')
          .map((item, i) => ({
            id: String(item.id ?? `${Date.now()}-${i}`),
            term: String(item.term),
            label: String(item.label ?? 'CUSTOM').toUpperCase(),
          }));
        setCustomRules(validRules);
      }

      if (Array.isArray(rawPatterns)) {
        const validPatterns: CustomPattern[] = rawPatterns
          .filter((item) => item && typeof item.pattern === 'string' && typeof item.name === 'string')
          .map((item, i) => ({
            id: String(item.id ?? `${Date.now()}-p-${i}`),
            name: String(item.name),
            prefix: String(item.prefix ?? 'CUSTOM').toUpperCase(),
            kind: item.kind === 'regex' ? 'regex' : 'simple',
            pattern: String(item.pattern),
            enabled: item.enabled !== false,
          }));
        setCustomPatterns(validPatterns);
      }
    } catch {
      setErrorMsg('Could not import rules JSON file.');
    }
  }

  async function handleImportTokenMap(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Invalid session map file.');
      }
      setImportedTokenMap(parsed as Record<string, string>);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Could not read session keyfile JSON.');
    }
  }

  // Compute live scrub output
  const effectiveRules = isPro ? customRules : [];

  const tableResult = useMemo(() => {
    if (!payload || payload.kind !== 'table') return null;
    return scrubTable({
      headers: payload.headers,
      rows: payload.rows,
      maskedColumns,
      unmaskedColumns,
      columnPrefixes,
      enabledPatterns,
      customPatterns,
      customRules: effectiveRules,
      mode,
      maxRows: isPro ? undefined : FREE_MAX_ROWS,
    });
  }, [
    payload,
    maskedColumns,
    unmaskedColumns,
    columnPrefixes,
    enabledPatterns,
    customPatterns,
    effectiveRules,
    mode,
    isPro,
  ]);

  const textResult = useMemo(() => {
    if (!payload || payload.kind !== 'text') return null;
    return scrubText({
      text: payload.content,
      enabledPatterns,
      customPatterns,
      customRules: effectiveRules,
      mode,
      maxChars: isPro ? undefined : FREE_MAX_CHARS,
    });
  }, [payload, enabledPatterns, customPatterns, effectiveRules, mode, isPro]);

  const activeTokenMap = useMemo(() => {
    if (importedTokenMap) return importedTokenMap;
    if (tableResult) return tableResult.tokenMap;
    if (textResult) return textResult.tokenMap;
    return {};
  }, [importedTokenMap, tableResult, textResult]);

  const tokenCount = Object.keys(activeTokenMap).length;

  const restoreResult = useMemo(
    () => restoreText(aiResponseInput, activeTokenMap),
    [aiResponseInput, activeTokenMap]
  );

  function handleDownloadSummary() {
    if (!isTeam) {
      setLicenseModalOpen(true);
      return;
    }
    if (tableResult && payload?.kind === 'table') {
      const summary = generateRedactionSummary({
        fileName: payload.fileName,
        mode,
        totalItems: tableResult.stats.totalRows,
        processedItems: tableResult.stats.processedRows,
        itemUnit: 'rows',
        countsByType: tableResult.stats.countsByType,
      });
      downloadTextFile(summary, 'redakt_summary_log.txt');
    } else if (textResult && payload?.kind === 'text') {
      const summary = generateRedactionSummary({
        fileName: payload.fileName,
        mode,
        totalItems: textResult.stats.totalChars,
        processedItems: textResult.stats.processedChars,
        itemUnit: 'characters',
        countsByType: textResult.stats.countsByType,
      });
      downloadTextFile(summary, 'redakt_summary_log.txt');
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link to="/" className="flex shrink-0 items-center gap-2 text-[14px] font-semibold tracking-tight">
              <BrandMark className="h-6 w-6" />
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <span className="hidden h-4 w-px bg-[#E2E8F0] sm:inline-block" />
            <span className="hidden items-center gap-1.5 font-mono text-[11.5px] text-[#64748B] sm:inline-flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-[#0F766E]' : 'bg-[#D97706]'}`}
              />
              {isOnline ? 'Local Â· 0 B uploaded' : 'Offline mode active'}
            </span>
          </div>

          {/* Center Tabs (Desktop / Tablet) */}
          <div
            className="hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12.5px] md:inline-flex"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scrub'}
              onClick={() => setActiveTab('scrub')}
              className={`cursor-pointer rounded-md px-3 py-1 font-medium transition-colors ${
                activeTab === 'scrub'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              1. Scrub
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'restore'}
              onClick={() => setActiveTab('restore')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors ${
                activeTab === 'restore'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <span>2. Restore</span>
              {tokenCount > 0 && (
                <span className="rounded bg-[#F1F5F9] px-1.5 font-mono text-[10.5px] text-[#475569]">
                  {tokenCount.toLocaleString()}
                </span>
              )}
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {installPrompt && !isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#0F172A] sm:inline-flex"
              >
                <Download className="h-3.5 w-3.5" />
                Install App
              </button>
            )}

            <button
              type="button"
              onClick={handleRefreshApp}
              disabled={refreshingApp}
              title="Check for updates & refresh app"
              aria-label="Check for updates and refresh app"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-[#475569] transition-colors hover:border-[#0F172A] hover:text-[#0F172A] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingApp ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setLicenseModalOpen(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                isPro
                  ? 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0F172A]'
                  : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{isPro ? formatTierName(license.tier) : 'Unlock Pro'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher Row */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 md:hidden">
          <div
            className="grid grid-cols-2 rounded-lg border border-[#E2E8F0] bg-white p-0.5 text-[12.5px]"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scrub'}
              onClick={() => setActiveTab('scrub')}
              className={`cursor-pointer rounded-md py-1.5 font-medium transition-colors ${
                activeTab === 'scrub'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              1. Scrub
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'restore'}
              onClick={() => setActiveTab('restore')}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 font-medium transition-colors ${
                activeTab === 'restore'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <span>2. Restore</span>
              {tokenCount > 0 && (
                <span
                  className={`rounded px-1.5 font-mono text-[10.5px] ${
                    activeTab === 'restore'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {tokenCount.toLocaleString()}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-center text-[13px] text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* Main Content */}
      {activeTab === 'scrub' ? (
        <div className="grid w-full flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Mobile Collapsible Settings Toggle */}
          <div className="border-b border-[#E2E8F0] bg-white px-4 py-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSettingsOpen((v) => !v)}
              aria-expanded={mobileSettingsOpen}
              className="flex w-full cursor-pointer items-center justify-between text-[13px] font-medium text-[#0F172A]"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#0F766E]" />
                Scrubbing settings &amp; rules
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#64748B] transition-transform ${
                  mobileSettingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Left Settings Sidebar */}
          <aside
            className={`${
              mobileSettingsOpen ? 'flex' : 'hidden'
            } flex-col justify-between border-b border-[#E2E8F0] bg-white p-5 lg:flex lg:border-b-0 lg:border-r`}
          >
            <div>
            {/* Mode */}
            <div>
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                Replacement mode
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-1 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => setMode('token')}
                  className={`cursor-pointer rounded py-1.5 font-medium transition-colors ${
                    mode === 'token'
                      ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Tokens
                </button>
                <button
                  type="button"
                  onClick={() => setMode('redact')}
                  className={`cursor-pointer rounded py-1.5 font-medium transition-colors ${
                    mode === 'redact'
                      ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Redact
                </button>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#64748B]">
                {mode === 'token'
                  ? 'Replaces with [ORG_1], [EMAIL_1] so you can restore AI output.'
                  : 'Replaces permanently with [REDACTED].'}
              </p>
            </div>

            {/* Pattern Detectors */}
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Auto-detect patterns
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAddingPattern((v) => !v);
                    setNewPatternError(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11.5px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A]"
                >
                  <Plus className="h-3 w-3" />
                  {addingPattern ? 'Cancel' : 'Add'}
                </button>
              </div>

              {addingPattern && (
                <form
                  onSubmit={handleAddCustomPattern}
                  className="mt-3 space-y-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                >
                  <input
                    type="text"
                    value={newPatternName}
                    onChange={(e) => setNewPatternName(e.target.value)}
                    placeholder="Field name (e.g. Employee ID)"
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                    autoFocus
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newPatternPrefix}
                      onChange={(e) => setNewPatternPrefix(e.target.value)}
                      placeholder="Tag (EMP_ID)"
                      className="w-24 rounded border border-[#CBD5E1] bg-white px-2 py-1.5 font-mono text-[11.5px] uppercase text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                    />
                    <div className="grid flex-1 grid-cols-2 rounded border border-[#CBD5E1] bg-white p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setNewPatternKind('simple')}
                        className={`cursor-pointer rounded py-1 font-medium ${
                          newPatternKind === 'simple'
                            ? 'bg-[#0F172A] text-[#F8FAFC]'
                            : 'text-[#475569]'
                        }`}
                      >
                        Simple
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewPatternKind('regex')}
                        className={`cursor-pointer rounded py-1 font-medium ${
                          newPatternKind === 'regex'
                            ? 'bg-[#0F172A] text-[#F8FAFC]'
                            : 'text-[#475569]'
                        }`}
                      >
                        Regex
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={newPatternValue}
                    onChange={(e) => setNewPatternValue(e.target.value)}
                    placeholder={
                      newPatternKind === 'simple' ? 'EMP-#### or CA-@@@-#####' : '\\bEMP-\\d{4}\\b'
                    }
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  />
                  <p className="font-mono text-[10.5px] leading-snug text-[#64748B]">
                    {newPatternKind === 'simple'
                      ? '# = digit, @ = letter, * = letter/digit'
                      : 'Standard JS regular expression'}
                  </p>
                  {newPatternError && (
                    <p className="text-[11.5px] text-[#B91C1C]">{newPatternError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded bg-[#0F172A] py-1.5 text-[12px] font-medium text-[#F8FAFC] hover:bg-[#1E293B]"
                  >
                    Save pattern
                  </button>
                </form>
              )}

              <div className="mt-3 space-y-2">
                {PATTERN_DEFINITIONS.map((def) => (
                  <label
                    key={def.id}
                    className="flex cursor-pointer items-center justify-between text-[13px] text-[#334155]"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={enabledPatterns[def.id]}
                        onChange={(e) =>
                          setEnabledPatterns((prev) => ({
                            ...prev,
                            [def.id]: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#0F172A]"
                      />
                      <span>{def.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#94A3B8]">[{def.prefix}]</span>
                  </label>
                ))}

                {customPatterns.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex items-center justify-between gap-2 text-[13px] text-[#334155]"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={cp.enabled}
                        onChange={(e) =>
                          setCustomPatterns((prev) =>
                            prev.map((item) =>
                              item.id === cp.id ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                        className="h-3.5 w-3.5 shrink-0 accent-[#0F172A]"
                      />
                      <span className="truncate" title={`${cp.name} (${cp.pattern})`}>
                        {cp.name}
                      </span>
                    </label>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[11px] text-[#64748B]">[{cp.prefix}]</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomPatterns((prev) => prev.filter((item) => item.id !== cp.id))
                        }
                        className="cursor-pointer text-[#94A3B8] hover:text-[#0F172A]"
                        aria-label={`Remove ${cp.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Terms */}
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Custom words
                </span>
                {!isPro && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#64748B]">
                    <Lock className="h-3 w-3" /> Pro
                  </span>
                )}
              </div>

              <form onSubmit={handleAddCustomRule} className="mt-2.5 space-y-2">
                <input
                  type="text"
                  value={newRuleTerm}
                  onChange={(e) => setNewRuleTerm(e.target.value)}
                  placeholder="Client or project nameâ€¦"
                  className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
                <div className="flex gap-1.5">
                  <select
                    value={newRuleLabel}
                    onChange={(e) => setNewRuleLabel(e.target.value)}
                    className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1.5 font-mono text-[11.5px] text-[#334155] focus:border-[#0F172A] focus:outline-none"
                  >
                    <option value="ORG">ORG</option>
                    <option value="CLIENT">CLIENT</option>
                    <option value="PERSON">PERSON</option>
                    <option value="PROJECT">PROJECT</option>
                    <option value="CUSTOM">CUSTOM</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#0F172A]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add rule
                  </button>
                </div>
              </form>

              {customRules.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {customRules.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[12px]"
                    >
                      <span className="truncate text-[#0F172A]">{rule.term}</span>
                      <span className="ml-2 flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[10.5px] text-[#64748B]">
                          [{rule.label}]
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomRules((prev) => prev.filter((r) => r.id !== rule.id))
                          }
                          className="cursor-pointer text-[#94A3B8] hover:text-[#0F172A]"
                          aria-label={`Remove ${rule.term}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Team Preset Import/Export */}
              <div className="mt-3 flex items-center gap-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={handleExportRules}
                  className="cursor-pointer text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                >
                  Export rules
                </button>
                <span className="text-[#CBD5E1]">Â·</span>
                <button
                  type="button"
                  onClick={() =>
                    isTeam ? rulesImportRef.current?.click() : setLicenseModalOpen(true)
                  }
                  className="cursor-pointer text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                >
                  Import rules
                </button>
                <input
                  ref={rulesImportRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportRules(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>
            </div>

            <div className="mt-8 flex items-center gap-3 border-t border-[#E2E8F0] pt-4 text-[11.5px] text-[#64748B]">
              <Link to="/terms" className="hover:text-[#0F172A]">
                Terms &amp; Limits
              </Link>
              <span>Â·</span>
              <Link to="/privacy" className="hover:text-[#0F172A]">
                Privacy
              </Link>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <section className="flex min-w-0 flex-col p-5 sm:p-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.xlsx,.xls,.txt,.json,.md"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
                e.target.value = '';
              }}
            />

            {!payload ? (
              /* Empty Dropzone */
              <div className="flex flex-1 flex-col items-center justify-center py-10">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (isPro) setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (!isPro) {
                      setLicenseModalOpen(true);
                      return;
                    }
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  className={`w-full max-w-xl rounded-lg border border-dashed p-10 text-center transition-colors ${
                    dragActive
                      ? 'border-[#0F172A] bg-white'
                      : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <Upload className="mx-auto h-6 w-6 text-[#475569]" />
                  <h1 className="mt-4 text-[17px] font-semibold text-[#0F172A]">
                    {isPro
                      ? 'Drop a CSV, Excel, or text file here'
                      : 'Try Redakt locally in your browser'}
                  </h1>
                  <p className="mt-1.5 text-[13.5px] text-[#475569]">
                    {isPro
                      ? 'Processed locally in your browser memory. Nothing is uploaded.'
                      : 'Use a sample dataset below or paste text to test. Activate a license to upload your own files.'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        isPro ? fileInputRef.current?.click() : setLicenseModalOpen(true)
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-[#F8FAFC] hover:bg-[#1E293B]"
                    >
                      {isPro ? (
                        <FileSpreadsheet className="h-4 w-4" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {isPro ? 'Choose file' : 'Upload own file (Pro)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStartPlainText}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#0F172A] hover:border-[#94A3B8]"
                    >
                      <FileText className="h-4 w-4" />
                      Paste raw text
                    </button>
                  </div>
                </div>

                {/* Sample Datasets Picker (only shown before a file is loaded) */}
                <div className="mt-6 w-full max-w-xl rounded-lg border border-[#E2E8F0] bg-white">
                  <div className="border-b border-[#E2E8F0] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                    Or try a sample CSV (1,000 rows each)
                  </div>
                  <div className="divide-y divide-[#F1F5F9]">
                    {SAMPLE_DATASETS.map((ds) => (
                      <div
                        key={ds.id}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0F172A]">
                            {ds.title}
                          </div>
                          <div className="mt-0.5 font-mono text-[11.5px] text-[#64748B]">
                            {ds.fileName} Â· {ds.rowsCount.toLocaleString()} rows Â· {ds.columnsCount}{' '}
                            cols
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyPayload(ds.generate())}
                          className="shrink-0 cursor-pointer rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-white"
                        >
                          Use
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : payload.kind === 'table' && tableResult ? (
              /* Table Scrubber View */
              <div className="flex flex-1 flex-col space-y-4">
                {/* Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[13px] font-medium text-[#0F172A]">
                      {payload.fileName}
                    </span>
                    <span className="text-[#CBD5E1]">Â·</span>
                    <span className="font-mono text-[12px] text-[#64748B]">
                      {tableResult.stats.processedRows}
                      {tableResult.stats.truncated ? ` / ${tableResult.stats.totalRows}` : ''} rows
                    </span>
                    <span className="text-[#CBD5E1]">Â·</span>
                    <span className="font-mono text-[12px] text-[#475569]">
                      {tableResult.stats.cellsScrubbed} cells scrubbed
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px]">
                      <button
                        type="button"
                        onClick={() => setTableView('scrubbed')}
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                          tableView === 'scrubbed'
                            ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-[#475569]'
                        }`}
                      >
                        Scrubbed
                      </button>
                      <button
                        type="button"
                        onClick={() => setTableView('original')}
                        className={`cursor-pointer rounded px-2.5 py-1 font-medium ${
                          tableView === 'original'
                            ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-[#475569]'
                        }`}
                      >
                        Original
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        triggerCopy(
                          tableToCsvString(tableResult.headers, tableResult.scrubbedRows),
                          'csv-copy'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12.5px] font-medium text-[#F8FAFC] hover:bg-[#1E293B]"
                    >
                      {copiedId === 'csv-copy' ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied CSV
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy CSV
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHasExported(true);
                        downloadTextFile(
                          tableToCsvString(tableResult.headers, tableResult.scrubbedRows),
                          payload.fileName.replace(/\.(csv|xlsx|xls)$/i, '') + '_scrubbed.csv',
                          'text/csv;charset=utf-8'
                        );
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#94A3B8]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      .csv
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isPro) {
                          setLicenseModalOpen(true);
                          return;
                        }
                        setHasExported(true);
                        exportXlsxFile(
                          tableResult.headers,
                          tableResult.scrubbedRows,
                          payload.fileName
                        );
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#94A3B8]"
                    >
                      {!isPro && <Lock className="h-3 w-3 text-[#64748B]" />}
                      .xlsx
                    </button>

                    <button
                      type="button"
                      onClick={() => setPayload(null)}
                      className="cursor-pointer rounded-md px-2 py-1.5 text-[12.5px] text-[#64748B] hover:text-[#0F172A]"
                      title="Clear file"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Free Tier Truncation Notice */}
                {tableResult.stats.truncated && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px]">
                    <span className="text-[#334155]">
                      Free tier scrubbed the first <strong>{FREE_MAX_ROWS}</strong> of{' '}
                      <strong>{tableResult.stats.totalRows}</strong> rows.
                    </span>
                    <button
                      type="button"
                      onClick={() => setLicenseModalOpen(true)}
                      className="cursor-pointer font-medium text-[#0F172A] underline underline-offset-4"
                    >
                      Unlock unlimited rows ({SITE_CONFIG.pricing.solo.price} once)
                    </button>
                  </div>
                )}

                {/* Column Toggle Strip */}
                <div className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                      Click columns to mask / unmask
                    </span>
                    <div className="flex items-center gap-3 text-[12px]">
                      {tokenCount > 0 && mode === 'token' && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadTextFile(
                              JSON.stringify(activeTokenMap, null, 2),
                              'redakt_session_key.json',
                              'application/json'
                            )
                          }
                          className="cursor-pointer text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                        >
                          Save keyfile (.json)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleDownloadSummary}
                        className="inline-flex cursor-pointer items-center gap-1 text-[#475569] underline underline-offset-4 hover:text-[#0F172A]"
                      >
                        {!isTeam && <Lock className="h-3 w-3" />}
                        Summary log
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {payload.headers.map((header, idx) => {
                      const masked = !!maskedColumns[idx];
                      return (
                        <button
                          key={`${header}-${idx}`}
                          type="button"
                          onClick={() => {
                            const nextMasked = !maskedColumns[idx];
                            setMaskedColumns((prev) => ({
                              ...prev,
                              [idx]: nextMasked,
                            }));
                            setUnmaskedColumns((prev) => ({
                              ...prev,
                              [idx]: !nextMasked,
                            }));
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[12px] transition-colors ${
                            masked
                              ? 'border-[#0F172A] bg-[#0F172A] text-[#F8FAFC]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#94A3B8]'
                          }`}
                        >
                          <span>{header}</span>
                          {masked && (
                            <span className="text-[10.5px] opacity-75">
                              â†’ [{columnPrefixes[idx] || 'DATA'}]
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Data Table */}
                <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
                  {tableResult.stats.processedRows > PREVIEW_MAX_ROWS && (
                    <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 font-mono text-[11.5px] text-[#475569]">
                      Previewing first {PREVIEW_MAX_ROWS} of{' '}
                      {tableResult.stats.processedRows.toLocaleString()} rows Â· Full scrubbed
                      dataset is included on Copy &amp; Download.
                    </div>
                  )}
                  <div className="max-h-[540px] flex-1 overflow-auto">
                    <table className="w-full border-collapse text-left text-[12.5px]">
                      <thead className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                        <tr>
                          <th className="w-10 px-3 py-2 font-mono text-[11px] font-medium text-[#94A3B8]">
                            #
                          </th>
                          {tableResult.headers.map((header, idx) => (
                            <th
                              key={`${header}-${idx}`}
                              className="whitespace-nowrap px-3.5 py-2 font-mono text-[11.5px] font-medium text-[#475569]"
                            >
                              {header}
                              {maskedColumns[idx] && tableView === 'scrubbed' && (
                                <span className="ml-1.5 text-[#0F172A]">Â· masked</span>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] font-mono">
                        {(tableView === 'scrubbed'
                          ? tableResult.scrubbedRows.slice(0, PREVIEW_MAX_ROWS)
                          : payload.rows.slice(
                              0,
                              Math.min(tableResult.stats.processedRows, PREVIEW_MAX_ROWS)
                            )
                        ).map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#F8FAFC]">
                            <td className="px-3 py-2 text-[11px] text-[#94A3B8]">{rIdx + 1}</td>
                            {row.map((cell, cIdx) => {
                              const isToken =
                                tableView === 'scrubbed' &&
                                /^\[[A-Z0-9_]+\]$/.test(cell.trim());
                              return (
                                <td key={cIdx} className="whitespace-nowrap px-3.5 py-2">
                                  {isToken ? (
                                    <span className="rounded border border-[#CBD5E1] bg-[#F1F5F9] px-1.5 py-0.5 text-[#0F172A]">
                                      {cell}
                                    </span>
                                  ) : (
                                    <span className="text-[#334155]">{cell}</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : payload.kind === 'text' && textResult ? (
              /* Plain Text Scrubber View */
              <div className="flex flex-1 flex-col space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[13px] font-medium text-[#0F172A]">
                      {payload.fileName}
                    </span>
                    <span className="text-[#CBD5E1]">Â·</span>
                    <span className="font-mono text-[12px] text-[#475569]">
                      {textResult.stats.replacementsCount} fields scrubbed
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerCopy(textResult.scrubbedText, 'text-copy')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12.5px] font-medium text-[#F8FAFC] hover:bg-[#1E293B]"
                    >
                      {copiedId === 'text-copy' ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy Clean Text
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHasExported(true);
                        downloadTextFile(
                          textResult.scrubbedText,
                          payload.fileName.replace(/\.txt$/i, '') + '_scrubbed.txt'
                        );
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#94A3B8]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      .txt
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayload(null)}
                      className="cursor-pointer rounded-md px-2 py-1.5 text-[12.5px] text-[#64748B] hover:text-[#0F172A]"
                      title="Back to upload"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {textResult.stats.truncated && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px]">
                    <span className="text-[#334155]">
                      Free tier scrubbed the first <strong>{FREE_MAX_CHARS}</strong> of{' '}
                      <strong>{textResult.stats.totalChars}</strong> characters.
                    </span>
                    <button
                      type="button"
                      onClick={() => setLicenseModalOpen(true)}
                      className="cursor-pointer font-medium text-[#0F172A] underline underline-offset-4"
                    >
                      Unlock unlimited text ({SITE_CONFIG.pricing.solo.price} once)
                    </button>
                  </div>
                )}

                <div className="grid flex-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white">
                    <div className="border-b border-[#E2E8F0] px-4 py-2.5 font-mono text-[11.5px] text-[#64748B]">
                      Original input
                    </div>
                    <textarea
                      value={payload.content}
                      onChange={(e) => {
                        setHasExported(false);
                        setPayload({
                          ...payload,
                          content: e.target.value,
                        });
                      }}
                      placeholder="Paste an email, invoice, support ticket, or contract snippet hereâ€¦"
                      className="min-h-[340px] flex-1 resize-none p-4 font-mono text-[13px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-2.5 font-mono text-[11.5px] text-[#64748B]">
                      <span>Scrubbed output (safe for AI)</span>
                      <span>{tokenCount} tokens</span>
                    </div>
                    <textarea
                      readOnly
                      value={textResult.scrubbedText}
                      placeholder="Scrubbed output will appear here liveâ€¦"
                      className="min-h-[340px] flex-1 resize-none bg-[#F8FAFC]/60 p-4 font-mono text-[13px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      ) : (
        /* Tab 2: Restore AI Output */
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-[#0F172A]">
                Restore AI Output
              </h1>
              <p className="mt-1 text-[13.5px] text-[#475569]">
                Paste the response from ChatGPT or Claude containing tokens like{' '}
                <span className="font-mono text-[12.5px] text-[#0F172A]">[ORG_1]</span> or{' '}
                <span className="font-mono text-[12.5px] text-[#0F172A]">[EMAIL_1]</span> to swap
                original values back locally.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[12px] text-[#64748B]">
                {tokenCount} active tokens
              </span>
              <button
                type="button"
                onClick={() => mapImportRef.current?.click()}
                className="cursor-pointer rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] hover:border-[#94A3B8]"
              >
                Load keyfile (.json)
              </button>
              <input
                ref={mapImportRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImportTokenMap(f);
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {!isPro ? (
            <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-white p-8 text-center">
              <Lock className="mx-auto h-5 w-5 text-[#475569]" />
              <h2 className="mt-3 text-[16px] font-semibold text-[#0F172A]">
                1-Click AI Restoration is a Pro feature
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-[#475569]">
                Unlock unlimited scrubbing, Excel export, custom word rules, and local AI response
                restoration with a one-time license key.
              </p>
              <button
                type="button"
                onClick={() => setLicenseModalOpen(true)}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-[#F8FAFC] hover:bg-[#1E293B]"
              >
                Activate License Key
              </button>
            </div>
          ) : (
            <div className="mt-6 grid flex-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white">
                <div className="border-b border-[#E2E8F0] px-4 py-2.5 font-mono text-[11.5px] text-[#64748B]">
                  Paste AI response (tokenized)
                </div>
                <textarea
                  value={aiResponseInput}
                  onChange={(e) => setAiResponseInput(e.target.value)}
                  placeholder="Example: Follow up with [ORG_1] at [EMAIL_1] regarding account [ACCT_1]â€¦"
                  className="min-h-[340px] flex-1 resize-none p-4 font-mono text-[13px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
              </div>

              <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-2.5">
                  <span className="font-mono text-[11.5px] text-[#64748B]">
                    Restored locally Â· {restoreResult.matchedCount} tokens matched
                  </span>
                  <button
                    type="button"
                    disabled={!restoreResult.restoredText}
                    onClick={() => triggerCopy(restoreResult.restoredText, 'restore-copy')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#0F172A] px-2.5 py-1 text-[12px] font-medium text-[#F8FAFC] hover:bg-[#1E293B] disabled:opacity-40"
                  >
                    {copiedId === 'restore-copy' ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  readOnly
                  value={restoreResult.restoredText}
                  placeholder="Restored text with original names and accounts will appear hereâ€¦"
                  className="min-h-[340px] flex-1 resize-none bg-[#F8FAFC]/60 p-4 text-[13.5px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
              </div>
            </div>
          )}
        </main>
      )}

      <LicenseModal
        open={licenseModalOpen}
        onClose={() => setLicenseModalOpen(false)}
        license={license}
        onLicenseChange={setLicense}
        canInstallPwa={Boolean(installPrompt)}
        isPwaInstalled={isInstalled}
        onInstallPwa={handleInstallClick}
      />
    </div>
  );
}
