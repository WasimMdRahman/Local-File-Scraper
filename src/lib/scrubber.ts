export type RedactionMode = 'token' | 'redact';

export type PatternId = 'email' | 'phone' | 'card' | 'iban' | 'ssn' | 'ip';

export interface CustomRule {
  id: string;
  term: string;
  label: string;
}

export type CustomPatternKind = 'simple' | 'regex';

export interface CustomPattern {
  id: string;
  name: string;
  prefix: string;
  kind: CustomPatternKind;
  pattern: string;
  enabled: boolean;
}

/**
 * Compiles a user-defined simple template or raw regex into a safe global RegExp.
 * Simple template tokens:
 *   # -> digit (\d)
 *   @ -> letter ([A-Za-z])
 *   * -> alphanumeric ([A-Za-z0-9])
 */
export function compileCustomPattern(
  kind: CustomPatternKind,
  rawPattern: string
): { regex: RegExp; error?: undefined } | { regex?: undefined; error: string } {
  const trimmed = rawPattern.trim();
  if (!trimmed) {
    return { error: 'Enter a pattern.' };
  }

  let source: string;
  if (kind === 'simple') {
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    source = escaped
      .replace(/#/g, '\\d')
      .replace(/@/g, '[A-Za-z]')
      .replace(/\\\*/g, '[A-Za-z0-9]');
  } else {
    source = trimmed;
  }

  try {
    const regex = new RegExp(source, 'g');
    // Guard against patterns that match empty strings (would loop or corrupt output)
    if (regex.test('')) {
      return { error: 'Pattern cannot match empty text.' };
    }
    regex.lastIndex = 0;
    return { regex };
  } catch {
    return { error: 'Invalid regular expression syntax.' };
  }
}

export interface PatternDefinition {
  id: PatternId;
  label: string;
  prefix: string;
  regex: RegExp;
}

export const PATTERN_DEFINITIONS: PatternDefinition[] = [
  {
    id: 'email',
    label: 'Emails',
    prefix: 'EMAIL',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    id: 'iban',
    label: 'IBAN / Account IDs',
    prefix: 'ACCT',
    regex: /\b[A-Z]{2}\d{2}(?:[\s-]?[A-Z0-9]{4}){2,6}(?:[\s-]?[A-Z0-9]{1,4})?\b/g,
  },
  {
    id: 'card',
    label: 'Card numbers',
    prefix: 'CARD',
    regex: /\b(?:\d[ -]*?){13,16}\b/g,
  },
  {
    id: 'ssn',
    label: 'SSN / Tax IDs',
    prefix: 'ID',
    regex: /\b\d{3}-\d{2}-\d{4}\b/g,
  },
  {
    id: 'phone',
    label: 'Phone numbers',
    prefix: 'PHONE',
    regex: /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]\d{3,4}[\s.-]\d{3,4}(?!\w)/g,
  },
  {
    id: 'ip',
    label: 'IP addresses',
    prefix: 'IP',
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
  },
];

export const DEFAULT_ENABLED_PATTERNS: Record<PatternId, boolean> = {
  email: true,
  iban: true,
  card: true,
  ssn: true,
  phone: true,
  ip: false,
};

interface HeaderRule {
  keywords: string[];
  prefix: string;
}

