// Microsoft Excel (.xlsx) & OneDrive/SharePoint live sync, import, and export.
import {
  parseXlsxFallback,
  parseCsvFallback,
  buildXlsxBlobFallback,
} from './xlsxFallback.js';

export const EXCEL_HEADERS = [
  'ID',
  'Name',
  'Category',
  'Status',
  'Featured',
  'RareOrDonated',
  'TeacherHelp',
  'MaxQty',
  'ComingSoonNote',
  'Description',
  'IllustrationKey',
  'ImageURL',
];

function slugify(text) {
  return String(text || 'item')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Math.random().toString(36).slice(2, 7)}`;
}

function parseBool(val) {
  if (typeof val === 'boolean') return val;
  const s = String(val || '').trim().toLowerCase();
  return s === 'yes' || s === 'true' || s === '1' || s === 'y';
}

function normalizeCategory(val) {
  const s = String(val || '').trim().toLowerCase();
  if (s.startsWith('tool')) return 'Tools';
  if (s.startsWith('conn')) return 'Connectors';
  return 'Materials';
}

function normalizeStatus(val) {
  const s = String(val || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (s.includes('out') || s.includes('coming') || s === 'empty' || s === 'none') {
    return 'out_of_stock';
  }
  if (s.includes('low') || s.includes('rare') || s.includes('few') || s.includes('limit')) {
    return 'low_supply';
  }
  return 'in_stock';
}

function pickField(row, candidates) {
  const keys = Object.keys(row);
  for (const cand of candidates) {
    const target = cand.toLowerCase().replace(/[\s_-]+/g, '');
    const match = keys.find(
      (k) => k.toLowerCase().replace(/[\s_-]+/g, '') === target
    );
    if (match !== undefined && row[match] !== undefined && row[match] !== '') {
      return row[match];
    }
  }
  return '';
}

export function normalizeExcelRows(rows) {
  const items = [];
  const seenIds = new Set();

  for (const row of rows) {
    const name = String(pickField(row, ['Name', 'ItemName', 'Item', 'Title'])).trim();
    if (!name) continue;

    let id = String(pickField(row, ['ID', 'Slug'])).trim() || slugify(name);
    if (seenIds.has(id)) {
      id = `${id}-${seenIds.size + 1}`;
    }
    seenIds.add(id);

    const category = normalizeCategory(pickField(row, ['Category', 'Group', 'Shelf']));
    const status = normalizeStatus(pickField(row, ['Status', 'StockStatus', 'Availability']));
    const featured = parseBool(pickField(row, ['Featured', 'Spotlight']));
    const rareOrDonated =
      parseBool(pickField(row, ['RareOrDonated', 'Rare', 'Donated', 'Limited'])) ||
      status === 'low_supply';
    const teacherHelp = parseBool(pickField(row, ['TeacherHelp', 'Safety', 'AskTeacher']));

    const rawMax = parseInt(pickField(row, ['MaxQty', 'MaxQuantity', 'Limit']), 10);
    let maxQty = Number.isFinite(rawMax) && rawMax > 0 ? Math.min(rawMax, 5) : 5;
    if (rareOrDonated || status === 'low_supply') {
      maxQty = 1;
    } else if (teacherHelp && !Number.isFinite(rawMax)) {
      maxQty = 1;
    }

    const comingSoonNote = String(
      pickField(row, ['ComingSoonNote', 'ComingSoon', 'ETA', 'RestockNote'])
    ).trim();

    const description = String(
      pickField(row, ['Description', 'Tip', 'Notes'])
    ).trim();

    const illustrationKey =
      String(pickField(row, ['IllustrationKey', 'IconKey', 'Icon'])).trim() || id;
    const imageUrl = String(pickField(row, ['ImageURL', 'PhotoURL', 'Image'])).trim();

    items.push({
      id,
      name,
      category,
      status,
      featured,
      rareOrDonated,
      teacherHelp,
      maxQty,
      comingSoonNote,
      description,
      illustrationKey,
      imageUrl,
    });
  }

  return items;
}

export function catalogToExcelRows(items) {
  return items.map((item) => ({
    ID: item.id,
    Name: item.name,
    Category: item.category,
    Status:
      item.status === 'out_of_stock'
        ? 'Out of Stock'
        : item.status === 'low_supply'
          ? 'Low Supply'
          : 'In Stock',
    Featured: item.featured ? 'Yes' : 'No',
    RareOrDonated: item.rareOrDonated ? 'Yes' : 'No',
    TeacherHelp: item.teacherHelp ? 'Yes' : 'No',
    MaxQty: item.maxQty ?? (item.rareOrDonated ? 1 : 5),
    ComingSoonNote: item.comingSoonNote || '',
    Description: item.description || '',
    IllustrationKey: item.illustrationKey || item.id,
    ImageURL: item.imageUrl && !item.imageUrl.startsWith('data:') ? item.imageUrl : '',
  }));
}

export async function parseWorkbookBuffer(arrayBuffer, filename = 'inventory.xlsx') {
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.csv')) {
    const text = new TextDecoder('utf-8').decode(arrayBuffer);
    return normalizeExcelRows(parseCsvFallback(text));
  }

  // Prefer SheetJS if loaded online, otherwise fall back cleanly to built-in OpenXML parser
  if (typeof window !== 'undefined' && window.XLSX) {
    const wb = window.XLSX.read(arrayBuffer, { type: 'array' });
    const targetSheet = wb.SheetNames.includes('Inventory')
      ? wb.Sheets.Inventory
      : wb.Sheets[wb.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(targetSheet, { defval: '' });
    return normalizeExcelRows(rows);
  }

  const rows = await parseXlsxFallback(arrayBuffer);
  return normalizeExcelRows(rows);
}

export function exportCatalogToXlsx(items, filename = 'wonder-lab-inventory.xlsx') {
  const rows = catalogToExcelRows(items);

  if (typeof window !== 'undefined' && window.XLSX) {
    const ws = window.XLSX.utils.json_to_sheet(rows, { header: EXCEL_HEADERS });
    ws['!cols'] = [
      { wch: 22 },
      { wch: 22 },
      { wch: 14 },
      { wch: 15 },
      { wch: 10 },
      { wch: 15 },
      { wch: 13 },
      { wch: 9 },
      { wch: 24 },
      { wch: 44 },
      { wch: 22 },
      { wch: 36 },
    ];
    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    window.XLSX.writeFile(wb, filename);
    return;
  }

  const blob = buildXlsxBlobFallback(EXCEL_HEADERS, rows);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Convert common Microsoft OneDrive / SharePoint share links into downloadable URLs
export function isMicrosoftCloudUrl(rawUrl) {
  try {
    const host = new URL(String(rawUrl || '').trim()).hostname.toLowerCase();
    return (
      host.includes('sharepoint.com') ||
      host.includes('onedrive.live.com') ||
      host === '1drv.ms' ||
      host.endsWith('.1drv.com')
    );
  } catch {
    return false;
  }
}

export function toMicrosoftDownloadUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return trimmed;
  }

  const host = parsed.hostname.toLowerCase();
  if (host.includes('sharepoint.com') || host.includes('onedrive.live.com')) {
    if (!parsed.searchParams.has('download')) {
      parsed.searchParams.set('download', '1');
    }
    return parsed.toString();
  }
  return trimmed;
}

// Resolve an item's ImageURL so OneDrive/SharePoint file share links load reliably in <img> tags
export function resolveItemImageUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) return '';

  if (isMicrosoftCloudUrl(trimmed)) {
    const dlUrl = toMicrosoftDownloadUrl(trimmed);
    const isHostedHttp =
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:');
    // When hosted on Netlify/Vercel, route through /api/excel-proxy to follow OneDrive redirects cleanly
    if (isHostedHttp && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return `/api/excel-proxy?url=${encodeURIComponent(dlUrl)}`;
    }
    return dlUrl;
  }
  return trimmed;
}

// Compress a picked/camera photo (e.g. from Mac OneDrive folder or iPad Photos) to a compact JPEG data URL
export function compressImageFileToDataUrl(file, maxSize = 480, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file could not be loaded as an image.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FAF6EE';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function fetchExcelFromShareUrl(shareUrl) {
  const downloadUrl = toMicrosoftDownloadUrl(shareUrl);
  if (!downloadUrl) {
    throw new Error('Please paste a Microsoft OneDrive or SharePoint link first.');
  }

  // First try serverless proxy (/api/excel-proxy) for CORS-free OneDrive/SharePoint access
  let response = null;
  let proxyFailed = false;
  try {
    const proxyRes = await fetch(
      `/api/excel-proxy?url=${encodeURIComponent(downloadUrl)}`,
      { cache: 'no-store' }
    );
    const contentType = proxyRes.headers.get('content-type') || '';
    if (proxyRes.ok && !contentType.includes('text/html')) {
      response = proxyRes;
    } else {
      proxyFailed = true;
    }
  } catch {
    proxyFailed = true;
  }

  // Fallback to direct fetch (works for public raw URLs or same-origin .xlsx files)
  if (!response) {
    try {
      const directRes = await fetch(downloadUrl, { cache: 'no-store' });
      if (!directRes.ok) {
        throw new Error(`HTTP ${directRes.status}`);
      }
      response = directRes;
    } catch (err) {
      const hint = proxyFailed
        ? 'Make sure the file is shared with "Anyone with the link can view" in OneDrive/SharePoint, and that the app is deployed on Netlify or Vercel (or use Import .xlsx below).'
        : 'Could not reach the spreadsheet link. Check your connection or use Import .xlsx below.';
      throw new Error(`Sync failed: ${err.message}. ${hint}`);
    }
  }

  const buffer = await response.arrayBuffer();
  const contentType = response.headers.get('content-type') || '';
  const isCsv =
    downloadUrl.toLowerCase().includes('.csv') || contentType.includes('text/csv');
  const items = await parseWorkbookBuffer(buffer, isCsv ? 'sheet.csv' : 'sheet.xlsx');

  if (!items.length) {
    throw new Error(
      'The spreadsheet loaded, but no valid rows were found. Make sure Row 1 has Name, Category, and Status headers.'
    );
  }
  return items;
}
