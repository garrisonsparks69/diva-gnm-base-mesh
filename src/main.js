/**
 * GNM Sculpt — Main application controller.
 * Wires the GNM Body v4 solver, Three.js MatCap viewport, mobile-first sculpt
 * controls, undo/redo history, localStorage character slots, and Blender OBJ/JSON export.
 */

import { loadGNMModel } from './gnm/solver.js';
import {
  ARCHETYPE_PRESETS,
  BODY_MODE_HINTS,
  BONE_GROUPS,
  EYE_MODE_HINTS,
  HAND_MODE_HINTS,
  SKEL_PCA_COUNT,
  SKEL_PCA_HINTS,
  buildSolverInputs,
  cloneState,
  createEmptyState,
  randomizeState,
} from './gnm/controls.js';
import {
  buildBlenderOBJ,
  buildGNMParameterJSON,
  canNativeShareFiles,
  shareOrDownloadFile,
} from './gnm/exporter.js';
import { SculptViewport } from './viewport/scene.js';

const MODEL_URL = './assets/gnm_body_sculpt.bin.gz';
const AUTOSAVE_KEY = 'gnm_sculpt_autosave_v1';
const SLOTS_KEY = 'gnm_sculpt_slots_v1';
const ANGLES = [
  { id: 'front', label: 'Front' },
  { id: 'threeQuarter', label: '3/4' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

let solver = null;
let viewport = null;
let state = createEmptyState();
let activeTab = 'start';
let activeArchetype = 'neutral';
let randomStrength = 1.0;
let angleIndex = 0;

// Undo / Redo stacks
const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 40;
let dragStartSnapshot = null;

// Live slider DOM registry so Undo/Reset/Randomize updates active tab in-place
const sliderRegistry = new Map();

// DOM refs
const elCanvas = document.getElementById('viewport-canvas');
const elStage = document.getElementById('viewport-stage');
const elLoading = document.getElementById('loading-overlay');
const elLoadingBar = document.getElementById('loading-bar');
const elLoadingStatus = document.getElementById('loading-status');
const elMetrics = document.getElementById('live-metrics');
const elDrawer = document.getElementById('sculpt-drawer');
const elDrawerBody = document.getElementById('drawer-body');
const elBtnPoseA = document.getElementById('btn-pose-apose');
const elBtnPoseT = document.getElementById('btn-pose-tpose');
const elBtnSym = document.getElementById('btn-symmetry');
const elBtnWire = document.getElementById('btn-wireframe');
const elBtnUndo = document.getElementById('btn-undo');
const elBtnRedo = document.getElementById('btn-redo');
const elAngleLabel = document.getElementById('angle-label');
const elToast = document.getElementById('toast');

// Export modal refs
const elExportModal = document.getElementById('export-modal');
const elExportSummary = document.getElementById('export-summary');
const elExportFilename = document.getElementById('export-filename');
const elOptSkinOnly = document.getElementById('opt-skin-only');
const elOptIncludeUVs = document.getElementById('opt-include-uvs');
const elOptIncludeGroups = document.getElementById('opt-include-groups');
const elOptExportSym = document.getElementById('opt-export-symmetry');
const elBtnShareObj = document.getElementById('btn-share-obj');

// Saves modal refs
const elSavesModal = document.getElementById('saves-modal');
const elSaveSlotName = document.getElementById('save-slot-name');
const elSavesList = document.getElementById('saves-list');
const elInputImportJson = document.getElementById('input-import-json');

let toastTimer = null;
function showToast(msg) {
  elToast.textContent = msg;
  elToast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elToast.hidden = true;
  }, 2400);
}

function pushUndo(snapshot) {
  undoStack.push(snapshot);
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  redoStack.length = 0;
  updateHistoryButtons();
}

function updateHistoryButtons() {
  elBtnUndo.disabled = undoStack.length === 0;
  elBtnRedo.disabled = redoStack.length === 0;
}