const HEADER_RULES: HeaderRule[] = [
  { keywords: ['email', 'e-mail', 'e_mail', 'mail'], prefix: 'EMAIL' },
  { keywords: ['phone', 'mobile', 'tel', 'cell', 'fax'], prefix: 'PHONE' },
  {
    keywords: ['company', 'org', 'organization', 'organisation', 'client', 'vendor', 'merchant', 'employer', 'firm'],
    prefix: 'ORG',
  },
  {
    keywords: [
      'name',
      'first_name',
      'last_name',
      'fullname',
      'customer',
      'employee',
      'person',
      'contact',
      'owner',
      'patient',
      'recipient',
      'manager',
      'supervisor',
      'reporting_to',
    ],
    prefix: 'PERSON',
  },
  { keywords: ['iban', 'account', 'acct', 'routing', 'swift', 'bic', 'bank'], prefix: 'ACCT' },
  {
    keywords: [
      'ssn',
      'sin',
      'nin',
      'tax',
      'tin',
      'ein',
      'pan',
      'aadhaar',
      'passport',
      'national_id',
      'employee_id',
      'emp_id',
      'license_no',
      'license_num',
      'license_number',
      'licence_no',
      'reg_no',
      'registration_no',
      'badge_no',
    ],
    prefix: 'ID',
  },
  { keywords: ['blood_group', 'blood_type', 'blood', 'medical', 'health'], prefix: 'HEALTH' },
  { keywords: ['dob', 'date_of_birth', 'birth_date', 'birthday'], prefix: 'DOB' },
  { keywords: ['address', 'street', 'addr', 'city', 'zip', 'postal'], prefix: 'ADDR' },
  { keywords: ['card', 'cc_num', 'credit_card'], prefix: 'CARD' },
];

const HEADER_EXCLUSIONS = ['license_title', 'license_expiry', 'license_type', 'employment_type'];

