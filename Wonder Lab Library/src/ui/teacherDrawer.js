// Discreet math-gated Teacher Drawer for Microsoft Excel Sync, OneDrive Photos & Quick Classroom Updates
import { UI_ICONS } from '../data/illustrations.js';
import { escapeHtml, renderItemArtwork } from './renderHelpers.js';

export function renderTeacherDrawerHtml(state) {
  if (!state.teacherUnlocked) {
    const promptText = state.mathChallenge ? state.mathChallenge.prompt : '7 × 8 = ?';
    return `
      <div class="teacher-drawer" role="dialog" aria-modal="true" aria-labelledby="teacher-drawer-title">
        <div class="modal-header">
          <h2 id="teacher-drawer-title" class="modal-title">Teacher Inventory</h2>
          <button type="button" class="btn-icon-close" data-action="close-teacher" aria-label="Close">
            ${UI_ICONS.close}
          </button>
        </div>
        <div class="modal-body">
          <div class="drawer-section">
            <h3>Teacher Check</h3>
            <p>Solve this quick math question to unlock classroom inventory and photo settings.</p>
            <div class="teacher-math-box">
              <span class="teacher-math-prompt tabular">${escapeHtml(promptText)}</span>
              <button type="button" class="teacher-math-refresh" data-action="new-math-challenge" aria-label="Get a different math question" title="New question">
                ${UI_ICONS.sync}
              </button>
            </div>
            <form id="teacher-gate-form" style="display:flex; gap:10px; align-items:center;">
              <input
                type="number"
                inputmode="numeric"
                id="teacher-gate-input"
                class="text-input"
                placeholder="Answer"
                autocomplete="off"
                style="max-width:160px;"
                required
              />
              <button type="submit" class="btn-primary-action">Unlock</button>
            </form>
            ${
              state.gateError
                ? `<div class="sync-feedback is-error">${escapeHtml(state.gateError)}</div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  const filterQ = (state.teacherSearch || '').trim().toLowerCase();
  const visibleItems = state.catalog.filter(
    (item) =>
      !filterQ ||
      item.name.toLowerCase().includes(filterQ) ||
      item.category.toLowerCase().includes(filterQ)
  );

  const itemsHtml = visibleItems
    .map((item) => {
      const hasCustomPhoto = Boolean(item.imageUrl && item.imageUrl.trim());
      const isUploadedData = hasCustomPhoto && item.imageUrl.startsWith('data:');
      return `
      <div class="teacher-item-row" data-item-id="${escapeHtml(item.id)}">
        <div class="teacher-item-head">
          <div class="teacher-item-thumb">${renderItemArtwork(item)}</div>
          <div class="teacher-item-main">
            <div class="teacher-item-top">
              <span class="teacher-item-name">${escapeHtml(item.name)} <small style="color:var(--ink-muted); font-weight:700;">(${escapeHtml(item.category)})</small></span>
              <select class="teacher-select" data-teacher-field="status" data-id="${escapeHtml(item.id)}" aria-label="Status for ${escapeHtml(item.name)}">
                <option value="in_stock" ${item.status === 'in_stock' ? 'selected' : ''}>In Stock</option>
                <option value="low_supply" ${item.status === 'low_supply' ? 'selected' : ''}>Low Supply</option>
                <option value="out_of_stock" ${item.status === 'out_of_stock' ? 'selected' : ''}>Out of Stock</option>
              </select>
            </div>
            <div class="teacher-item-controls">
              <label class="teacher-check">
                <input type="checkbox" data-teacher-field="featured" data-id="${escapeHtml(item.id)}" ${item.featured ? 'checked' : ''} />
                Featured
              </label>
              <label class="teacher-check">
                <input type="checkbox" data-teacher-field="rareOrDonated" data-id="${escapeHtml(item.id)}" ${item.rareOrDonated ? 'checked' : ''} />
                Low Supply / Donated
              </label>
              <label class="teacher-check">
                <input type="checkbox" data-teacher-field="teacherHelp" data-id="${escapeHtml(item.id)}" ${item.teacherHelp ? 'checked' : ''} />
                Ask Teacher
              </label>
            </div>
          </div>
        </div>

        <div class="teacher-photo-row">
          <label class="teacher-photo-btn">
            ${UI_ICONS.upload}
            Replace Photo
            <input type="file" accept="image/*" data-teacher-photo-file="1" data-id="${escapeHtml(item.id)}" style="display:none;" />
          </label>
          <input
            type="url"
            class="text-input teacher-photo-url"
            data-teacher-field="imageUrl"
            data-id="${escapeHtml(item.id)}"
            placeholder="Or paste OneDrive / SharePoint photo link"
            value="${isUploadedData ? '' : escapeHtml(item.imageUrl || '')}"
          />
          ${
            hasCustomPhoto
              ? `<button type="button" class="teacher-reset-photo" data-action="reset-item-photo" data-id="${escapeHtml(item.id)}" title="Reset to default photo">Reset</button>`
              : ''
          }
        </div>
        ${
          isUploadedData
            ? `<p class="teacher-photo-status">Custom uploaded photo active on this device. To sync across all iPads, paste a OneDrive photo link above or in Excel.</p>`
            : ''
        }

        ${
          item.status === 'out_of_stock'
            ? `
          <input
            type="text"
            class="text-input"
            style="height:38px; font-size:var(--text-sm);"
            data-teacher-field="comingSoonNote"
            data-id="${escapeHtml(item.id)}"
            placeholder="Coming soon note (e.g. Back Monday!)"
            value="${escapeHtml(item.comingSoonNote || '')}"
          />
        `
            : ''
        }
      </div>
    `;
    })
    .join('');

  return `
    <div class="teacher-drawer" role="dialog" aria-modal="true" aria-labelledby="teacher-drawer-title">
      <div class="modal-header">
        <h2 id="teacher-drawer-title" class="modal-title">Teacher Inventory</h2>
        <button type="button" class="btn-icon-close" data-action="close-teacher" aria-label="Close">
          ${UI_ICONS.close}
        </button>
      </div>

      <div class="modal-body">
        <section class="drawer-section">
          <h3>Microsoft Excel Live Sync</h3>
          <p>Paste a OneDrive or SharePoint share link to your Wonder Lab Excel workbook ("Anyone with the link can view"). All iPads using this link stay in sync.</p>
          <input
            type="url"
            id="excel-url-input"
            class="text-input"
            placeholder="https://...sharepoint.com/... or https://1drv.ms/..."
            value="${escapeHtml(state.excelUrl || '')}"
          />
          <div class="button-row">
            <button type="button" class="btn-primary-action" data-action="sync-excel-url" ${state.syncBusy ? 'disabled' : ''}>
              ${UI_ICONS.sync}
              ${state.syncBusy ? 'Syncing...' : 'Sync from Excel Link'}
            </button>
            <a class="btn-secondary-action" href="templates/wonder-lab-inventory.xlsx" download="wonder-lab-inventory.xlsx" style="text-decoration:none;">
              ${UI_ICONS.download}
              Excel Template
            </a>
          </div>
          ${
            state.syncMessage
              ? `<div class="sync-feedback ${state.syncIsError ? 'is-error' : ''}">${escapeHtml(state.syncMessage)}</div>`
              : ''
          }
          ${
            state.lastSyncedAt
              ? `<p>Last synced: <strong>${escapeHtml(state.lastSyncedAt)}</strong></p>`
              : ''
          }
        </section>

        <section class="drawer-section">
          <h3>Import or Export Excel (.xlsx)</h3>
          <p>Open your Excel workbook directly from iPad Files or OneDrive, or export your quick changes (including OneDrive photo links) as an updated .xlsx file.</p>
          <div class="button-row">
            <label class="btn-secondary-action" style="cursor:pointer;">
              ${UI_ICONS.upload}
              Import .xlsx File
              <input type="file" id="excel-file-input" accept=".xlsx,.xls,.csv" style="display:none;" />
            </label>
            <button type="button" class="btn-secondary-action" data-action="export-excel">
              ${UI_ICONS.download}
              Export Current .xlsx
            </button>
          </div>
        </section>

        <section class="drawer-section">
          <h3>Updating Photos from OneDrive</h3>
          <p>Keep all your supply photos in one OneDrive folder. Right-click any photo, choose <strong>Share &rarr; Anyone with the link can view</strong>, copy the link, and paste it into the item's <strong>ImageURL</strong> column in Excel (or in the photo link box below). You can also tap <strong>Replace Photo</strong> below to pick directly from your Mac OneDrive folder or iPad camera.</p>
        </section>

        <section class="drawer-section">
          <h3>Add a Donated or New Supply</h3>
          <form id="teacher-add-form" style="display:flex; flex-direction:column; gap:10px;">
            <div style="display:grid; grid-template-columns:1fr 140px; gap:8px;">
              <input type="text" name="name" class="text-input" placeholder="Item name (e.g. Corks)" required />
              <select name="category" class="teacher-select" style="height:48px;">
                <option value="Materials">Materials</option>
                <option value="Tools">Tools</option>
                <option value="Connectors">Connectors</option>
              </select>
            </div>
            <input type="text" name="description" class="text-input" placeholder="Short kid-friendly tip" />
            <div class="teacher-photo-row">
              <label class="teacher-photo-btn">
                ${UI_ICONS.upload}
                Choose Photo
                <input type="file" name="photoFile" accept="image/*" id="new-item-photo-file" style="display:none;" />
              </label>
              <input type="url" name="imageUrl" class="text-input teacher-photo-url" placeholder="Or paste OneDrive photo link (optional)" />
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center;">
              <select name="status" class="teacher-select">
                <option value="in_stock">In Stock</option>
                <option value="low_supply">Low Supply (Limit 1)</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <label class="teacher-check"><input type="checkbox" name="featured" /> Featured</label>
              <label class="teacher-check"><input type="checkbox" name="rareOrDonated" /> Low Supply / Donated</label>
              <label class="teacher-check"><input type="checkbox" name="teacherHelp" /> Ask Teacher</label>
            </div>
            <button type="submit" class="btn-primary-action" style="align-self:flex-start;">
              ${UI_ICONS.plus}
              Add to Library
            </button>
          </form>
        </section>

        <section class="drawer-section">
          <h3>Quick Stock &amp; Photo Updates (${state.catalog.length} items)</h3>
          <input
            type="search"
            id="teacher-search-input"
            class="text-input"
            placeholder="Filter supplies..."
            value="${escapeHtml(state.teacherSearch || '')}"
          />
          <div class="teacher-item-list">${itemsHtml}</div>
          <div class="button-row" style="justify-content:space-between; margin-top:4px;">
            <button type="button" class="btn-secondary-action" data-action="reset-starter-catalog">
              Reset to Starter Catalog
            </button>
            <button type="button" class="btn-secondary-action" data-action="lock-teacher">
              Lock Drawer
            </button>
          </div>
        </section>
      </div>
    </div>
  `;
}