function saveAutosave() {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function loadAutosave() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.sliders === 'object') {
      return {
        pose: parsed.pose === 'tpose' ? 'tpose' : 'apose',
        symmetry: Boolean(parsed.symmetry),
        sliders: parsed.sliders || {},
      };
    }
  } catch {
    // Ignore malformed autosave
  }
  return null;
}

function evaluateAndRender() {
  if (!solver || !viewport) return;
  const { packedIdentity, rotationsBone } = buildSolverInputs(state, solver);
  solver.evaluate(packedIdentity, rotationsBone, state.symmetry);
  viewport.updateGeometry();

  const m = solver.computeMetrics();
  elMetrics.textContent = `${Math.round(m.heightCm)} cm · ${m.headsTall.toFixed(1)}h`;

  // Sync top bar pose & symmetry state
  elBtnPoseA.classList.toggle('active', state.pose === 'apose');
  elBtnPoseT.classList.toggle('active', state.pose === 'tpose');
  elBtnSym.setAttribute('aria-pressed', String(state.symmetry));
  elOptExportSym.checked = state.symmetry;

  saveAutosave();
}

function formatSigma(v) {
  const num = Number(v) || 0;
  if (Math.abs(num) < 0.005) return '0.00σ';
  return `${num > 0 ? '+' : ''}${num.toFixed(2)}σ`;
}

function updateSliderVisual(key, value) {
  const entry = sliderRegistry.get(key);
  if (!entry) return;
  const { input, valEl, fillEl, min, max } = entry;
  input.value = String(value);
  valEl.textContent = formatSigma(value);
  valEl.classList.toggle('nonzero', Math.abs(value) >= 0.01);

  const pct = ((value - min) / (max - min)) * 100;
  const zeroPct = ((0 - min) / (max - min)) * 100;
  const left = Math.min(pct, zeroPct);
  const width = Math.abs(pct - zeroPct);
  fillEl.style.left = `${left}%`;
  fillEl.style.width = `${width}%`;
}

function syncVisibleSliders() {
  for (const [key] of sliderRegistry) {
    updateSliderVisual(key, state.sliders[key] || 0);
  }
}

function createSliderControl({ key, label, code = '', min = -3, max = 3, step = 0.05 }) {
  const val = state.sliders[key] || 0;
  const row = document.createElement('div');
  row.className = 'slider-row';

  const meta = document.createElement('div');
  meta.className = 'slider-meta';

  const labelWrap = document.createElement('div');
  labelWrap.className = 'slider-label-wrap';

  const lbl = document.createElement('span');
  lbl.className = 'slider-label';
  lbl.textContent = label;
  labelWrap.appendChild(lbl);

  if (code) {
    const codeEl = document.createElement('span');
    codeEl.className = 'slider-code';
    codeEl.textContent = code;
    labelWrap.appendChild(codeEl);
  }

  const valBtn = document.createElement('button');
  valBtn.type = 'button';
  valBtn.className = 'slider-val';
  valBtn.title = 'Tap to reset slider to 0';
  valBtn.addEventListener('click', () => {
    if ((state.sliders[key] || 0) === 0) return;
    pushUndo(cloneState(state));
    delete state.sliders[key];
    activeArchetype = null;
    updateSliderVisual(key, 0);
    evaluateAndRender();
    syncArchetypeCards();
  });

  meta.appendChild(labelWrap);
  meta.appendChild(valBtn);

  const trackWrap = document.createElement('div');
  trackWrap.className = 'slider-track-wrap';

  const rail = document.createElement('div');
  rail.className = 'slider-rail';

  const centerTick = document.createElement('div');
  centerTick.className = 'slider-center-tick';

  const fill = document.createElement('div');
  fill.className = 'slider-fill';

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'sculpt-range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(val);
  input.setAttribute('aria-label', label);

  input.addEventListener('pointerdown', () => {
    dragStartSnapshot = cloneState(state);
  });

  input.addEventListener('input', () => {
    const v = parseFloat(input.value);
    if (Math.abs(v) < 0.005) {
      delete state.sliders[key];
    } else {
      state.sliders[key] = v;
    }
    activeArchetype = null;
    updateSliderVisual(key, v);
    evaluateAndRender();
    syncArchetypeCards();
  });

  const commitDrag = () => {
    if (dragStartSnapshot) {
      if (JSON.stringify(dragStartSnapshot.sliders) !== JSON.stringify(state.sliders)) {
        pushUndo(dragStartSnapshot);
      }
      dragStartSnapshot = null;
    }
  };
  input.addEventListener('pointerup', commitDrag);
  input.addEventListener('change', commitDrag);

  // Double-tap slider to snap to 0
  let lastTap = 0;
  input.addEventListener('touchend', () => {
    const now = performance.now();
    if (now - lastTap < 280) {
      if ((state.sliders[key] || 0) !== 0) {
        pushUndo(cloneState(state));
        delete state.sliders[key];
        activeArchetype = null;
        updateSliderVisual(key, 0);
        evaluateAndRender();
        syncArchetypeCards();
      }
    }
    lastTap = now;
  });

  trackWrap.append(rail, centerTick, fill, input);
  row.append(meta, trackWrap);

  sliderRegistry.set(key, { input, valEl: valBtn, fillEl: fill, min, max });
  updateSliderVisual(key, val);
  return row;
}

