import { SensorRecord, ColumnMapping } from '../interfaces';

export const KNOWN_COLUMNS = new Set(['fecha', 'hora']);

const COLUMN_MAPPINGS: ColumnMapping[] = [
  { data_type: 'RHUM', regex: /humedad/i },
  { data_type: 'PURO', regex: /punto\s*rocio|punto\s*rocío/i },
  { data_type: 'RASO', regex: /radiacion\s*par|radiación\s*par/i },
  { data_type: 'TEMP', regex: /temperatura/i },
];

const BLOCK_REGEX = /\b(AG\d+|B\d+|BLQ\d+|SM\d+)\b/i;

export function detectDataType(columnName: string): string | null {
  for (const mapping of COLUMN_MAPPINGS) {
    if (mapping.regex.test(columnName)) {
      return mapping.data_type;
    }
  }
  return null;
}

export function extractBlockName(columnName: string): string | null {
  const match = columnName.match(BLOCK_REGEX);
  return match ? match[1].toUpperCase() : null;
}

export function formatFecha(fecha: any, hora: any): string {
  if (!fecha || !hora) return '';

  let dateStr: string;
  if (typeof fecha === 'object' && fecha instanceof Date) {
    dateStr = fecha.toISOString().split('T')[0];
  } else if (typeof fecha === 'number') {
    const excelEpoch = new Date(1899, 11, 30);
    const d = new Date(excelEpoch.getTime() + fecha * 86400000);
    dateStr = d.toISOString().split('T')[0];
  } else {
    dateStr = String(fecha).trim();
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      dateStr = parsed.toISOString().split('T')[0];
    }
  }

  let timeStr: string;
  if (typeof hora === 'object' && hora instanceof Date) {
    timeStr = hora.toTimeString().split(' ')[0];
  } else if (typeof hora === 'number') {
    const totalSeconds = Math.round(hora * 86400);
    const hh = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mm = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const ss = (totalSeconds % 60).toString().padStart(2, '0');
    timeStr = `${hh}:${mm}:${ss}`;
  } else {
    timeStr = String(hora).trim();
  }

  return `${dateStr} ${timeStr}`;
}

export function processRow(
  row: any[],
  headers: string[],
  fechaIdx: number,
  horaIdx: number
): SensorRecord[] {
  const records: SensorRecord[] = [];

  const rawFecha = row[fechaIdx];
  const rawHora = row[horaIdx];
  const dataDate = formatFecha(rawFecha, rawHora);
  if (!dataDate) return records;

  for (let colIdx = 0; colIdx < headers.length; colIdx++) {
    if (colIdx === fechaIdx || colIdx === horaIdx) continue;

    const headerName = headers[colIdx].trim();
    const headerLower = headerName.toLowerCase();

    if (KNOWN_COLUMNS.has(headerLower)) continue;

    const dataType = detectDataType(headerName);
    if (!dataType) continue;

    const blockName = extractBlockName(headerName);
    if (!blockName) continue;

    const rawValue = row[colIdx];
    const value = (rawValue === null || rawValue === undefined || rawValue === '') ? 0 : parseFloat(rawValue);
    if (isNaN(value)) continue;

    records.push({
      fecha_inicio: dataDate,
      fecha_fin: dataDate,
      block_name: blockName,
      data_type: dataType,
      value,
    });
  }

  return records;
}
