const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = 'E:/Local File Scraper';
const iconB64 = fs.readFileSync(path.join(rootDir, 'public/pwa-192x192.png')).toString('base64');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Redakt — Quick-Start &amp; IT Security Guide</title>
  <style>
    @page {
      size: A4;
      margin: 11mm 14mm 11mm 14mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      font-size: 9pt;
      line-height: 1.44;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #0F172A;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .brand img {
      width: 30px;
      height: 30px;
      border-radius: 5px;
    }
    .brand-name {
      font-size: 14.5pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #0F172A;
    }
    .brand-sub {
      font-size: 8pt;
      color: #64748B;
      margin-top: 1px;
    }
    .doc-meta {
      text-align: right;
      font-size: 8pt;
      color: #475569;
      line-height: 1.35;
    }
    .doc-meta strong { color: #0F172A; }
    h1 {
      font-size: 15.5pt;
      margin: 0 0 4px 0;
      letter-spacing: -0.025em;
      color: #0F172A;
    }
    .lead {
      margin: 0 0 11px 0;
      font-size: 9.2pt;
      color: #475569;
    }
    h2 {
      font-size: 10.8pt;
      font-weight: 700;
      color: #0F172A;
      margin: 12px 0 6px 0;
      padding-bottom: 3px;
      border-bottom: 1px solid #E2E8F0;
      page-break-after: avoid;
    }
    h3 {
      font-size: 9.4pt;
      font-weight: 600;
      color: #0F172A;
      margin: 8px 0 4px 0;
      page-break-after: avoid;
    }
    p { margin: 0 0 6px 0; color: #334155; }
    ul, ol { margin: 3px 0 7px 0; padding-left: 17px; color: #334155; }
    li { margin-bottom: 3px; }
    code {
      font-family: Consolas, 'Courier New', monospace;
      font-size: 8.2pt;
      background: #F1F5F9;
      color: #0F172A;
      padding: 1px 4px;
      border-radius: 3px;
    }
    .token {
      font-family: Consolas, 'Courier New', monospace;
      font-size: 8pt;
      background: #F0FDFA;
      color: #0F766E;
      border: 1px solid #CCFBF1;
      padding: 0.5px 4px;
      border-radius: 3px;
      font-weight: 600;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 7px 0 10px 0;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 7px 0 10px 0;
    }
    .card {
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      border-radius: 7px;
      padding: 8px 10px;
      page-break-inside: avoid;
    }
    .card-title {
      font-size: 9pt;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 3px;
    }
    .card p {
      font-size: 8.4pt;
      margin: 0;
      color: #475569;
      line-height: 1.4;
    }
    .callout {
      border-left: 3px solid #0F766E;
      background: #F0FDFA;
      border-radius: 0 6px 6px 0;
      padding: 7px 10px;
      margin: 8px 0 10px 0;
      font-size: 8.6pt;
      color: #134E4A;
      page-break-inside: avoid;
    }
    .callout strong { color: #0F172A; }
    .warn-box {
      border: 1px solid #FDE68A;
      background: #FFFBEB;
      border-radius: 7px;
      padding: 8px 10px;
      margin: 7px 0 10px 0;
      font-size: 8.5pt;
      color: #78350F;
      page-break-inside: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0 10px 0;
      font-size: 8.4pt;
      page-break-inside: avoid;
    }
    th {
      text-align: left;
      background: #F8FAFC;
      color: #475569;
      font-weight: 600;
      padding: 5px 7px;
      border-bottom: 1.5px solid #CBD5E1;
      border-top: 1px solid #E2E8F0;
    }
    td {
      padding: 4.5px 7px;
      border-bottom: 1px solid #E2E8F0;
      color: #334155;
      vertical-align: top;
    }
    .page-break { page-break-before: always; }
    .footer-note {
      margin-top: 12px;
      padding-top: 8px;
      border-top: 1px solid #E2E8F0;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      color: #64748B;
    }
  </style>
</head>
<body>

  <!-- PAGE 1: Quick-Start Guide -->
  <div class="header">
    <div class="brand">
      <img src="data:image/png;base64,${iconB64}" alt="Redakt" />
      <div>
        <div class="brand-name">Redakt</div>
        <div class="brand-sub">Local PII Scrubber for CSV, Excel &amp; Plain Text</div>
      </div>
    </div>
    <div class="doc-meta">
      <div><strong>Quick-Start &amp; IT Security Guide</strong></div>
      <div>https://redakt.pro · contact@redakt.pro</div>
    </div>
  </div>

  <h1>Getting Started with Redakt</h1>
  <p class="lead">
    Redakt scrubs sensitive client information (names, emails, phone numbers, IBANs, card numbers, and custom terms)
    strictly inside your browser before you paste data into ChatGPT, Claude, or Gemini. Zero file bytes ever leave your computer.
  </p>

  <h2>1. Core 3-Step Workflow</h2>
  <div class="grid-3">
    <div class="card">
      <div class="card-title">Step 1: Load Data</div>
      <p>
        Open <code>redakt.pro/app</code> and drop a <strong>.csv</strong>, <strong>.xlsx</strong>, or <strong>.xls</strong> spreadsheet,
        or click <strong>Paste Plain Text</strong>. Sensitive columns and patterns are flagged automatically.
      </p>
    </div>
    <div class="card">
      <div class="card-title">Step 2: Review &amp; Scrub</div>
      <p>
        Inspect the live preview. Toggle columns on/off at the top, add custom client names in the left panel, then
        click <strong>Copy CSV</strong> or download a clean <code>.csv</code> / <code>.xlsx</code> file.
      </p>
    </div>
    <div class="card">
      <div class="card-title">Step 3: 1-Click Restore</div>
      <p>
        Run your prompt in ChatGPT, Claude, or Gemini using the scrubbed data. Paste the AI reply into the
        <strong>2. Restore</strong> tab to swap real names and IDs back in one click.
      </p>
    </div>
  </div>

  <div class="callout">
    <strong>Example:</strong> A scrubbed cell replaces <code>accounts@bramptonfreight.co.uk</code> with
    <span class="token">[EMAIL_1]</span> and <code>Brampton Freight Co.</code> with <span class="token">[ORG_1]</span>.
    When the AI replies about <span class="token">[ORG_1]</span>, Redakt restores the real name locally from tab memory.
  </div>

  <h2>2. Top Column Bar vs. Left Side Panel</h2>
  <p>Redakt separates whole-column masking from inline text scanning so you stay in full control:</p>
  <div class="grid-2">
    <div class="card">
      <div class="card-title">Top Bar: Click Columns to Mask / Unmask</div>
      <p>
        Hides or reveals <strong>entire spreadsheet columns</strong> in one click (such as <code>Full Name</code>,
        <code>Phone</code>, or <code>CTC</code>). Explicitly unmasking a column reveals its real values and prevents
        sidebar auto-detect patterns from re-masking that column.
      </p>
    </div>
    <div class="card">
      <div class="card-title">Left Panel: Mode, Patterns &amp; Custom Words</div>
      <p>
        Controls how Redakt scans <strong>pasted plain text</strong> and <strong>untouched free-text columns</strong>
        (such as <code>Notes</code> or <code>Comments</code>), plus Replacement Mode (<strong>Tokens</strong> vs.
        permanent <strong>Redact</strong>).
      </p>
    </div>
  </div>

  <h3>Left Side Panel Controls</h3>
  <ul>
    <li><strong>Replacement Mode:</strong> Choose <strong>Tokens</strong> (<span class="token">[ORG_1]</span>, reversible via <strong>2. Restore</strong>) or <strong>Redact</strong> (<code>[REDACTED]</code>, permanent).</li>
    <li><strong>Built-in Auto-Detect Patterns:</strong> Emails (<span class="token">[EMAIL]</span>), IBAN / Account IDs (<span class="token">[ACCT]</span>), Card numbers (<span class="token">[CARD]</span>), SSN / Tax IDs (<span class="token">[ID]</span>), Phone numbers (<span class="token">[PHONE]</span>), and optional IP addresses (<span class="token">[IP]</span>).</li>
    <li><strong>Custom Auto-Detect Patterns (<code>+ Add</code>):</strong> Teach Redakt company ID formats using Simple templates (<code>#</code> = digit, <code>@</code> = letter, <code>*</code> = alphanumeric, e.g. <code>EMP-#####</code>) or Regex mode (e.g. <code>\\b\\d{5,7}\\b</code>).</li>
    <li><strong>Custom Words (<code>+ Add rule</code>):</strong> Add exact client names, company names, or project codenames to replace them everywhere in your file — even inside free-text paragraphs.</li>
    <li><strong>Team Rule Presets &amp; Summary Log (Small Team &amp; above):</strong> Click <strong>Export rules</strong> to save custom words and patterns as a <code>.json</code> file for teammates to load via <strong>Import rules</strong>, and download a <code>redakt_summary_log.txt</code> report after scrubbing.</li>
  </ul>

  <h2>3. Activation, Offline Desktop App (PWA) &amp; Updates</h2>
  <ol>
    <li><strong>Activate License Key:</strong> After checkout, paste the license key emailed by Dodo Payments on <code>/welcome</code> (or click <strong>Unlock Pro</strong> in <code>/app</code>). Verification checks the key once online, then saves it locally in your browser.</li>
    <li><strong>Install Offline Desktop App:</strong> Click <strong>Install Offline Desktop App</strong> (or the Install icon in Chrome/Edge/Brave, or <strong>Share → Add to Dock</strong> in Safari). Once installed, Redakt launches directly into <code>/app</code> and works with Wi-Fi turned off.</li>
    <li><strong>Check for Updates:</strong> Click the refresh (<code>↻</code>) button next to your license badge while online to pull the latest app update immediately.</li>
    <li><strong>Optional Session Keyfile:</strong> Token maps live in temporary tab memory and clear on refresh/close. If you want to restore an AI reply later, click <strong>Save keyfile (.json)</strong> locally and import it in <strong>2. Restore</strong>.</li>
  </ol>

  <!-- PAGE 2: IT Security, Licensing & Limitations -->
  <div class="page-break"></div>

  <div class="header">
    <div class="brand">
      <img src="data:image/png;base64,${iconB64}" alt="Redakt" />
      <div>
        <div class="brand-name">Redakt</div>
        <div class="brand-sub">IT Security, Architecture &amp; Licensing Reference</div>
      </div>
    </div>
    <div class="doc-meta">
      <div><strong>Page 2 · Security &amp; Procurement</strong></div>
      <div>https://redakt.pro/security</div>
    </div>
  </div>

  <h2>4. Zero-Upload Architecture &amp; Network Verification</h2>
  <p>
    Redakt has <strong>no file-processing backend</strong>, no user accounts, no tracking cookies, and no third-party analytics.
    IT and security teams can verify this in 10 seconds by opening <strong>DevTools (F12) → Network tab</strong> or disconnecting
    Wi-Fi completely before loading and scrubbing a spreadsheet.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 30%;">Resource / Endpoint</th>
        <th style="width: 44%;">Purpose</th>
        <th style="width: 26%;">Client File Data Sent</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>redakt.pro</code> (static assets)</td>
        <td>Loads the HTML, JS, and CSS bundle into browser cache / offline PWA.</td>
        <td><strong>None (0 bytes)</strong></td>
      </tr>
      <tr>
        <td><code>POST /api/verify-license</code></td>
        <td>One-time online license key check during activation.</td>
        <td>License key string only (0 file bytes)</td>
      </tr>
      <tr>
        <td><code>fonts.googleapis.com</code></td>
        <td>Loads web typography on first visit (omitted in Enterprise air-gapped bundle).</td>
        <td><strong>None (0 bytes)</strong></td>
      </tr>
      <tr>
        <td>File parsing &amp; scrubbing</td>
        <td>Runs 100% locally in browser memory (works offline).</td>
        <td><strong>No network request</strong></td>
      </tr>
    </tbody>
  </table>

  <div class="callout">
    <strong>Do we need a Data Processing Agreement (DPA)?</strong> In most organizations, no DPA is required because
    Redakt never receives, transmits, or stores customer or employee personal data on remote servers.
  </div>

  <h2>5. One-Time Licensing Tiers &amp; Upgrades</h2>
  <p>
    All paid tiers are <strong>one-time purchases</strong> (no recurring subscriptions) processed by
    <strong>Dodo Payments</strong> (Merchant of Record, handling VAT/GST invoices automatically) with a
    <strong>14-day refund window</strong>.
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Plan</th>
        <th style="width: 14%;">Price</th>
        <th style="width: 20%;">Activations</th>
        <th style="width: 44%;">Key Capabilities</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Free Preview</strong></td>
        <td>$0</td>
        <td>No signup</td>
        <td>3 built-in sample CSVs (first 25 rows), pasted text up to 2,000 chars.</td>
      </tr>
      <tr>
        <td><strong>Solo</strong></td>
        <td>$25 once</td>
        <td>1 activation</td>
        <td>Unlimited rows/files, Excel (.xlsx)/CSV export, custom words &amp; patterns, 1-click Restore, offline PWA.</td>
      </tr>
      <tr>
        <td><strong>Small Team</strong></td>
        <td>$100 once</td>
        <td>Up to 5</td>
        <td>Everything in Solo + Export/Import shared rule presets, summary log, VAT/GST company invoice.</td>
      </tr>
      <tr>
        <td><strong>Team</strong></td>
        <td>$250 once</td>
        <td>Up to 15</td>
        <td>Everything in Small Team + single key for team-wide rollout &amp; direct email setup help.</td>
      </tr>
      <tr>
        <td><strong>Business</strong></td>
        <td>$600 once</td>
        <td>Up to 50</td>
        <td>Everything in Team for mid-size firms and multi-department rollouts.</td>
      </tr>
      <tr>
        <td><strong>Enterprise</strong></td>
        <td>$1,500 once</td>
        <td>Unlimited</td>
        <td>Unlimited seats + standalone air-gapped offline static bundle (<code>.zip</code>) for internal intranet hosting.</td>
      </tr>
    </tbody>
  </table>

  <p>
    <strong>Upgrading Later:</strong> Click your active license badge in <code>/app</code> → <strong>Upgrade Plan</strong>.
    Your previous payment is credited automatically at checkout so you only pay the difference. For formal PDF quotes,
    purchase orders, or Enterprise intranet bundle delivery, email <strong>contact@redakt.pro</strong>.
  </p>

  <h2>6. Known Limitations &amp; User Responsibility</h2>
  <div class="warn-box">
    <ul style="margin: 0; padding-left: 18px;">
      <li><strong>Not a legal compliance guarantee:</strong> Redakt is a deterministic local scrubbing tool. Always review flagged and unflagged columns before sharing files with AI services.</li>
      <li><strong>Free-text paragraphs:</strong> Structured patterns (emails, phones, IBANs, cards, SSNs, custom templates) are detected inline, but arbitrary human or company names buried in free-text notes require adding them under <strong>Custom Words</strong> or masking the column.</li>
      <li><strong>Supported formats:</strong> CSV, Excel (<code>.xlsx</code> / <code>.xls</code>), and plain text only (no PDF or image OCR in v1).</li>
    </ul>
  </div>

  <div class="footer-note">
    <span>© 2026 Redakt · Local PII Scrubber</span>
    <span>Support, Quotes &amp; Refunds: contact@redakt.pro · https://redakt.pro</span>
  </div>

</body>
</html>`;

fs.mkdirSync(path.join(rootDir, 'docs'), { recursive: true });
const htmlPath = path.join(rootDir, 'docs/redakt-guide.html');
const pdfPath = path.join(rootDir, 'docs/redakt-guide.pdf');
const publicPdfPath = path.join(rootDir, 'public/redakt-guide.pdf');
fs.writeFileSync(htmlPath, html, 'utf8');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
execFileSync(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfPath}`,
  `file:///${htmlPath.replace(/\\/g, '/')}`,
]);

const b64 = fs.readFileSync(pdfPath).toString('base64');
fs.writeFileSync(
  path.join(rootDir, 'worker/guide-data.ts'),
  `// Auto-generated from docs/redakt-guide.pdf — served ONLY to verified paid license holders via POST /api/guide\nexport const REDAKT_GUIDE_PDF_BASE64 = ${JSON.stringify(b64)};\n`,
  'utf8'
);
if (fs.existsSync(publicPdfPath)) {
  fs.unlinkSync(publicPdfPath);
}

const stats = fs.statSync(pdfPath);
console.log(`Generated private ${pdfPath} (${(stats.size / 1024).toFixed(1)} KB) and worker/guide-data.ts`);