function syncArchetypeCards() {
  const cards = elDrawerBody.querySelectorAll('.archetype-card');
  cards.forEach((c) => c.classList.toggle('active', c.dataset.preset === activeArchetype));
}

function clearSliderKeys(prefixOrList) {
  pushUndo(cloneState(state));
  if (Array.isArray(prefixOrList)) {
    for (const k of prefixOrList) delete state.sliders[k];
  } else {
    for (const k of Object.keys(state.sliders)) {
      if (k.startsWith(prefixOrList)) delete state.sliders[k];
    }
  }
  activeArchetype = null;
  syncVisibleSliders();
  evaluateAndRender();
}

function renderActiveTab() {
  sliderRegistry.clear();
  elDrawerBody.innerHTML = '';

  if (activeTab === 'start') {
    renderStartTab();
  } else if (activeTab === 'bones') {
    renderBonesTab();
  } else if (activeTab === 'body') {
    renderBodyTab();
  } else if (activeTab === 'head') {
    renderHeadTab();
  } else if (activeTab === 'hands') {
    renderHandsTab();
  }
}

function renderStartTab() {
  // 1. Starting Archetypes
  const archSec = document.createElement('div');
  archSec.className = 'panel-section';
  archSec.innerHTML = `<div class="section-head"><span class="section-title">Starting Archetypes</span></div>`;

  const grid = document.createElement('div');
  grid.className = 'archetype-grid';
  for (const preset of ARCHETYPE_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `archetype-card${activeArchetype === preset.id ? ' active' : ''}`;
    btn.dataset.preset = preset.id;
    btn.innerHTML = `<span class="archetype-name">${preset.name}</span><span class="archetype-tag">${preset.tag}</span>`;
    btn.addEventListener('click', () => {
      pushUndo(cloneState(state));
      state.sliders = { ...preset.values };
      activeArchetype = preset.id;
      syncVisibleSliders();
      syncArchetypeCards();
      evaluateAndRender();
      showToast(`Applied ${preset.name}`);
    });
    grid.appendChild(btn);
  }
  archSec.appendChild(grid);
  elDrawerBody.appendChild(archSec);

  // 2. Macro Silhouette Sliders (the 4 highest-impact sculpting controls)
  const macroSec = document.createElement('div');
  macroSec.className = 'panel-section';
  macroSec.innerHTML = `<div class="section-head"><span class="section-title">Primary Silhouette</span></div>`;
  macroSec.append(
    createSliderControl({ key: 'spca_0', label: 'Overall Height', code: 'skel_pca_00', min: -3, max: 3 }),
    createSliderControl({ key: 'body_0', label: 'Body Mass / Weight', code: 'body_000', min: -3, max: 3 }),
    createSliderControl({ key: 'body_1', label: 'Torso & Hip Build', code: 'body_001', min: -3, max: 3 }),
    createSliderControl({ key: 'bone_sh_width', label: 'Shoulder Width', code: 'skel_arm', min: -3, max: 3 }),
    createSliderControl({ key: 'bone_hip_width', label: 'Hip Width', code: 'skel_leg', min: -3, max: 3 })
  );
  elDrawerBody.appendChild(macroSec);

  // 3. Smart Randomizer
  const randSec = document.createElement('div');
  randSec.className = 'panel-section';
  randSec.innerHTML = `<div class="section-head"><span class="section-title">Explore Random Bases</span></div>`;

  const randGrid = document.createElement('div');
  randGrid.className = 'random-grid';
  [
    ['all', 'All'],
    ['proportions', 'Bones'],
    ['body', 'Body'],
    ['face', 'Head'],
  ].forEach(([scope, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rand-chip';
    b.textContent = label;
    b.addEventListener('click', () => {
      pushUndo(cloneState(state));
      state = randomizeState(state, scope, randomStrength, solver);
      activeArchetype = null;
      syncVisibleSliders();
      syncArchetypeCards();
      evaluateAndRender();
    });
    randGrid.appendChild(b);
  });
  randSec.appendChild(randGrid);

  // Variation strength slider
  const strRow = document.createElement('div');
  strRow.className = 'slider-row';
  strRow.innerHTML = `
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Randomize Strength</span></div>
      <span id="rand-strength-val" class="slider-val">${randomStrength.toFixed(1)}×</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="rand-strength-fill" class="slider-fill" style="left:0%;width:${((randomStrength - 0.3) / 1.5) * 100}%"></div>
      <input id="rand-strength-input" class="sculpt-range" type="range" min="0.3" max="1.8" step="0.1" value="${randomStrength}" aria-label="Randomize strength" />
    </div>
  `;
  const strInput = strRow.querySelector('#rand-strength-input');
  const strVal = strRow.querySelector('#rand-strength-val');
  const strFill = strRow.querySelector('#rand-strength-fill');
  strInput.addEventListener('input', () => {
    randomStrength = parseFloat(strInput.value);
    strVal.textContent = `${randomStrength.toFixed(1)}×`;
    strFill.style.width = `${((randomStrength - 0.3) / 1.5) * 100}%`;
  });
  randSec.appendChild(strRow);
  elDrawerBody.appendChild(randSec);
}

function renderBonesTab() {
  for (const group of BONE_GROUPS) {
    const sec = document.createElement('div');
    sec.className = 'panel-section';
    const head = document.createElement('div');
    head.className = 'section-head';
    head.innerHTML = `<span class="section-title">${group.section}</span>`;

    if (group === BONE_GROUPS[0]) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'section-action';
      resetBtn.textContent = 'Reset Bones';
      resetBtn.addEventListener('click', () => {
        const keys = [
          ...BONE_GROUPS.flatMap((g) => g.items.map((it) => it.key)),
          ...Array.from({ length: SKEL_PCA_COUNT }, (_, i) => `spca_${i}`),
        ];
        clearSliderKeys(keys);
      });
      head.appendChild(resetBtn);
    }

    sec.appendChild(head);
    for (const item of group.items) {
      sec.appendChild(
        createSliderControl({
          key: item.key,
          label: item.label,
          min: item.min,
          max: item.max,
        })
      );
    }
    elDrawerBody.appendChild(sec);
  }

  // Collapsible Correlated Skeletal PCA modes
  const details = document.createElement('details');
  details.className = 'pca-details';
  details.innerHTML = `<summary>Correlated Skeleton PCA (${SKEL_PCA_COUNT})</summary>`;
  for (let i = 0; i < SKEL_PCA_COUNT; i++) {
    const hint = SKEL_PCA_HINTS[i];
    details.appendChild(
      createSliderControl({
        key: `spca_${i}`,
        label: hint || `Skeletal Mode ${i + 1}`,
        code: `skel_pca_${String(i).padStart(2, '0')}`,
        min: -3,
        max: 3,
      })
    );
  }
  elDrawerBody.appendChild(details);
}

