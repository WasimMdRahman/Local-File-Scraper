import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export type ParsedPayload =
  | {
      kind: 'table';
      fileName: string;
      headers: string[];
      rows: string[][];
    }
  | {
      kind: 'text';
      fileName: string;
      content: string;
    };

export async function parseUploadedFile(file: File): Promise<ParsedPayload> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const text = await file.text();
    return parseCsvString(text, file.name);
  }

  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('Workbook contains no sheets.');
    }
    const sheet = workbook.Sheets[firstSheetName];
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      raw: false,
    });

    if (matrix.length === 0) {
      throw new Error('Spreadsheet is empty.');
    }

    const headers = (matrix[0] ?? []).map((cell, idx) => {
      const text = String(cell ?? '').trim();
      return text || `Column ${idx + 1}`;
    });

    const rows = matrix
      .slice(1)
      .filter((r) => r.some((cell) => String(cell ?? '').trim() !== ''))
      .map((r) => headers.map((_, i) => String(r[i] ?? '')));

    return {
      kind: 'table',
      fileName: file.name,
      headers,
      rows,
    };
  }

  const content = await file.text();
  return {
    kind: 'text',
    fileName: file.name,
    content,
  };
}

export function parseCsvString(csvText: string, fileName = 'pasted.csv'): ParsedPayload {
  const result = Papa.parse<string[]>(csvText.trim(), {
    skipEmptyLines: true,
  });

  if (!result.data || result.data.length === 0) {
    throw new Error('CSV appears to be empty.');
  }

  const headers = result.data[0].map((h, i) => h.trim() || `Column ${i + 1}`);
  const rows = result.data.slice(1).map((r) => headers.map((_, i) => r[i] ?? ''));

  return {
    kind: 'table',
    fileName,
    headers,
    rows,
  };
}

export function tableToCsvString(headers: string[], rows: string[][]): string {
  return Papa.unparse({
    fields: headers,
    data: rows,
  });
}

export function downloadTextFile(
  content: string,
  fileName: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportXlsxFile(headers: string[], rows: string[][], baseName: string): void {
  const aoa = [headers, ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Scrubbed');
  const outName = baseName.replace(/\.(csv|xlsx|xls|txt)$/i, '') + '_scrubbed.xlsx';
  XLSX.writeFile(workbook, outName);
}
