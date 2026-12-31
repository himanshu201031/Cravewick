import qrData from '../data/qrTables.json';

export interface QrTable {
  id: string;
  label: string;
  shortCode: string;
  wing: string;
  wingLabel: string;
  feature: string;
}

/** Public site address encoded in every QR code. */
export const SITE_URL: string = qrData.siteUrl;

export const QR_TABLES: QrTable[] = qrData.tables.map((t) => ({
  ...t,
  wingLabel: qrData.wings.find((w) => w.id === t.wing)?.label ?? t.wing,
}));

/** QR code for one table: opens the menu with the table already known. */
export function tableQrUrl(id: string): string {
  return `${SITE_URL}?table=${encodeURIComponent(id)}#menu`;
}

export function tableQrImagePath(id: string): string {
  return `/qr/table-${id}.png`;
}

/** General QR code: opens the menu with no table selected. */
export const GENERAL_QR_URL = `${SITE_URL}#menu`;

export function generalQrImagePath(): string {
  return '/qr/general.png';
}

export function findQrTable(id: string | null | undefined): QrTable | null {
  if (!id) return null;
  const clean = id.trim().toUpperCase();
  return QR_TABLES.find((t) => t.id === clean) ?? null;
}

/** Read `?table=T4` from a query string. Returns a valid table id or null. */
export function parseTableFromSearch(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    return findQrTable(params.get('table'))?.id ?? null;
  } catch {
    return null;
  }
}