function renderBodyTab() {
  const sec = document.createElement('div');
  sec.className = 'panel-section';
  const head = document.createElement('div');
  head.className = 'section-head';
  head.innerHTML = `<span class="section-title">Soft-Tissue & Build (${solver.counts.body} PCA)</span>`;

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'section-action';
  resetBtn.textContent = 'Reset Body';
  resetBtn.addEventListener('click', () => clearSliderKeys('body_'));
  head.appendChild(resetBtn);
  sec.appendChild(head);

  for (let i = 0; i < solver.counts.body; i++) {
    const hint = BODY_MODE_HINTS[i];
    sec.appendChild(
      createSliderControl({
        key: `body_${i}`,
        label: hint || `Body Shape ${i + 1}`,
        code: `body_${String(i).padStart(3, '0')}`,
        min: -3,
        max: 3,
      })
    );
  }
  elDrawerBody.appendChild(sec);
}

function renderHeadTab() {
  const sec = document.createElement('div');
  sec.className = 'panel-section';
  const head = document.createElement('div');
  head.className = 'section-head';
  head.innerHTML = `<span class="section-title">Head & Craniofacial (${solver.counts.face} PCA)</span>`;

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '4px';

  const frameBtn = document.createElement('button');
  frameBtn.type = 'button';
  frameBtn.className = 'section-action';
  frameBtn.textContent = 'Frame Head';
  frameBtn.addEventListener('click', () => setCameraFrame('head'));

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'section-action';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    const keys = [
      ...Array.from({ length: solver.counts.face }, (_, i) => `face_${i}`),
      ...Array.from({ length: solver.counts.eyes }, (_, i) => `eyes_${i}`),
    ];
    clearSliderKeys(keys);
  });

  actions.append(frameBtn, resetBtn);
  head.appendChild(actions);
  sec.appendChild(head);

  for (let i = 0; i < solver.counts.face; i++) {
    sec.appendChild(
      createSliderControl({
        key: `face_${i}`,
        label: `Face Shape ${i + 1}`,
        code: `face_${String(i).padStart(3, '0')}`,
        min: -3,
        max: 3,
      })
    );
  }
  elDrawerBody.appendChild(sec);

  // Eyeball identity modes
  const eyeSec = document.createElement('div');
  eyeSec.className = 'panel-section';
  eyeSec.innerHTML = `<div class="section-head"><span class="section-title">Eyeballs (${solver.counts.eyes})</span></div>`;
  for (let i = 0; i < solver.counts.eyes; i++) {
    eyeSec.appendChild(
      createSliderControl({
        key: `eyes_${i}`,
        label: EYE_MODE_HINTS[i] || `Eyes ${i + 1}`,
        code: `eyes_${String(i).padStart(3, '0')}`,
        min: -3,
        max: 3,
      })
    );
  }
  elDrawerBody.appendChild(eyeSec);
}

