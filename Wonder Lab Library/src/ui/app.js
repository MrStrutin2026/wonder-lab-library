// Wonder Lab Library — Main Application Controller
import { CATEGORIES, STARTER_CATALOG } from '../data/starterCatalog.js';
import { UI_ICONS } from '../data/illustrations.js';
import {
  compressImageFileToDataUrl,
  exportCatalogToXlsx,
  fetchExcelFromShareUrl,
  parseWorkbookBuffer,
} from '../data/excelSync.js';
import {
  buildItemAnnouncement,
  onSpeechChange,
  speakText,
  stopSpeaking,
} from '../utils/speech.js';
import {
  escapeHtml,
  getEffectiveMaxQty,
  isItemRareOrLow,
  renderItemArtwork,
} from './renderHelpers.js';
import {
  buildGroupedBasket,
  renderPlanModalHtml,
  renderPrintSheetHtml,
} from './planModal.js';
import { renderTeacherDrawerHtml } from './teacherDrawer.js';

const STORAGE_KEYS = {
  catalog: 'wll_catalog_v1',
  basket: 'wll_basket_v1',
  student: 'wll_student_v1',
  excelUrl: 'wll_excel_url_v1',
  lastSynced: 'wll_last_synced_v1',
};

const TEACHER_MATH_BANK = [
  { prompt: '7 × 8 = ?', answer: 56 },
  { prompt: '9 × 6 = ?', answer: 54 },
  { prompt: '8 × 9 = ?', answer: 72 },
  { prompt: '7 × 9 = ?', answer: 63 },
  { prompt: '12 × 6 = ?', answer: 72 },
  { prompt: '12 × 7 = ?', answer: 84 },
  { prompt: '12 × 8 = ?', answer: 96 },
  { prompt: '11 × 8 = ?', answer: 88 },
  { prompt: '13 × 4 = ?', answer: 52 },
  { prompt: '14 × 3 = ?', answer: 42 },
  { prompt: '16 × 3 = ?', answer: 48 },
  { prompt: '56 ÷ 7 = ?', answer: 8 },
  { prompt: '63 ÷ 9 = ?', answer: 7 },
  { prompt: '72 ÷ 8 = ?', answer: 9 },
  { prompt: '84 ÷ 7 = ?', answer: 12 },
  { prompt: '96 ÷ 8 = ?', answer: 12 },
  { prompt: '54 ÷ 6 = ?', answer: 9 },
  { prompt: '64 ÷ 8 = ?', answer: 8 },
  { prompt: '7 × 6 + 9 = ?', answer: 51 },
  { prompt: '8 × 7 - 12 = ?', answer: 44 },
];

function pickMathChallenge(excludePrompt = '') {
  const pool = TEACHER_MATH_BANK.filter((q) => q.prompt !== excludePrompt);
  return pool[Math.floor(Math.random() * pool.length)];
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore private-browsing quota issues
  }
}

function getInitialExcelUrl() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('sheet');
  if (fromQuery) {
    try {
      localStorage.setItem(STORAGE_KEYS.excelUrl, fromQuery);
    } catch {
      // ignore
    }
    return fromQuery;
  }
  try {
    return localStorage.getItem(STORAGE_KEYS.excelUrl) || '';
  } catch {
    return '';
  }
}

const savedStudent = safeReadJson(STORAGE_KEYS.student, {
  name: '',
  project: '',
  printLayout: 'slip',
});

const state = {
  catalog: safeReadJson(STORAGE_KEYS.catalog, null) || structuredClone(STARTER_CATALOG),
  basket: safeReadJson(STORAGE_KEYS.basket, {}),
  searchQuery: '',
  selectedCategory: 'All',
  specialFilter: null, // null | 'featured' | 'rare' | 'coming_soon'
  studentName: savedStudent.name || '',
  projectTitle: savedStudent.project || '',
  printLayout: savedStudent.printLayout || 'slip',
  planOpen: false,
  resetConfirmOpen: false,
  teacherOpen: false,
  teacherUnlocked: false,
  mathChallenge: pickMathChallenge(),
  gateError: '',
  teacherSearch: '',
  excelUrl: getInitialExcelUrl(),
  lastSyncedAt: (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.lastSynced) || '';
    } catch {
      return '';
    }
  })(),
  syncBusy: false,
  syncMessage: '',
  syncIsError: false,
  speakingId: null,
};

