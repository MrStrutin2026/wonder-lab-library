// Shared rendering & domain helpers for Wonder Lab Library
import { getItemIllustrationSvg, ITEM_ILLUSTRATIONS } from '../data/illustrations.js';
import { resolveItemImageUrl } from '../data/excelSync.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getEffectiveMaxQty(item) {
  if (item.status === 'out_of_stock') return 0;
  if (item.rareOrDonated || item.status === 'low_supply') return 1;
  const parsed = parseInt(item.maxQty, 10);
  if (Number.isFinite(parsed) && parsed > 0) return Math.min(parsed, 5);
  return 5;
}

export function isItemRareOrLow(item) {
  return item.status === 'low_supply' || Boolean(item.rareOrDonated);
}

export function renderItemArtwork(item) {
  const fallbackSvg = getItemIllustrationSvg(item);
  const safeAlt = escapeHtml(item.name);
  const key = item.illustrationKey || item.id;
  const localPhoto = key && ITEM_ILLUSTRATIONS[key] ? `assets/items/${encodeURIComponent(key)}.jpg` : '';

  // 1. Custom photo (uploaded in Teacher Drawer OR OneDrive/SharePoint/web URL in Excel ImageURL)
  const resolvedCustom = resolveItemImageUrl(item.imageUrl);
  if (resolvedCustom) {
    const safeUrl = escapeHtml(resolvedCustom);
    if (localPhoto) {
      return `
        <img
          src="${safeUrl}"
          alt="${safeAlt}"
          loading="lazy"
          onerror="if(!this.dataset.triedLocal){this.dataset.triedLocal='1';this.src='${localPhoto}';}else{this.style.display='none';this.nextElementSibling.style.display='block';}"
        />
        <div style="display:none; width:100%; height:100%;">${fallbackSvg}</div>
      `;
    }
    return `
      <img
        src="${safeUrl}"
        alt="${safeAlt}"
        loading="lazy"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
      />
      <div style="display:none; width:100%; height:100%;">${fallbackSvg}</div>
    `;
  }

  // 2. Built-in realistic studio/real-world photograph for all starter catalog items
  if (localPhoto) {
    return `
      <img
        src="${localPhoto}"
        alt="${safeAlt}"
        loading="lazy"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
      />
      <div style="display:none; width:100%; height:100%;">${fallbackSvg}</div>
    `;
  }

  return fallbackSvg;
}