function renderHandsTab() {
  const sec = document.createElement('div');
  sec.className = 'panel-section';
  const head = document.createElement('div');
  head.className = 'section-head';
  head.innerHTML = `<span class="section-title">Bilateral Hand Shape (${solver.counts.hand})</span>`;

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '4px';

  const frameBtn = document.createElement('button');
  frameBtn.type = 'button';
  frameBtn.className = 'section-action';
  frameBtn.textContent = 'Frame Hand';
  frameBtn.addEventListener('click', () => setCameraFrame('hand'));

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'section-action';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => clearSliderKeys('hand_'));

  actions.append(frameBtn, resetBtn);
  head.appendChild(actions);
  sec.appendChild(head);

  for (let i = 0; i < solver.counts.hand; i++) {
    sec.appendChild(
      createSliderControl({
        key: `hand_${i}`,
        label: HAND_MODE_HINTS[i] || `Hand Shape ${i + 1}`,
        code: `hand_${String(i).padStart(3, '0')}`,
        min: -3,
        max: 3,
      })
    );
  }
  elDrawerBody.appendChild(sec);
}

function setCameraFrame(frame) {
  if (!viewport) return;
  document.querySelectorAll('[data-frame]').forEach((b) => {
    b.classList.toggle('active', b.dataset.frame === frame);
  });
  viewport.frameCamera(frame, ANGLES[angleIndex].id);
}