export function detectColumnSensitivity(header: string): {
  flagged: boolean;
  prefix: string;
} {
  const normalized = header.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  if (!normalized) return { flagged: false, prefix: 'DATA' };
  if (HEADER_EXCLUSIONS.includes(normalized)) return { flagged: false, prefix: 'DATA' };

  // Prefer ID match when header explicitly ends with _id or _no
  if (/(^|_)(id|no|num|number)$/.test(normalized)) {
    const idRule = HEADER_RULES.find((r) => r.prefix === 'ID');
    if (idRule) {
      for (const kw of idRule.keywords) {
        if (normalized === kw || normalized.includes(kw)) {
          return { flagged: true, prefix: 'ID' };
        }
      }
    }
  }

  for (const rule of HEADER_RULES) {
    for (const kw of rule.keywords) {
      if (normalized === kw || normalized.includes(kw)) {
        return { flagged: true, prefix: rule.prefix };
      }
    }
  }
  return { flagged: false, prefix: 'DATA' };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class TokenRegistry {
  private originalToToken = new Map<string, string>();
  private tokenToOriginal: Record<string, string> = {};
  private counters = new Map<string, number>();
  private countsByPrefix: Record<string, number> = {};

  getToken(prefix: string, rawValue: string, mode: RedactionMode): string {
    const clean = rawValue.trim();
    if (!clean) return rawValue;

    const upperPrefix = prefix.toUpperCase().replace(/[^A-Z0-9_]/g, '') || 'DATA';
    this.countsByPrefix[upperPrefix] = (this.countsByPrefix[upperPrefix] ?? 0) + 1;

    if (mode === 'redact') {
      return '[REDACTED]';
    }

    const cacheKey = `${upperPrefix}::${clean}`;
    const existing = this.originalToToken.get(cacheKey);
    if (existing) return existing;

    const nextIndex = (this.counters.get(upperPrefix) ?? 0) + 1;
    this.counters.set(upperPrefix, nextIndex);
    const token = `[${upperPrefix}_${nextIndex}]`;

    this.originalToToken.set(cacheKey, token);
    this.tokenToOriginal[token] = clean;
    return token;
  }

  getMap(): Record<string, string> {
    return { ...this.tokenToOriginal };
  }

  getCounts(): Record<string, number> {
    return { ...this.countsByPrefix };
  }
}

function scrubStringValue(
  input: string,
  registry: TokenRegistry,
  enabledPatterns: Record<PatternId, boolean>,
  customPatterns: CustomPattern[],
  customRules: CustomRule[],
  mode: RedactionMode
): { value: string; changed: boolean } {
  let result = input;
  let changed = false;

  // 1. Custom exact-word rules first (longest term first to prevent partial overlaps)
  const sortedRules = [...customRules]
    .filter((r) => r.term.trim().length > 0)
    .sort((a, b) => b.term.trim().length - a.term.trim().length);

  for (const rule of sortedRules) {
    const escaped = escapeRegExp(rule.term.trim());
    const regex = new RegExp(escaped, 'gi');
    result = result.replace(regex, (match) => {
      changed = true;
      return registry.getToken(rule.label || 'CUSTOM', match, mode);
    });
  }

  // 2. User-added custom auto-detect patterns
  for (const cp of customPatterns) {
    if (!cp.enabled) continue;
    const compiled = compileCustomPattern(cp.kind, cp.pattern);
    if (!compiled.regex) continue;
    result = result.replace(compiled.regex, (match) => {
      if (!match || (match.startsWith('[') && match.endsWith(']'))) return match;
      changed = true;
      return registry.getToken(cp.prefix || 'CUSTOM', match, mode);
    });
  }

  // 3. Built-in regex patterns
  for (const def of PATTERN_DEFINITIONS) {
    if (!enabledPatterns[def.id]) continue;
    def.regex.lastIndex = 0;
    result = result.replace(def.regex, (match) => {
      // Avoid double-wrapping already created tokens
      if (match.startsWith('[') && match.endsWith(']')) return match;
      changed = true;
      return registry.getToken(def.prefix, match, mode);
    });
  }

  return { value: result, changed };
}

export interface TableScrubResult {
  headers: string[];
  scrubbedRows: string[][];
  tokenMap: Record<string, string>;
  stats: {
    totalRows: number;
    processedRows: number;
    truncated: boolean;
    cellsScrubbed: number;
    countsByType: Record<string, number>;
  };
}

export function scrubTable(params: {
  headers: string[];
  rows: string[][];
  maskedColumns: Record<number, boolean>;
  unmaskedColumns?: Record<number, boolean>;
  columnPrefixes: Record<number, string>;
  enabledPatterns: Record<PatternId, boolean>;
  customPatterns?: CustomPattern[];
  customRules: CustomRule[];
  mode: RedactionMode;
  maxRows?: number;
}): TableScrubResult {
  const {
    headers,
    rows,
    maskedColumns,
    unmaskedColumns,
    columnPrefixes,
    enabledPatterns,
    customPatterns = [],
    customRules,
    mode,
    maxRows,
  } = params;

  const registry = new TokenRegistry();
  const limit = maxRows !== undefined ? Math.min(rows.length, maxRows) : rows.length;
  const truncated = maxRows !== undefined && rows.length > maxRows;

  let cellsScrubbed = 0;
  const scrubbedRows: string[][] = [];

  for (let r = 0; r < limit; r++) {
    const row = rows[r];
    const nextRow: string[] = [];

    for (let c = 0; c < headers.length; c++) {
      const cell = row[c] ?? '';
      if (!cell.trim()) {
        nextRow.push(cell);
        continue;
      }

      if (maskedColumns[c]) {
        const prefix = columnPrefixes[c] || 'DATA';
        nextRow.push(registry.getToken(prefix, cell, mode));
        cellsScrubbed++;
      } else if (unmaskedColumns?.[c]) {
        // Explicitly unmasked by the user — do not re-mask via sidebar auto-detect
        nextRow.push(cell);
      } else {
        const res = scrubStringValue(
          cell,
          registry,
          enabledPatterns,
          customPatterns,
          customRules,
          mode
        );
        if (res.changed) cellsScrubbed++;
        nextRow.push(res.value);
      }
    }

    scrubbedRows.push(nextRow);
  }

  return {
    headers,
    scrubbedRows,
    tokenMap: registry.getMap(),
    stats: {
      totalRows: rows.length,
      processedRows: limit,
      truncated,
      cellsScrubbed,
      countsByType: registry.getCounts(),
    },
  };
}

export interface TextScrubResult {
  scrubbedText: string;
  tokenMap: Record<string, string>;
  stats: {
    totalChars: number;
    processedChars: number;
    truncated: boolean;
    replacementsCount: number;
    countsByType: Record<string, number>;
  };
}

export function scrubText(params: {
  text: string;
  enabledPatterns: Record<PatternId, boolean>;
  customPatterns?: CustomPattern[];
  customRules: CustomRule[];
  mode: RedactionMode;
  maxChars?: number;
}): TextScrubResult {
  const { text, enabledPatterns, customPatterns = [], customRules, mode, maxChars } = params;
  const registry = new TokenRegistry();

  const truncated = maxChars !== undefined && text.length > maxChars;
  const slice = truncated ? text.slice(0, maxChars) : text;

  const res = scrubStringValue(
    slice,
    registry,
    enabledPatterns,
    customPatterns,
    customRules,
    mode
  );
  const counts = registry.getCounts();
  const replacementsCount = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return {
    scrubbedText: res.value,
    tokenMap: registry.getMap(),
    stats: {
      totalChars: text.length,
      processedChars: slice.length,
      truncated,
      replacementsCount,
      countsByType: counts,
    },
  };
}

export function restoreText(
  input: string,
  tokenMap: Record<string, string>
): { restoredText: string; matchedCount: number } {
  if (!input || Object.keys(tokenMap).length === 0) {
    return { restoredText: input, matchedCount: 0 };
  }

  let matchedCount = 0;
  // O(n) single-pass scan with O(1) hash lookup — handles 100k+ tokens without regex limits
  const restoredText = input.replace(/\[[A-Z0-9_]+\]/g, (match) => {
    if (Object.prototype.hasOwnProperty.call(tokenMap, match)) {
      matchedCount++;
      return tokenMap[match];
    }
    return match;
  });

  return { restoredText, matchedCount };
}

export function generateRedactionSummary(params: {
  fileName: string;
  mode: RedactionMode;
  totalItems: number;
  processedItems: number;
  itemUnit: 'rows' | 'characters';
  countsByType: Record<string, number>;
}): string {
  const lines = [
    'REDAKT — LOCAL REDACTION SUMMARY',
    '================================',
    `Timestamp (UTC): ${new Date().toISOString()}`,
    `Source:          ${params.fileName}`,
    `Mode:            ${params.mode === 'token' ? 'Reversible Tokens' : 'Permanent Redaction'}`,
    `Processed:       ${params.processedItems} of ${params.totalItems} ${params.itemUnit}`,
    'Network upload:  0 bytes (100% client-side execution)',
    '',
    'Breakdown by category:',
  ];

  const entries = Object.entries(params.countsByType);
  if (entries.length === 0) {
    lines.push('  (No sensitive fields detected)');
  } else {
    for (const [category, count] of entries) {
      lines.push(`  - ${category}: ${count}`);
    }
  }

  lines.push('', 'Note: This summary intentionally omits all original sensitive values.');
  return lines.join('\n');
}

export const SAMPLE_CSV = `client_name,contact_email,phone,iban_account,balance_usd,status
Northwind Logistics Ltd,m.chen@northwind.co,+1 415-890-2314,DE89 3704 0044 0532,14200,Overdue (18d)
Harborview Medical Group,billing@harborview.org,+44 20 7946 0958,GB29 NWBK 6016 1331,8750,Due in 5d
David Alvarez,d.alvarez@gmail.com,+1 312-555-0194,US64 SVBK 0021 9841,3400,Paid
Kestrel Advisory Partners,ap@kestreladvisory.com,+31 20 555 0142,NL91 ABNA 0417 1643,22900,Overdue (4d)
Soraia Mendes,soraia@mendes-design.pt,+351 21 555 0199,PT50 0002 0123 1234,6100,Due in 12d`;