const dom = {
  searchInput: document.getElementById('search-input'),
  searchClear: document.getElementById('search-clear'),
  spotlightMount: document.getElementById('spotlight-mount'),
  filtersMount: document.getElementById('filters-mount'),
  catalogMount: document.getElementById('catalog-mount'),
  basketMount: document.getElementById('basket-mount'),
  planBackdrop: document.getElementById('plan-backdrop'),
  resetBackdrop: document.getElementById('reset-backdrop'),
  teacherBackdrop: document.getElementById('teacher-backdrop'),
  printRoot: document.getElementById('print-root'),
  toastBanner: document.getElementById('toast-banner'),
};

let toastTimer = null;
function showToast(message) {
  if (!dom.toastBanner) return;
  dom.toastBanner.textContent = message;
  dom.toastBanner.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toastBanner.hidden = true;
  }, 3000);
}

function persistBasket() {
  safeWriteJson(STORAGE_KEYS.basket, state.basket);
}

function persistStudent() {
  safeWriteJson(STORAGE_KEYS.student, {
    name: state.studentName,
    project: state.projectTitle,
    printLayout: state.printLayout,
  });
}

function persistCatalog() {
  safeWriteJson(STORAGE_KEYS.catalog, state.catalog);
  // Drop any basket items that moved out of stock or exceed new maxQty
  const byId = new Map(state.catalog.map((it) => [it.id, it]));
  let changed = false;
  for (const [id, qty] of Object.entries(state.basket)) {
    const item = byId.get(id);
    if (!item || item.status === 'out_of_stock') {
      delete state.basket[id];
      changed = true;
    } else {
      const cap = getEffectiveMaxQty(item);
      if (qty > cap) {
        state.basket[id] = cap;
        changed = true;
      }
    }
  }
  if (changed) persistBasket();
}