// ============================================================================
// Export Modal & Blender OBJ / JSON Generation
// ============================================================================
function updateExportSummary() {
  if (!solver) return;
  const skinOnly = elOptSkinOnly.checked;
  const verts = skinOnly ? 31750 : solver.numVertices;
  const quads = skinOnly ? 31748 : solver.numQuads;
  const m = solver.computeMetrics();
  const poseLbl = state.pose === 'tpose' ? 'T-Pose' : 'A-Pose';
  elExportSummary.textContent =
    `${verts.toLocaleString()} verts · ${quads.toLocaleString()} quads · ${poseLbl} · ${m.heightM.toFixed(2)} m`;
}

function openExportModal() {
  elOptExportSym.checked = state.symmetry;
  elBtnShareObj.hidden = !canNativeShareFiles();
  updateExportSummary();
  elExportModal.hidden = false;
}

async function runObjExport(preferShare) {
  if (!solver) return;
  const baseName = (elExportFilename.value || 'diva_gnm_base').trim().replace(/\.obj$/i, '');
  const filename = `${baseName || 'diva_gnm_base'}.obj`;

  // Ensure solver reflects latest symmetry toggle before exporting
  if (state.symmetry !== elOptExportSym.checked) {
    state.symmetry = elOptExportSym.checked;
    evaluateAndRender();
  }

  showToast('Building clean-quad OBJ...');
  await new Promise((r) => setTimeout(r, 20));

  const { blob, quadCount } = buildBlenderOBJ(solver, {
    skinOnly: elOptSkinOnly.checked,
    includeUVs: elOptIncludeUVs.checked,
    includeGroups: elOptIncludeGroups.checked,
    pose: state.pose,
    symmetry: state.symmetry,
    characterName: baseName,
  });

  const outcome = await shareOrDownloadFile(blob, filename, { preferShare });
  if (outcome !== 'cancelled') {
    const mb = (blob.size / 1048576).toFixed(1);
    showToast(`Exported ${filename} (${quadCount.toLocaleString()} quads · ${mb} MB)`);
    elExportModal.hidden = true;
  }
}

async function runJsonExport() {
  if (!solver) return;
  const baseName = (elExportFilename.value || 'diva_gnm_base').trim().replace(/\.(obj|json)$/i, '');
  const filename = `${baseName || 'diva_gnm_base'}_gnm.json`;
  const blob = buildGNMParameterJSON(state, solver, baseName);
  const outcome = await shareOrDownloadFile(blob, filename, { preferShare: false });
  if (outcome !== 'cancelled') {
    showToast(`Saved ${filename}`);
    elExportModal.hidden = true;
  }
}

