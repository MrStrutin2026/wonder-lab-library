// My Wonder Lab Plan modal & printable layouts (Compact Supply Slip + Full Wonder Lab Plan)
import { UI_ICONS } from '../data/illustrations.js';
import {
  escapeHtml,
  getEffectiveMaxQty,
  isItemRareOrLow,
  renderItemArtwork,
} from './renderHelpers.js';

const GROUP_ORDER = ['Materials', 'Tools', 'Connectors'];

export function buildGroupedBasket(catalog, basket) {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const groups = { Materials: [], Tools: [], Connectors: [] };

  for (const [id, qty] of Object.entries(basket)) {
    if (!qty || qty <= 0) continue;
    const item = byId.get(id);
    if (!item || item.status === 'out_of_stock') continue;
    const cat = groups[item.category] ? item.category : 'Materials';
    groups[cat].push({ item, qty: Math.min(qty, getEffectiveMaxQty(item)) });
  }

  return GROUP_ORDER.filter((cat) => groups[cat].length > 0).map((cat) => ({
    category: cat,
    entries: groups[cat],
  }));
}

export function renderPlanModalHtml(state) {
  const groups = buildGroupedBasket(state.catalog, state.basket);
  const totalUnits = groups.reduce(
    (sum, g) => sum + g.entries.reduce((s, e) => s + e.qty, 0),
    0
  );
  const totalTypes = groups.reduce((sum, g) => sum + g.entries.length, 0);

  if (totalTypes === 0) {
    return `
      <div class="modal-sheet is-compact" role="dialog" aria-modal="true" aria-labelledby="plan-modal-title">
        <div class="modal-header">
          <h2 id="plan-modal-title" class="modal-title">My Wonder Basket</h2>
          <button type="button" class="btn-icon-close" data-action="close-plan" aria-label="Close">
            ${UI_ICONS.close}
          </button>
        </div>
        <div class="modal-body">
          <p>Your basket is empty right now. Tap Add on the materials, tools, and connectors you need for your build!</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-primary-action" data-action="close-plan">Keep Browsing</button>
        </div>
      </div>
    `;
  }

  const groupsHtml = groups
    .map(
      ({ category, entries }) => `
      <section class="plan-group">
        <h3 class="plan-group-title cat-${category}">
          <span class="cat-dot"></span>
          ${category}
        </h3>
        <div class="plan-rows">
          ${entries
            .map(({ item, qty }) => {
              const maxQty = getEffectiveMaxQty(item);
              const flags = [];
              if (item.teacherHelp) flags.push('Ask a teacher to help');
              if (isItemRareOrLow(item)) flags.push('Low supply, use carefully');
              const speaking = state.speakingId === `plan-${item.id}`;
              return `
                <div class="plan-row">
                  <div class="plan-row-art">${renderItemArtwork(item)}</div>
                  <div class="plan-row-info">
                    <p class="plan-row-name">${escapeHtml(item.name)}</p>
                    ${
                      flags.length
                        ? `<p class="plan-row-notes">${escapeHtml(flags.join(' | '))}</p>`
                        : `<p class="plan-row-notes">Quantity: ${qty}</p>`
                    }
                  </div>
                  <div class="plan-row-controls">
                    <button
                      type="button"
                      class="btn-speak ${speaking ? 'is-speaking' : ''}"
                      data-action="speak-item"
                      data-id="${escapeHtml(item.id)}"
                      data-speak-key="plan-${escapeHtml(item.id)}"
                      aria-label="Read ${escapeHtml(item.name)} aloud"
                    >
                      ${UI_ICONS.speaker}
                    </button>
                    <div class="mini-stepper" aria-label="Quantity for ${escapeHtml(item.name)}">
                      <button type="button" class="mini-step-btn" data-action="dec-qty" data-id="${escapeHtml(item.id)}" aria-label="Remove one">
                        ${UI_ICONS.minus}
                      </button>
                      <span class="mini-qty tabular">${qty}</span>
                      <button type="button" class="mini-step-btn" data-action="inc-qty" data-id="${escapeHtml(item.id)}" ${qty >= maxQty ? 'disabled' : ''} aria-label="Add one">
                        ${UI_ICONS.plus}
                      </button>
                    </div>
                    <button type="button" class="btn-remove-row" data-action="remove-item" data-id="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">
                      ${UI_ICONS.trash}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `
    )
    .join('');

  return `
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="plan-modal-title">
      <div class="modal-header">
        <h2 id="plan-modal-title" class="modal-title">My Wonder Lab Plan (${totalTypes} ${totalTypes === 1 ? 'kind' : 'kinds'}, ${totalUnits} total)</h2>
        <button type="button" class="btn-icon-close" data-action="close-plan" aria-label="Close">
          ${UI_ICONS.close}
        </button>
      </div>

      <div class="modal-body">
        <div class="builder-fields">
          <label class="field-label">
            My Name (optional)
            <input
              type="text"
              class="text-input"
              id="student-name-input"
              placeholder="Write your name"
              value="${escapeHtml(state.studentName)}"
              maxlength="40"
            />
          </label>
          <label class="field-label">
            What I am Building (optional)
            <input
              type="text"
              class="text-input"
              id="project-title-input"
              placeholder="A rocket, bridge, puppet..."
              value="${escapeHtml(state.projectTitle)}"
              maxlength="60"
            />
          </label>
        </div>

        <div class="plan-group-list">${groupsHtml}</div>

        <div class="print-picker-box">
          <p class="print-picker-title">Choose a Print Sheet (or copy this list onto your paper plan)</p>
          <div class="print-layout-radios">
            <label class="layout-choice ${state.printLayout === 'slip' ? 'is-selected' : ''}">
              <input
                type="radio"
                name="printLayout"
                value="slip"
                ${state.printLayout === 'slip' ? 'checked' : ''}
              />
              <div>
                <strong>Compact Supply Slip</strong>
                <span>Cut and glue onto your handwritten design plan</span>
              </div>
            </label>
            <label class="layout-choice ${state.printLayout === 'full' ? 'is-selected' : ''}">
              <input
                type="radio"
                name="printLayout"
                value="full"
                ${state.printLayout === 'full' ? 'checked' : ''}
              />
              <div>
                <strong>Full Wonder Lab Plan</strong>
                <span>Includes a big drawing box plus your supply checklist</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button type="button" class="btn-secondary-action" data-action="close-plan">
          Add More Supplies
        </button>
        <div class="button-row">
          <button type="button" class="btn-secondary-action" data-action="speak-plan">
            ${UI_ICONS.speaker}
            Read My List
          </button>
          <button type="button" class="btn-primary-action" data-action="print-plan">
            ${UI_ICONS.printer}
            Print My Plan
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderPrintSheetHtml(state) {
  const groups = buildGroupedBasket(state.catalog, state.basket);
  const isFull = state.printLayout === 'full';
  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const hasTeacherTools = groups.some((g) => g.entries.some((e) => e.item.teacherHelp));

  const groupsHtml = groups
    .map(
      ({ category, entries }) => `
      <div class="print-group">
        <h3 class="print-group-heading">${category}</h3>
        <div class="print-item-grid">
          ${entries
            .map(({ item, qty }) => {
              const notes = [];
              if (item.teacherHelp) notes.push('Ask a teacher');
              if (isItemRareOrLow(item)) notes.push('Low supply');
              return `
                <div class="print-item">
                  <div class="print-checkbox"></div>
                  <div class="print-thumb">${renderItemArtwork(item)}</div>
                  <div class="print-item-text">
                    <div class="print-item-name">${escapeHtml(item.name)} (x${qty})</div>
                    ${
                      notes.length
                        ? `<div class="print-item-flags">${escapeHtml(notes.join(' | '))}</div>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    )
    .join('');

  return `
    <div class="print-sheet ${isFull ? 'layout-full' : 'layout-slip'}">
      ${isFull ? '' : '<p class="print-cut-hint">Cut along dashed line and attach to your design plan</p>'}
      <div class="print-header">
        <h1 class="print-title">${isFull ? 'My Wonder Lab Design Plan' : 'Wonder Lab Supply Slip'}</h1>
        <span>${escapeHtml(today)}</span>
      </div>

      <div class="print-meta-row">
        <div class="print-meta-line">
          <span class="print-meta-label">Name:</span>
          ${escapeHtml(state.studentName || '')}
        </div>
        <div class="print-meta-line">
          <span class="print-meta-label">Project:</span>
          ${escapeHtml(state.projectTitle || '')}
        </div>
      </div>

      ${
        isFull
          ? `
        <div class="print-draw-box">
          <p class="print-draw-label">Draw Your Idea Here!</p>
        </div>
      `
          : ''
      }

      <div class="print-groups">${groupsHtml}</div>

      <div class="print-footer-note">
        <span>Check each box as you gather your supplies in the Wonder Lab.</span>
        ${hasTeacherTools ? '<span>* Check in with a teacher for safety tools.</span>' : ''}
      </div>
    </div>
  `;
}