function getFilteredCatalog() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.catalog.filter((item) => {
    if (state.selectedCategory !== 'All' && item.category !== state.selectedCategory) {
      return false;
    }
    if (state.specialFilter === 'featured' && !item.featured) {
      return false;
    }
    if (state.specialFilter === 'rare' && !isItemRareOrLow(item)) {
      return false;
    }
    if (state.specialFilter === 'coming_soon' && item.status !== 'out_of_stock') {
      return false;
    }
    if (q) {
      const haystack = [
        item.name,
        item.category,
        item.description,
        item.comingSoonNote,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

// ==================== RENDERERS ====================

function renderSpotlight() {
  const featuredItems = state.catalog.filter(
    (item) => item.featured && item.status !== 'out_of_stock'
  );
  if (featuredItems.length === 0 || state.searchQuery.trim() !== '') {
    dom.spotlightMount.innerHTML = '';
    return;
  }

  const cardsHtml = featuredItems
    .map((item) => {
      const qty = state.basket[item.id] || 0;
      const isRare = isItemRareOrLow(item);
      return `
        <article class="spotlight-card">
          <div class="spotlight-art">${renderItemArtwork(item)}</div>
          <div class="spotlight-info">
            <h3 class="spotlight-name">${escapeHtml(item.name)}</h3>
            <span class="spotlight-meta ${isRare ? 'is-rare' : ''}">
              ${isRare ? 'Low Supply (Limit 1)' : escapeHtml(item.category)}
            </span>
            <button
              type="button"
              class="spotlight-add-btn ${qty > 0 ? 'is-in-basket' : ''}"
              data-action="${qty > 0 ? 'open-plan' : 'add-item'}"
              data-id="${escapeHtml(item.id)}"
            >
              ${qty > 0 ? `In Basket (${qty})` : '+ Add'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  dom.spotlightMount.innerHTML = `
    <section class="spotlight-section" aria-labelledby="spotlight-heading">
      <div class="section-header-row">
        <h2 id="spotlight-heading" class="section-title">
          ${UI_ICONS.star}
          Featured in the Wonder Lab
        </h2>
        <p class="section-note">Teacher picks to try this week</p>
      </div>
      <div class="spotlight-rail">${cardsHtml}</div>
    </section>
  `;
}

function renderFilters() {
  const counts = {
    All: state.catalog.length,
    Materials: state.catalog.filter((i) => i.category === 'Materials').length,
    Tools: state.catalog.filter((i) => i.category === 'Tools').length,
    Connectors: state.catalog.filter((i) => i.category === 'Connectors').length,
  };

  const catTabsHtml = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        role="tab"
        class="category-tab"
        data-action="select-category"
        data-cat="${cat.id}"
        aria-selected="${state.selectedCategory === cat.id ? 'true' : 'false'}"
      >
        ${escapeHtml(cat.label)}
        <span class="tab-count tabular">${counts[cat.id]}</span>
      </button>
    `
  ).join('');

  const hasAnyFilter =
    state.selectedCategory !== 'All' ||
    Boolean(state.specialFilter) ||
    state.searchQuery.trim() !== '';

  dom.filtersMount.innerHTML = `
    <div class="filters-panel">
      <div class="category-tabs" role="tablist" aria-label="Supply categories">
        ${catTabsHtml}
      </div>

      <div class="secondary-filters">
        <div class="filter-group">
          <span class="filter-group-label">Show:</span>
          <div class="filter-segment">
            <button type="button" class="filter-toggle" data-action="toggle-special" data-special="featured" aria-pressed="${state.specialFilter === 'featured'}">
              ${UI_ICONS.star}
              Featured
            </button>
            <button type="button" class="filter-toggle" data-action="toggle-special" data-special="rare" aria-pressed="${state.specialFilter === 'rare'}">
              ${UI_ICONS.sparkle}
              Low Supply
            </button>
            <button type="button" class="filter-toggle" data-action="toggle-special" data-special="coming_soon" aria-pressed="${state.specialFilter === 'coming_soon'}">
              ${UI_ICONS.clock}
              Coming Soon
            </button>
          </div>
        </div>

        ${
          hasAnyFilter
            ? `<button type="button" class="btn-clear-filters" data-action="clear-filters">Clear filters</button>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderSupplyCard(item) {
  const qty = state.basket[item.id] || 0;
  const maxQty = getEffectiveMaxQty(item);
  const isOut = item.status === 'out_of_stock';
  const isRare = !isOut && isItemRareOrLow(item);
  const isSpeaking = state.speakingId === item.id;

  const notices = [];
  if (isOut) {
    const note = item.comingSoonNote || 'Coming back soon!';
    notices.push(
      `<div class="status-notice status-out">${UI_ICONS.clock}<span>Out of Stock: ${escapeHtml(note)}</span></div>`
    );
  } else if (isRare) {
    notices.push(
      `<div class="status-notice status-rare">${UI_ICONS.sparkle}<span>Low Supply: Only a few left (Limit 1)</span></div>`
    );
  }
  if (item.teacherHelp) {
    notices.push(
      `<div class="status-notice status-teacher">${UI_ICONS.hand}<span>Ask a Teacher to Help</span></div>`
    );
  }

  let actionHtml = '';
  if (isOut) {
    actionHtml = `
      <button type="button" class="btn-coming-soon" data-action="coming-soon-tap" data-id="${escapeHtml(item.id)}">
        ${UI_ICONS.clock}
        Coming Soon
      </button>
    `;
  } else if (qty > 0) {
    actionHtml = `
      <div class="qty-stepper" aria-label="Amount of ${escapeHtml(item.name)} in basket">
        <button type="button" class="qty-btn" data-action="dec-qty" data-id="${escapeHtml(item.id)}" aria-label="Take away one ${escapeHtml(item.name)}">
          ${UI_ICONS.minus}
        </button>
        <span class="qty-readout tabular">${qty} in basket</span>
        <button type="button" class="qty-btn" data-action="inc-qty" data-id="${escapeHtml(item.id)}" ${qty >= maxQty ? 'disabled' : ''} aria-label="Add one more ${escapeHtml(item.name)}">
          ${UI_ICONS.plus}
        </button>
      </div>
      ${
        isRare
          ? `<p class="qty-limit-hint">Use carefully! Low supply.</p>`
          : qty >= maxQty
            ? `<p class="qty-limit-hint">Max ${maxQty} per plan</p>`
            : ''
      }
    `;
  } else {
    actionHtml = `
      <button
        type="button"
        class="btn-add-item ${isRare ? 'is-rare-btn' : ''}"
        data-action="add-item"
        data-id="${escapeHtml(item.id)}"
      >
        ${UI_ICONS.plus}
        Add to Basket
      </button>
    `;
  }

  const cardClasses = [
    'supply-card',
    qty > 0 ? 'in-basket' : '',
    isRare ? 'is-rare' : '',
    isOut ? 'is-out' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <article class="${cardClasses}" data-card-id="${escapeHtml(item.id)}">
      <div class="card-top-bar">
        <span class="card-cat-label cat-${escapeHtml(item.category)}">
          <span class="cat-dot"></span>
          ${escapeHtml(item.category)}
        </span>
        <button
          type="button"
          class="btn-speak ${isSpeaking ? 'is-speaking' : ''}"
          data-action="speak-item"
          data-id="${escapeHtml(item.id)}"
          aria-label="Read ${escapeHtml(item.name)} aloud"
          title="Read aloud"
        >
          ${UI_ICONS.speaker}
        </button>
      </div>

      <div class="card-art-frame">
        ${renderItemArtwork(item)}
      </div>

      <h3 class="card-title">${escapeHtml(item.name)}</h3>
      ${item.description ? `<p class="card-desc">${escapeHtml(item.description)}</p>` : ''}

      ${notices.length ? `<div class="card-notices">${notices.join('')}</div>` : ''}

      <div class="card-action-area">${actionHtml}</div>
    </article>
  `;
}

function renderCatalog() {
  const items = getFilteredCatalog();
  const headingLabel =
    state.selectedCategory === 'All' ? 'All Wonder Lab Supplies' : state.selectedCategory;

  if (items.length === 0) {
    dom.catalogMount.innerHTML = `
      <div class="empty-state">
        <h3>No supplies match right now</h3>
        <p>Try a different word or clear your filters to see all Wonder Lab supplies.</p>
        <button type="button" class="btn-primary-action" data-action="clear-filters">
          Show All Supplies
        </button>
      </div>
    `;
    return;
  }

  dom.catalogMount.innerHTML = `
    <div class="catalog-header">
      <h2 class="section-title">${escapeHtml(headingLabel)}</h2>
      <p class="section-note tabular">${items.length} ${items.length === 1 ? 'supply' : 'supplies'}</p>
    </div>
    <div class="catalog-grid">
      ${items.map(renderSupplyCard).join('')}
    </div>
  `;
}

function renderBasketDock() {
  const groups = buildGroupedBasket(state.catalog, state.basket);
  const flatEntries = groups.flatMap((g) => g.entries);
  const totalTypes = flatEntries.length;
  const totalUnits = flatEntries.reduce((s, e) => s + e.qty, 0);

  if (totalTypes === 0) {
    dom.basketMount.innerHTML = `
      <div class="basket-bar is-empty">
        <div class="basket-summary-left">
          <div class="basket-badge-icon">${UI_ICONS.basket}</div>
          <div class="basket-text">
            <p class="basket-headline">My Wonder Basket is empty</p>
            <p class="basket-subline">Tap Add to Basket on supplies you need for your build</p>
          </div>
        </div>
        <button type="button" class="btn-open-plan" disabled>See My Plan</button>
      </div>
    `;
    return;
  }

  const thumbs = flatEntries
    .slice(0, 5)
    .map((e) => `<div class="basket-thumb" title="${escapeHtml(e.item.name)}">${renderItemArtwork(e.item)}</div>`)
    .join('');
  const extra = totalTypes > 5 ? `<span class="basket-more-count tabular">+${totalTypes - 5}</span>` : '';

  dom.basketMount.innerHTML = `
    <div class="basket-bar">
      <div class="basket-summary-left">
        <div class="basket-badge-icon">${UI_ICONS.basket}</div>
        <div class="basket-text">
          <p class="basket-headline tabular">${totalTypes} ${totalTypes === 1 ? 'supply' : 'supplies'} chosen (${totalUnits} total)</p>
          <p class="basket-subline">${escapeHtml(flatEntries.map((e) => e.item.name).join(', '))}</p>
        </div>
      </div>
      <div class="basket-thumbs">${thumbs}${extra}</div>
      <button type="button" class="btn-open-plan" data-action="open-plan">
        See My Plan &rarr;
      </button>
    </div>
  `;
}

function renderModals() {
  // Plan modal
  if (state.planOpen) {
    dom.planBackdrop.hidden = false;
    dom.planBackdrop.innerHTML = renderPlanModalHtml(state);
    dom.printRoot.innerHTML = renderPrintSheetHtml(state);
  } else {
    dom.planBackdrop.hidden = true;
    dom.planBackdrop.innerHTML = '';
  }

  // New Student reset modal
  if (state.resetConfirmOpen) {
    dom.resetBackdrop.hidden = false;
    dom.resetBackdrop.innerHTML = `
      <div class="modal-sheet is-compact" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
        <div class="modal-header">
          <h2 id="reset-modal-title" class="modal-title">Ready for a New Builder?</h2>
          <button type="button" class="btn-icon-close" data-action="close-reset" aria-label="Close">
            ${UI_ICONS.close}
          </button>
        </div>
        <div class="modal-body">
          <p>This will clear the basket, name, and search filters so the next student starts fresh.</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary-action" data-action="close-reset">Keep Basket</button>
          <button type="button" class="btn-danger-action" data-action="confirm-new-student">Start Fresh</button>
        </div>
      </div>
    `;
  } else {
    dom.resetBackdrop.hidden = true;
    dom.resetBackdrop.innerHTML = '';
  }

  // Teacher drawer
  if (state.teacherOpen) {
    dom.teacherBackdrop.hidden = false;
    dom.teacherBackdrop.innerHTML = renderTeacherDrawerHtml(state);
  } else {
    dom.teacherBackdrop.hidden = true;
    dom.teacherBackdrop.innerHTML = '';
  }
}

function renderAll() {
  dom.searchClear.hidden = state.searchQuery.length === 0;
  renderSpotlight();
  renderFilters();
  renderCatalog();
  renderBasketDock();
  renderModals();
}

// ==================== ACTIONS ====================

function findItem(id) {
  return state.catalog.find((it) => it.id === id);
}

function addItem(id) {
  const item = findItem(id);
  if (!item || item.status === 'out_of_stock') return;
  const maxQty = getEffectiveMaxQty(item);
  const next = Math.min((state.basket[id] || 0) + 1, maxQty);
  state.basket[id] = next;
  persistBasket();
  renderSpotlight();
  renderCatalog();
  renderBasketDock();
  if (state.planOpen) renderModals();

  if (isItemRareOrLow(item)) {
    showToast(`Added ${item.name} (Limit 1 - use carefully!)`);
  } else if (item.teacherHelp && next === 1) {
    showToast(`Added ${item.name}. Remember to ask a teacher to help!`);
  }
}

function decItem(id) {
  const current = state.basket[id] || 0;
  if (current <= 1) {
    delete state.basket[id];
  } else {
    state.basket[id] = current - 1;
  }
  persistBasket();
  renderSpotlight();
  renderCatalog();
  renderBasketDock();
  if (state.planOpen) renderModals();
}

function removeItem(id) {
  delete state.basket[id];
  persistBasket();
  renderSpotlight();
  renderCatalog();
  renderBasketDock();
  if (state.planOpen) renderModals();
}

function resetForNewStudent() {
  stopSpeaking();
  state.basket = {};
  state.studentName = '';
  state.projectTitle = '';
  state.searchQuery = '';
  state.selectedCategory = 'All';
  state.specialFilter = null;
  state.planOpen = false;
  state.resetConfirmOpen = false;
  dom.searchInput.value = '';
  persistBasket();
  persistStudent();
  renderAll();
  showToast('Ready for a new Wonder Lab builder!');
}

async function runExcelUrlSync(silent = false) {
  const url = (state.excelUrl || '').trim();
  if (!url) {
    if (!silent) {
      state.syncMessage = 'Please paste a Microsoft OneDrive or SharePoint link first.';
      state.syncIsError = true;
      renderModals();
    }
    return;
  }

  state.syncBusy = true;
  if (!silent) {
    state.syncMessage = 'Fetching your Microsoft Excel workbook...';
    state.syncIsError = false;
    renderModals();
  }

  try {
    const items = await fetchExcelFromShareUrl(url);
    state.catalog = items;
    state.lastSyncedAt = new Date().toLocaleString();
    try {
      localStorage.setItem(STORAGE_KEYS.excelUrl, url);
      localStorage.setItem(STORAGE_KEYS.lastSynced, state.lastSyncedAt);
    } catch {
      // ignore
    }
    persistCatalog();
    state.syncMessage = `Synced ${items.length} supplies from Microsoft Excel!`;
    state.syncIsError = false;
    if (!silent) showToast(`Synced ${items.length} supplies from Excel`);
  } catch (err) {
    state.syncMessage = err.message;
    state.syncIsError = true;
  } finally {
    state.syncBusy = false;
    renderAll();
  }
}

// ==================== EVENT WIRING ====================

dom.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  dom.searchClear.hidden = state.searchQuery.length === 0;
  renderSpotlight();
  renderFilters();
  renderCatalog();
});

dom.searchClear.addEventListener('click', () => {
  state.searchQuery = '';
  dom.searchInput.value = '';
  dom.searchInput.focus();
  renderAll();
});

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) {
    if (e.target === dom.planBackdrop) {
      state.planOpen = false;
      renderModals();
    } else if (e.target === dom.resetBackdrop) {
      state.resetConfirmOpen = false;
      renderModals();
    } else if (e.target === dom.teacherBackdrop) {
      state.teacherOpen = false;
      renderModals();
    }
    return;
  }

  const action = target.dataset.action;
  const id = target.dataset.id;

  switch (action) {
    case 'select-category':
      state.selectedCategory = target.dataset.cat;
      renderFilters();
      renderCatalog();
      break;

    case 'toggle-special': {
      const next = target.dataset.special;
      state.specialFilter = state.specialFilter === next ? null : next;
      renderFilters();
      renderCatalog();
      break;
    }

    case 'clear-filters':
      state.selectedCategory = 'All';
      state.specialFilter = null;
      state.searchQuery = '';
      dom.searchInput.value = '';
      renderAll();
      break;

    case 'reset-item-photo': {
      const item = findItem(id);
      if (item) {
        item.imageUrl = '';
        persistCatalog();
        renderAll();
        showToast(`Reset photo for ${item.name}`);
      }
      break;
    }

    case 'add-item':
    case 'inc-qty':
      addItem(id);
      break;

    case 'dec-qty':
      decItem(id);
      break;

    case 'remove-item':
      removeItem(id);
      break;

    case 'coming-soon-tap': {
      const item = findItem(id);
      if (item) {
        const msg = item.comingSoonNote
          ? `${item.name} is out of stock right now. ${item.comingSoonNote}`
          : `${item.name} is out of stock right now. Coming back soon!`;
        showToast(msg);
        speakText(msg, item.id);
      }
      break;
    }

    case 'speak-item': {
      const item = findItem(id);
      if (item) {
        const key = target.dataset.speakKey || item.id;
        speakText(buildItemAnnouncement(item), key);
      }
      break;
    }

    case 'open-plan':
      state.planOpen = true;
      renderModals();
      break;

    case 'close-plan':
      state.planOpen = false;
      renderModals();
      break;

    case 'speak-plan': {
      const groups = buildGroupedBasket(state.catalog, state.basket);
      const summary = groups
        .flatMap((g) => g.entries.map((entry) => `${entry.qty} ${entry.item.name}`))
        .join(', ');
      speakText(`Your Wonder Lab plan has: ${summary}.`, 'plan-all');
      break;
    }

    case 'print-plan':
      dom.printRoot.innerHTML = renderPrintSheetHtml(state);
      window.print();
      break;

    case 'open-reset':
      state.resetConfirmOpen = true;
      renderModals();
      break;

    case 'close-reset':
      state.resetConfirmOpen = false;
      renderModals();
      break;

    case 'confirm-new-student':
      resetForNewStudent();
      break;

    case 'open-teacher':
      state.teacherOpen = true;
      state.gateError = '';
      if (!state.teacherUnlocked) {
        state.mathChallenge = pickMathChallenge(state.mathChallenge?.prompt);
      }
      renderModals();
      break;

    case 'new-math-challenge':
      state.mathChallenge = pickMathChallenge(state.mathChallenge?.prompt);
      state.gateError = '';
      renderModals();
      break;

    case 'close-teacher':
      state.teacherOpen = false;
      renderModals();
      break;

    case 'lock-teacher':
      state.teacherUnlocked = false;
      state.gateError = '';
      state.mathChallenge = pickMathChallenge(state.mathChallenge?.prompt);
      renderModals();
      break;

    case 'sync-excel-url': {
      const input = document.getElementById('excel-url-input');
      if (input) state.excelUrl = input.value.trim();
      runExcelUrlSync(false);
      break;
    }

    case 'export-excel':
      exportCatalogToXlsx(state.catalog, 'wonder-lab-inventory.xlsx');
      showToast('Downloaded wonder-lab-inventory.xlsx');
      break;

    case 'reset-starter-catalog':
      state.catalog = structuredClone(STARTER_CATALOG);
      state.syncMessage = 'Restored the 36-item starter Wonder Lab catalog.';
      state.syncIsError = false;
      persistCatalog();
      renderAll();
      break;

    default:
      break;
  }
});

// Inputs inside Plan Modal & Teacher Drawer
document.addEventListener('input', (e) => {
  if (e.target.id === 'student-name-input') {
    state.studentName = e.target.value;
    persistStudent();
    dom.printRoot.innerHTML = renderPrintSheetHtml(state);
  } else if (e.target.id === 'project-title-input') {
    state.projectTitle = e.target.value;
    persistStudent();
    dom.printRoot.innerHTML = renderPrintSheetHtml(state);
  } else if (e.target.id === 'excel-url-input') {
    state.excelUrl = e.target.value;
  } else if (e.target.id === 'teacher-search-input') {
    state.teacherSearch = e.target.value;
    const pos = e.target.selectionStart;
    renderModals();
    const nextInput = document.getElementById('teacher-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  } else if (e.target.dataset.teacherField === 'comingSoonNote') {
    const item = findItem(e.target.dataset.id);
    if (item) {
      item.comingSoonNote = e.target.value;
      persistCatalog();
      renderCatalog();
    }
  } else if (e.target.dataset.teacherField === 'imageUrl') {
    const item = findItem(e.target.dataset.id);
    if (item) {
      item.imageUrl = e.target.value.trim();
      persistCatalog();
      renderSpotlight();
      renderCatalog();
      renderBasketDock();
    }
  }
});

document.addEventListener('change', async (e) => {
  if (e.target.name === 'printLayout') {
    state.printLayout = e.target.value;
    persistStudent();
    renderModals();
    return;
  }

  if (e.target.dataset.teacherPhotoFile === '1' && e.target.dataset.id) {
    const file = e.target.files?.[0];
    const item = findItem(e.target.dataset.id);
    if (!file || !item) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 480, 0.82);
      item.imageUrl = dataUrl;
      persistCatalog();
      renderAll();
      showToast(`Updated photo for ${item.name}`);
    } catch (err) {
      state.syncMessage = `Photo update failed: ${err.message}`;
      state.syncIsError = true;
      renderModals();
    }
    return;
  }

  if (e.target.id === 'excel-file-input') {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const items = await parseWorkbookBuffer(buffer, file.name);
      if (!items.length) {
        throw new Error('No supply rows found in that file.');
      }
      state.catalog = items;
      state.lastSyncedAt = `${new Date().toLocaleString()} (${file.name})`;
      state.syncMessage = `Imported ${items.length} supplies from ${file.name}!`;
      state.syncIsError = false;
      persistCatalog();
      renderAll();
      showToast(`Imported ${items.length} supplies from ${file.name}`);
    } catch (err) {
      state.syncMessage = `Import failed: ${err.message}`;
      state.syncIsError = true;
      renderModals();
    }
    return;
  }

  const field = e.target.dataset.teacherField;
  if (field && e.target.dataset.id) {
    const item = findItem(e.target.dataset.id);
    if (!item) return;

    if (field === 'status') {
      item.status = e.target.value;
      if (item.status === 'low_supply') {
        item.rareOrDonated = true;
        item.maxQty = 1;
      } else if (item.status === 'in_stock' && !item.rareOrDonated && item.maxQty === 1 && !item.teacherHelp) {
        item.maxQty = 5;
      }
    } else if (field === 'featured') {
      item.featured = e.target.checked;
    } else if (field === 'rareOrDonated') {
      item.rareOrDonated = e.target.checked;
      item.maxQty = item.rareOrDonated ? 1 : item.teacherHelp ? 1 : 5;
      if (item.rareOrDonated && item.status === 'in_stock') {
        item.status = 'low_supply';
      } else if (!item.rareOrDonated && item.status === 'low_supply') {
        item.status = 'in_stock';
      }
    } else if (field === 'teacherHelp') {
      item.teacherHelp = e.target.checked;
    }

    persistCatalog();
    renderAll();
  }
});

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'teacher-gate-form') {
    e.preventDefault();
    const input = document.getElementById('teacher-gate-input');
    const entered = parseInt((input?.value || '').trim(), 10);
    if (Number.isFinite(entered) && state.mathChallenge && entered === state.mathChallenge.answer) {
      state.teacherUnlocked = true;
      state.gateError = '';
    } else {
      state.gateError = 'Not quite! Here is a new question to try.';
      state.mathChallenge = pickMathChallenge(state.mathChallenge?.prompt);
    }
    renderModals();
    return;
  }

  if (e.target.id === 'teacher-add-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    if (!name) return;
    const category = String(fd.get('category') || 'Materials');
    const status = String(fd.get('status') || 'in_stock');
    const featured = fd.get('featured') === 'on';
    const rareOrDonated = fd.get('rareOrDonated') === 'on' || status === 'low_supply';
    const teacherHelp = fd.get('teacherHelp') === 'on';
    const description = String(fd.get('description') || '').trim();

    let imageUrl = String(fd.get('imageUrl') || '').trim();
    const photoInput = document.getElementById('new-item-photo-file');
    const photoFile = photoInput?.files?.[0];
    if (photoFile) {
      try {
        imageUrl = await compressImageFileToDataUrl(photoFile, 480, 0.82);
      } catch {
        // Keep imageUrl fallback if image could not be read
      }
    }

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    state.catalog.unshift({
      id: slug,
      name,
      category,
      status,
      featured,
      rareOrDonated,
      teacherHelp,
      maxQty: rareOrDonated || teacherHelp ? 1 : 5,
      comingSoonNote: status === 'out_of_stock' ? 'Coming soon!' : '',
      description,
      illustrationKey: '',
      imageUrl,
    });

    persistCatalog();
    state.syncMessage = `Added "${name}" to the Wonder Lab Library!`;
    state.syncIsError = false;
    renderAll();
    showToast(`Added ${name} to the library!`);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.planOpen || state.resetConfirmOpen || state.teacherOpen) {
      state.planOpen = false;
      state.resetConfirmOpen = false;
      state.teacherOpen = false;
      renderModals();
    }
  }
});

onSpeechChange((activeId) => {
  state.speakingId = activeId;
  renderCatalog();
  if (state.planOpen) renderModals();
});

// Register service worker for offline iPad PWA experience
if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore registration issues on non-HTTPS dev origins
    });
  });
}

// Initial render + background sync if a OneDrive/SharePoint link is configured
renderAll();
if (state.excelUrl) {
  runExcelUrlSync(true);
}