// ============================================================================
// Local Saved Character Slots & JSON Import
// ============================================================================
function getSavedSlots() {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setSavedSlots(slots) {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {
    showToast('Storage full on this browser');
  }
}

function renderSavedSlots() {
  const slots = getSavedSlots();
  elSavesList.innerHTML = '';
  if (slots.length === 0) {
    elSavesList.innerHTML = `<div class="save-empty">No saved bases yet. Name and save your current sculpt above.</div>`;
    return;
  }
  for (const slot of slots) {
    const item = document.createElement('div');
    item.className = 'save-item';
    const info = document.createElement('div');
    info.className = 'save-item-info';
    info.innerHTML = `
      <div class="save-item-name">${slot.name}</div>
      <div class="save-item-meta">${slot.heightCm} cm · ${(slot.pose || 'apose').toUpperCase()} · ${slot.date}</div>
    `;
    const loadSlot = () => {
      pushUndo(cloneState(state));
      state = cloneState(slot.state);
      activeArchetype = null;
      renderActiveTab();
      evaluateAndRender();
      elSavesModal.hidden = true;
      showToast(`Loaded "${slot.name}"`);
    };
    info.addEventListener('click', loadSlot);

    const actions = document.createElement('div');
    actions.className = 'save-item-actions';

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'save-load-btn';
    loadBtn.textContent = 'Load';
    loadBtn.addEventListener('click', loadSlot);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'save-del-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'Delete saved base';
    delBtn.addEventListener('click', () => {
      const next = getSavedSlots().filter((s) => s.id !== slot.id);
      setSavedSlots(next);
      renderSavedSlots();
    });

    actions.append(loadBtn, delBtn);
    item.append(info, actions);
    elSavesList.appendChild(item);
  }
}

// ============================================================================
// Wire Static UI Events
// ============================================================================
function wireUIEvents() {
  // Pose A / T
  [elBtnPoseA, elBtnPoseT].forEach((btn) => {
    btn.addEventListener('click', () => {
      const pose = btn.dataset.pose;
      if (state.pose === pose) return;
      pushUndo(cloneState(state));
      state.pose = pose;
      evaluateAndRender();
    });
  });

  // Symmetry toggle
  elBtnSym.addEventListener('click', () => {
    pushUndo(cloneState(state));
    state.symmetry = !state.symmetry;
    evaluateAndRender();
    showToast(state.symmetry ? 'X-Symmetry ON (Blender Sculpt ready)' : 'X-Symmetry OFF (Raw GNM)');
  });

  // Shading chips
  document.querySelectorAll('[data-shade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const shade = btn.dataset.shade;
      document.querySelectorAll('[data-shade]').forEach((b) => b.classList.toggle('active', b === btn));
      elStage.classList.toggle('silhouette-bg', shade === 'silhouette');
      if (viewport) viewport.setShadingMode(shade);
    });
  });

  // Quad edgeflow wireframe toggle
  elBtnWire.addEventListener('click', () => {
    const next = elBtnWire.getAttribute('aria-pressed') !== 'true';
    elBtnWire.setAttribute('aria-pressed', String(next));
    if (viewport) viewport.setWireframe(next);
  });

  // Camera framing chips
  document.querySelectorAll('[data-frame]').forEach((btn) => {
    btn.addEventListener('click', () => setCameraFrame(btn.dataset.frame));
  });

  // Turnaround angle cycle
  document.getElementById('btn-angle-cycle').addEventListener('click', () => {
    angleIndex = (angleIndex + 1) % ANGLES.length;
    elAngleLabel.textContent = ANGLES[angleIndex].label;
    if (viewport) viewport.frameCamera(viewport.currentFrame, ANGLES[angleIndex].id);
  });

  // Mobile drawer collapse toggle
  document.getElementById('btn-drawer-toggle').addEventListener('click', () => {
    elDrawer.classList.toggle('collapsed');
  });

  // Category tabs
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      // Expand drawer if user taps a tab while collapsed
      if (elDrawer.classList.contains('collapsed')) {
        elDrawer.classList.remove('collapsed');
      }
      if (activeTab === tab) return;
      activeTab = tab;
      document.querySelectorAll('[data-tab]').forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      });
      renderActiveTab();
    });
  });

  // Undo / Redo / Quick Roll / Reset All
  elBtnUndo.addEventListener('click', () => {
    if (undoStack.length === 0) return;
    redoStack.push(cloneState(state));
    state = undoStack.pop();
    activeArchetype = null;
    updateHistoryButtons();
    syncVisibleSliders();
    syncArchetypeCards();
    evaluateAndRender();
  });

  elBtnRedo.addEventListener('click', () => {
    if (redoStack.length === 0) return;
    undoStack.push(cloneState(state));
    state = redoStack.pop();
    activeArchetype = null;
    updateHistoryButtons();
    syncVisibleSliders();
    syncArchetypeCards();
    evaluateAndRender();
  });

  document.getElementById('btn-quick-random').addEventListener('click', () => {
    pushUndo(cloneState(state));
    state = randomizeState(state, 'all', randomStrength, solver);
    activeArchetype = null;
    syncVisibleSliders();
    syncArchetypeCards();
    evaluateAndRender();
  });

  document.getElementById('btn-reset-all').addEventListener('click', () => {
    pushUndo(cloneState(state));
    state = createEmptyState();
    activeArchetype = 'neutral';
    syncVisibleSliders();
    syncArchetypeCards();
    evaluateAndRender();
    showToast('Reset to GNM neutral template');
  });

  // Export modal
  document.getElementById('btn-open-export').addEventListener('click', openExportModal);
  document.getElementById('btn-close-export').addEventListener('click', () => {
    elExportModal.hidden = true;
  });
  elExportModal.addEventListener('click', (e) => {
    if (e.target === elExportModal) elExportModal.hidden = true;
  });
  elOptSkinOnly.addEventListener('change', updateExportSummary);
  elOptExportSym.addEventListener('change', () => {
    state.symmetry = elOptExportSym.checked;
    evaluateAndRender();
  });
  document.getElementById('btn-export-obj').addEventListener('click', () => runObjExport(false));
  elBtnShareObj.addEventListener('click', () => runObjExport(true));
  document.getElementById('btn-export-json').addEventListener('click', runJsonExport);

  // Saves modal
  document.getElementById('btn-open-saves').addEventListener('click', () => {
    renderSavedSlots();
    elSavesModal.hidden = false;
  });
  document.getElementById('btn-close-saves').addEventListener('click', () => {
    elSavesModal.hidden = true;
  });
  elSavesModal.addEventListener('click', (e) => {
    if (e.target === elSavesModal) elSavesModal.hidden = true;
  });
  document.getElementById('btn-save-slot').addEventListener('click', () => {
    if (!solver) return;
    const name = elSaveSlotName.value.trim() || `Base ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const m = solver.computeMetrics();
    const slots = getSavedSlots();
    slots.unshift({
      id: `${Date.now()}`,
      name,
      heightCm: Math.round(m.heightCm),
      pose: state.pose,
      date: new Date().toLocaleDateString(),
      state: cloneState(state),
    });
    setSavedSlots(slots.slice(0, 30));
    elSaveSlotName.value = '';
    renderSavedSlots();
    showToast(`Saved "${name}"`);
  });

  document.getElementById('btn-import-json').addEventListener('click', () => {
    elInputImportJson.click();
  });

  elInputImportJson.addEventListener('change', async () => {
    const file = elInputImportJson.files?.[0];
    elInputImportJson.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data && data.app_state && typeof data.app_state.sliders === 'object') {
        pushUndo(cloneState(state));
        state = {
          pose: data.app_state.pose === 'tpose' ? 'tpose' : 'apose',
          symmetry: Boolean(data.app_state.symmetry),
          sliders: { ...data.app_state.sliders },
        };
        activeArchetype = null;
        renderActiveTab();
        evaluateAndRender();
        elSavesModal.hidden = true;
        showToast(`Imported ${data.name || file.name}`);
      } else {
        showToast('Unsupported JSON preset format');
      }
    } catch {
      showToast('Failed to read JSON file');
    }
  });
}

// ============================================================================
// Bootstrap
// ============================================================================
async function init() {
  wireUIEvents();

  try {
    solver = await loadGNMModel(MODEL_URL, (frac, msg) => {
      elLoadingBar.style.width = `${Math.max(5, Math.round(frac * 100))}%`;
      elLoadingStatus.textContent = msg;
    });

    const restored = loadAutosave();
    if (restored) {
      state = restored;
      activeArchetype = Object.keys(state.sliders).length === 0 ? 'neutral' : null;
    }

    viewport = new SculptViewport(elCanvas, solver);
    renderActiveTab();
    evaluateAndRender();
    viewport.frameCamera('full', 'front', true);

    elLoadingBar.style.width = '100%';
    elLoading.classList.add('fade-out');
    setTimeout(() => {
      elLoading.hidden = true;
    }, 280);
  } catch (err) {
    console.error(err);
    elLoadingStatus.textContent = `Error: ${err.message || 'Could not load GNM Body model'}`;
  }
}

init();
