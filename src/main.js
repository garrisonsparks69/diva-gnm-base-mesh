/**
 * Diva GNM Base Mesh — Main application controller.
 * Wires Google GNM Body v4 solver, joint-anchored hyper-unreal proportions,
 * Nomad-style touch 3D sculpting, live X-mirror + L->R/R->L/Avg symmetrize,
 * live 88-joint mocap articulation test, unified Undo/Redo, local saves,
 * and canonical Blender quad OBJ / GNM JSON export.
 */

import { loadGNMModel } from './gnm/solver.js';
import {
  ARCHETYPE_PRESETS,
  BODY_MODE_HINTS,
  BONE_GROUPS,
  EYE_MODE_HINTS,
  HAND_MODE_HINTS,
  REGION_GROUPS,
  SKEL_PCA_COUNT,
  SKEL_PCA_HINTS,
  buildSolverInputs,
  cloneState,
  createEmptyState,
  getSliderBounds,
  randomizeState,
} from './gnm/controls.js';
import {
  base64ToFloat32,
  buildBlenderOBJ,
  buildGNMParameterJSON,
  canNativeShareFiles,
  float32ToBase64,
  shareOrDownloadFile,
} from './gnm/exporter.js';
import { SculptViewport } from './viewport/scene.js';
import { MocapStudioController } from './mocap/controller.js';

const MODEL_URL = './assets/gnm_body_sculpt.bin.gz';
const AUTOSAVE_KEY = 'diva_gnm_autosave_v2';
const SLOTS_KEY = 'diva_gnm_slots_v2';
const ANGLES = [
  { id: 'front', label: 'Front' },
  { id: 'threeQuarter', label: '3/4' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

const BRUSHES = [
  { id: 'grab', name: 'Grab', sub: 'Silhouette' },
  { id: 'inflate', name: 'Inflate', sub: 'Volume' },
  { id: 'clay', name: 'Clay', sub: 'Build/Carve' },
  { id: 'smooth', name: 'Smooth', sub: 'Relax' },
];

let solver = null;
let viewport = null;
let mocapStudio = null;
let state = createEmptyState();
let activeTab = 'start';
let activeArchetype = 'neutral';
let randomStrength = 1.0;
let angleIndex = 0;

// Sculpt UI configuration (mirrorX synced with state.symmetry)
const sculptTool = {
  enabled: false,
  brush: 'grab',
  radius: 0.09,
  strength: 0.65,
  invert: false,
  protectEyesMouth: true,
};

// Unified Undo / Redo stacks ({ state, sculptDeltas })
const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 30;
let dragStartSnapshot = null;
let strokeStartSnapshot = null;
let mocapStartSec = 0;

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
const elBtnPoseMocap = document.getElementById('btn-pose-mocap');
const elBtnSym = document.getElementById('btn-symmetry');
const elBtnWire = document.getElementById('btn-wireframe');
const elBtnVpSculpt = document.getElementById('btn-vp-sculpt');
const elBtnUnreal = document.getElementById('btn-unreal-toggle');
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

let _lastSavedSculptRef = null;
let _sculptDirty = false;

function captureSnapshot(includeSculptClone = false) {
  let sculptSnap = null;
  if (solver && solver.hasSculptDeltas()) {
    if (includeSculptClone || _sculptDirty || !_lastSavedSculptRef) {
      _lastSavedSculptRef = solver.cloneSculptDeltas();
      _sculptDirty = false;
    }
    sculptSnap = _lastSavedSculptRef;
  }
  return {
    state: cloneState(state),
    sculptDeltas: sculptSnap,
  };
}

function restoreSnapshot(snap) {
  state = cloneState(snap.state);
  if (solver) solver.restoreSculptDeltas(snap.sculptDeltas);
  _lastSavedSculptRef = snap.sculptDeltas;
  _sculptDirty = false;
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
    const compact = {
      pose: state.pose === 'mocap' ? 'apose' : state.pose,
      symmetry: state.symmetry,
      unrealRange: state.unrealRange,
      sliders: state.sliders,
      sculpt_deltas_f32_b64:
        solver && solver.hasSculptDeltas() ? float32ToBase64(solver.sculptDeltas) : null,
    };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore quota errors (e.g. private browsing)
  }
}

function loadAutosave() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.sliders === 'object') {
      return {
        state: {
          pose: parsed.pose === 'tpose' ? 'tpose' : 'apose',
          symmetry: parsed.symmetry !== undefined ? Boolean(parsed.symmetry) : true,
          unrealRange: parsed.unrealRange !== undefined ? Boolean(parsed.unrealRange) : true,
          sliders: parsed.sliders || {},
        },
        sculptB64: parsed.sculpt_deltas_f32_b64 || null,
      };
    }
  } catch {
    // Ignore malformed autosave
  }
  return null;
}

function syncSculptModeUI() {
  const mocapActive = Boolean(mocapStudio && mocapStudio.isControllingPose());
  const active = sculptTool.enabled && state.pose !== 'mocap' && !mocapActive;
  elBtnVpSculpt.setAttribute('aria-pressed', String(active));
  elStage.classList.toggle('sculpt-active', active);
  if (viewport) {
    viewport.setSculptEnabled(active);
    viewport.setSculptConfig({
      brush: sculptTool.brush,
      radius: sculptTool.radius,
      strength: sculptTool.strength,
      invert: sculptTool.invert,
      mirrorX: state.symmetry,
      protectEyesMouth: sculptTool.protectEyesMouth,
    });
  }
  if (activeTab === 'sculpt') {
    const modeBtns = elDrawerBody.querySelectorAll('[data-sculpt-mode]');
    modeBtns.forEach((b) => {
      const isSculptBtn = b.dataset.sculptMode === 'sculpt';
      b.classList.toggle('active', isSculptBtn ? active : !active);
    });
    const symToggle = elDrawerBody.querySelector('#sculpt-opt-mirror');
    if (symToggle) symToggle.checked = state.symmetry;
  }
}

function setSculptEnabled(enabled, announce = false) {
  let closedPreview = false;
  if (enabled) {
    if (mocapStudio) {
      if (mocapStudio.isControllingPose()) {
        mocapStudio.stopCamera();
        mocapStudio.stopPlayback();
      }
      mocapStudio.clearManualTongue();
    }
    if (hasHeadPreview()) {
      clearHeadPreview();
      closedPreview = true;
      if (activeTab === 'head') renderActiveTab();
      evaluateAndRender(false);
    }
    if (state.pose === 'mocap') {
      state.pose = 'apose';
      updateMocapLoop();
      evaluateAndRender();
    }
  }
  sculptTool.enabled = Boolean(enabled);
  syncSculptModeUI();
  if (closedPreview) {
    showToast('Closed Mouth Preview for clean bind-pose sculpting');
  } else if (announce) {
    showToast(
      sculptTool.enabled
        ? 'Sculpt ON — drag mesh to sculpt, background or 2 fingers to orbit'
        : 'Orbit mode'
    );
  }
}

function updateMocapLoop() {
  if (!viewport) return;
  const studioDriving = Boolean(mocapStudio && mocapStudio.isControllingPose());

  if (studioDriving) {
    viewport.setFrameCallback((nowSec) => {
      if (mocapStudio) mocapStudio.tick(nowSec);
    });
  } else if (state.pose === 'mocap') {
    mocapStartSec = performance.now() * 0.001;
    viewport.setFrameCallback((nowSec) => {
      if (!solver || state.pose !== 'mocap') return;
      const elapsed = nowSec - mocapStartSec;
      const { packedIdentity, regions, rotationsBone } = buildSolverInputs(state, solver, elapsed);
      solver.evaluate(packedIdentity, rotationsBone, false, regions);
      viewport.updateGeometry();
    });
  } else {
    viewport.setFrameCallback(null);
  }
  syncSculptModeUI();
}

// Mouth & Tongue Open Preview state (Head tab sculpt/styling helper — auto-cleared on OBJ export)
const headPreview = { jawOpen: 0, tongueOut: 0 };
const headPreviewExpr = new Float32Array(68);

function hasHeadPreview() {
  return headPreview.jawOpen > 0.01 || headPreview.tongueOut > 0.01;
}

function clearHeadPreview() {
  headPreview.jawOpen = 0;
  headPreview.tongueOut = 0;
}

function getActiveHeadPreviewExpr() {
  if (!hasHeadPreview() || !solver || !solver.expressionPack) return null;
  const map = solver.expressionPack.nameToIndex;
  headPreviewExpr.fill(0);
  const iJaw = map['jaw_drop'];
  const iTOut = map['tongue_out'];
  if (iJaw !== undefined) headPreviewExpr[iJaw] = headPreview.jawOpen;
  if (iTOut !== undefined) headPreviewExpr[iTOut] = headPreview.tongueOut;
  return headPreviewExpr;
}

function evaluateAndRender(persist = true) {
  if (!solver || !viewport) return;
  const elapsed = state.pose === 'mocap' ? performance.now() * 0.001 - mocapStartSec : 0;
  const { packedIdentity, regions, rotationsBone } = buildSolverInputs(state, solver, elapsed);
  const symFlag = state.pose === 'mocap' ? false : state.symmetry;
  const previewExpr = getActiveHeadPreviewExpr();
  solver.evaluate(packedIdentity, rotationsBone, symFlag, regions, previewExpr);
  viewport.updateGeometry();

  const m = solver.computeMetrics();
  elMetrics.textContent = `${Math.round(m.heightCm)} cm · ${m.headsTall.toFixed(1)}h`;

  elBtnPoseA.classList.toggle('active', state.pose === 'apose');
  elBtnPoseT.classList.toggle('active', state.pose === 'tpose');
  elBtnPoseMocap.classList.toggle('active', state.pose === 'mocap');
  elBtnSym.setAttribute('aria-pressed', String(state.symmetry));
  elBtnUnreal.setAttribute('aria-pressed', String(state.unrealRange));
  elOptExportSym.checked = state.symmetry;

  syncSculptModeUI();
  if (persist) saveAutosave();
}

function formatSliderVal(v, unit = 'σ') {
  const num = Number(v) || 0;
  if (Math.abs(num) < 0.005) return `0.00${unit}`;
  return `${num > 0 ? '+' : ''}${num.toFixed(2)}${unit}`;
}

function updateSliderVisual(key, value) {
  const entry = sliderRegistry.get(key);
  if (!entry) return;
  const { input, valEl, fillEl, min, max, unit } = entry;
  const clamped = Math.max(min, Math.min(max, value));
  input.value = String(clamped);
  valEl.textContent = formatSliderVal(value, unit);
  valEl.classList.toggle('nonzero', Math.abs(value) >= 0.01);

  const pct = ((clamped - min) / (max - min)) * 100;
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

function createSliderControl({ key, label, code = '', type = 'pca', step = 0.05 }) {
  const { min, max } = getSliderBounds(type, state.unrealRange);
  const unit = type === 'region' ? '×' : 'σ';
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
    pushUndo(captureSnapshot());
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
  input.value = String(Math.max(min, Math.min(max, val)));
  input.setAttribute('aria-label', label);

  input.addEventListener('pointerdown', () => {
    dragStartSnapshot = captureSnapshot();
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
    evaluateAndRender(false);
    syncArchetypeCards();
  });

  const commitDrag = () => {
    if (dragStartSnapshot) {
      if (JSON.stringify(dragStartSnapshot.state.sliders) !== JSON.stringify(state.sliders)) {
        pushUndo(dragStartSnapshot);
        saveAutosave();
      }
      dragStartSnapshot = null;
    }
  };
  input.addEventListener('pointerup', commitDrag);
  input.addEventListener('change', commitDrag);

  let lastTap = 0;
  input.addEventListener('touchend', () => {
    const now = performance.now();
    if (now - lastTap < 280 && (state.sliders[key] || 0) !== 0) {
      pushUndo(captureSnapshot());
      delete state.sliders[key];
      activeArchetype = null;
      updateSliderVisual(key, 0);
      evaluateAndRender();
      syncArchetypeCards();
    }
    lastTap = now;
  });

  trackWrap.append(rail, centerTick, fill, input);
  row.append(meta, trackWrap);

  sliderRegistry.set(key, { input, valEl: valBtn, fillEl: fill, min, max, unit });
  updateSliderVisual(key, val);
  return row;
}

function syncArchetypeCards() {
  const cards = elDrawerBody.querySelectorAll('.archetype-card');
  cards.forEach((c) => c.classList.toggle('active', c.dataset.preset === activeArchetype));
}

function clearSliderKeys(prefixOrList) {
  pushUndo(captureSnapshot());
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
  if (mocapStudio) mocapStudio.unmount();
  elDrawerBody.innerHTML = '';

  if (activeTab === 'start') {
    renderStartTab();
  } else if (activeTab === 'props') {
    renderPropsTab();
  } else if (activeTab === 'sculpt') {
    renderSculptTab();
  } else if (activeTab === 'body') {
    renderBodyTab();
  } else if (activeTab === 'head') {
    renderHeadTab();
  } else if (activeTab === 'mocap') {
    if (mocapStudio) mocapStudio.mount(elDrawerBody);
  }
}

function renderStartTab() {
  // 1. Hyper-Unreal & Realistic Starting Archetypes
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
      pushUndo(captureSnapshot());
      state.sliders = { ...preset.values };
      if (preset.unrealRange) state.unrealRange = true;
      activeArchetype = preset.id;
      renderActiveTab();
      evaluateAndRender();
      if (viewport) viewport.frameCamera('full', ANGLES[angleIndex].id);
      showToast(`Applied ${preset.name}`);
    });
    grid.appendChild(btn);
  }
  archSec.appendChild(grid);
  elDrawerBody.appendChild(archSec);

  // 2. Primary Silhouette Controls
  const macroSec = document.createElement('div');
  macroSec.className = 'panel-section';
  macroSec.innerHTML = `<div class="section-head"><span class="section-title">Primary Silhouette</span></div>`;
  macroSec.append(
    createSliderControl({ key: 'spca_0', label: 'Overall Height', code: 'skel_pca_00', type: 'pca' }),
    createSliderControl({ key: 'reg_head_scale', label: 'Head Scale', code: 'joint-safe', type: 'region' }),
    createSliderControl({ key: 'body_0', label: 'Body Mass / Weight', code: 'body_000', type: 'pca' }),
    createSliderControl({ key: 'reg_waist_w', label: 'Waist Width', code: 'x-scale', type: 'region' }),
    createSliderControl({ key: 'reg_hip_w', label: 'Hip / Pelvis Width', code: 'x-scale', type: 'region' }),
    createSliderControl({ key: 'bone_sh_width', label: 'Shoulder Span', code: 'skel_arm', type: 'bone' })
  );
  elDrawerBody.appendChild(macroSec);

  // 3. Smart & Bizarre Randomizer
  const randSec = document.createElement('div');
  randSec.className = 'panel-section';
  randSec.innerHTML = `<div class="section-head"><span class="section-title">Explore Random Bases</span></div>`;

  const randGrid = document.createElement('div');
  randGrid.className = 'random-grid';
  [
    ['bizarre', 'Bizarre'],
    ['proportions', 'Props'],
    ['body', 'Body'],
    ['face', 'Head'],
  ].forEach(([scope, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rand-chip';
    b.textContent = label;
    b.addEventListener('click', () => {
      pushUndo(captureSnapshot());
      state = randomizeState(state, scope, randomStrength, solver);
      activeArchetype = null;
      renderActiveTab();
      evaluateAndRender();
    });
    randGrid.appendChild(b);
  });
  randSec.appendChild(randGrid);

  const strRow = document.createElement('div');
  strRow.className = 'slider-row';
  strRow.innerHTML = `
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Randomize Intensity</span></div>
      <span id="rand-strength-val" class="slider-val">${randomStrength.toFixed(1)}×</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="rand-strength-fill" class="slider-fill" style="left:0%;width:${((randomStrength - 0.3) / 1.7) * 100}%"></div>
      <input id="rand-strength-input" class="sculpt-range" type="range" min="0.3" max="2.0" step="0.1" value="${randomStrength}" aria-label="Randomize intensity" />
    </div>
  `;
  const strInput = strRow.querySelector('#rand-strength-input');
  const strVal = strRow.querySelector('#rand-strength-val');
  const strFill = strRow.querySelector('#rand-strength-fill');
  strInput.addEventListener('input', () => {
    randomStrength = parseFloat(strInput.value);
    strVal.textContent = `${randomStrength.toFixed(1)}×`;
    strFill.style.width = `${((randomStrength - 0.3) / 1.7) * 100}%`;
  });
  randSec.appendChild(strRow);
  elDrawerBody.appendChild(randSec);
}

function renderPropsTab() {
  // 1. Direct Joint-Anchored Regional Proportions (15 controls)
  for (let gIdx = 0; gIdx < REGION_GROUPS.length; gIdx++) {
    const group = REGION_GROUPS[gIdx];
    const sec = document.createElement('div');
    sec.className = 'panel-section';
    const head = document.createElement('div');
    head.className = 'section-head';
    head.innerHTML = `<span class="section-title">${group.section}</span>`;

    if (gIdx === 0) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'section-action';
      resetBtn.textContent = 'Reset Props';
      resetBtn.addEventListener('click', () => {
        const keys = [
          ...REGION_GROUPS.flatMap((g) => g.items.map((it) => it.key)),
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
          code: item.code,
          type: 'region',
        })
      );
    }
    elDrawerBody.appendChild(sec);
  }

  // 2. Granular Bone Lengths (all 61 GNM skel_* bones)
  for (const group of BONE_GROUPS) {
    const sec = document.createElement('div');
    sec.className = 'panel-section';
    sec.innerHTML = `<div class="section-head"><span class="section-title">${group.section}</span></div>`;
    for (const item of group.items) {
      sec.appendChild(
        createSliderControl({
          key: item.key,
          label: item.label,
          type: 'bone',
        })
      );
    }
    elDrawerBody.appendChild(sec);
  }

  // 3. Correlated Skeletal PCA (collapsible)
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
        type: 'pca',
      })
    );
  }
  elDrawerBody.appendChild(details);
}

function renderSculptTab() {
  // 1. Orbit / Sculpt Mode Switch
  const modeRow = document.createElement('div');
  modeRow.className = 'mode-switch-row';
  modeRow.innerHTML = `
    <button type="button" class="mode-switch-btn${!sculptTool.enabled ? ' active' : ''}" data-sculpt-mode="orbit">Orbit Camera</button>
    <button type="button" class="mode-switch-btn${sculptTool.enabled ? ' active' : ''}" data-sculpt-mode="sculpt">Sculpt Mesh</button>
  `;
  modeRow.querySelectorAll('[data-sculpt-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setSculptEnabled(btn.dataset.sculptMode === 'sculpt', false);
    });
  });
  elDrawerBody.appendChild(modeRow);

  const hint = document.createElement('div');
  hint.className = 'sculpt-hint';
  hint.textContent =
    'In Sculpt mode: drag directly on the character to sculpt, drag empty background (or use 2 fingers) to orbit & zoom. Strokes stay attached to the GNM mocap rig.';
  elDrawerBody.appendChild(hint);

  // 2. Brush Picker
  const brushSec = document.createElement('div');
  brushSec.className = 'panel-section';
  brushSec.innerHTML = `<div class="section-head"><span class="section-title">Sculpt Brush</span></div>`;

  const brushGrid = document.createElement('div');
  brushGrid.className = 'brush-grid';
  for (const b of BRUSHES) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `brush-card${sculptTool.brush === b.id ? ' active' : ''}`;
    card.dataset.brush = b.id;
    card.innerHTML = `<span class="brush-name">${b.name}</span><span class="brush-sub">${b.sub}</span>`;
    card.addEventListener('click', () => {
      sculptTool.brush = b.id;
      if (!sculptTool.enabled) setSculptEnabled(true, false);
      brushGrid.querySelectorAll('.brush-card').forEach((c) => {
        c.classList.toggle('active', c.dataset.brush === b.id);
      });
      syncSculptModeUI();
    });
    brushGrid.appendChild(card);
  }
  brushSec.appendChild(brushGrid);

  // Invert (Add / Sub) toggle
  const invCard = document.createElement('label');
  invCard.className = 'inline-toggle-card';
  invCard.innerHTML = `
    <div>
      <div class="toggle-title">Subtract / Carve (Invert Brush)</div>
      <div class="toggle-desc">Push inward with Inflate or carve with Clay</div>
    </div>
    <input id="sculpt-opt-invert" type="checkbox" class="switch-input" ${sculptTool.invert ? 'checked' : ''} />
  `;
  invCard.querySelector('#sculpt-opt-invert').addEventListener('change', (e) => {
    sculptTool.invert = e.target.checked;
    syncSculptModeUI();
  });
  brushSec.appendChild(invCard);

  // Brush Radius slider (2 cm .. 26 cm)
  const radRow = document.createElement('div');
  radRow.className = 'slider-row';
  const radPct = ((sculptTool.radius - 0.02) / 0.24) * 100;
  radRow.innerHTML = `
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Brush Size</span></div>
      <span id="brush-rad-val" class="slider-val">${Math.round(sculptTool.radius * 100)} cm</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="brush-rad-fill" class="slider-fill" style="left:0%;width:${radPct}%"></div>
      <input id="brush-rad-input" class="sculpt-range" type="range" min="0.02" max="0.26" step="0.005" value="${sculptTool.radius}" aria-label="Brush size" />
    </div>
  `;
  const radInput = radRow.querySelector('#brush-rad-input');
  const radVal = radRow.querySelector('#brush-rad-val');
  const radFill = radRow.querySelector('#brush-rad-fill');
  radInput.addEventListener('input', () => {
    sculptTool.radius = parseFloat(radInput.value);
    radVal.textContent = `${Math.round(sculptTool.radius * 100)} cm`;
    radFill.style.width = `${((sculptTool.radius - 0.02) / 0.24) * 100}%`;
    syncSculptModeUI();
  });
  brushSec.appendChild(radRow);

  // Brush Strength slider (10% .. 100%)
  const strRow = document.createElement('div');
  strRow.className = 'slider-row';
  const strPct = ((sculptTool.strength - 0.1) / 0.9) * 100;
  strRow.innerHTML = `
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Brush Strength</span></div>
      <span id="brush-str-val" class="slider-val">${Math.round(sculptTool.strength * 100)}%</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="brush-str-fill" class="slider-fill" style="left:0%;width:${strPct}%"></div>
      <input id="brush-str-input" class="sculpt-range" type="range" min="0.1" max="1.0" step="0.05" value="${sculptTool.strength}" aria-label="Brush strength" />
    </div>
  `;
  const strInput = strRow.querySelector('#brush-str-input');
  const strVal = strRow.querySelector('#brush-str-val');
  const strFill = strRow.querySelector('#brush-str-fill');
  strInput.addEventListener('input', () => {
    sculptTool.strength = parseFloat(strInput.value);
    strVal.textContent = `${Math.round(sculptTool.strength * 100)}%`;
    strFill.style.width = `${((sculptTool.strength - 0.1) / 0.9) * 100}%`;
    syncSculptModeUI();
  });
  brushSec.appendChild(strRow);
  elDrawerBody.appendChild(brushSec);

  // 3. Symmetry & Symmetrize Actions
  const symSec = document.createElement('div');
  symSec.className = 'panel-section';
  symSec.innerHTML = `<div class="section-head"><span class="section-title">Symmetry & Mirroring</span></div>`;

  const mirCard = document.createElement('label');
  mirCard.className = 'inline-toggle-card';
  mirCard.innerHTML = `
    <div>
      <div class="toggle-title">Live X-Mirror Symmetry</div>
      <div class="toggle-desc">Mirrors strokes & mesh cleanly across X = 0</div>
    </div>
    <input id="sculpt-opt-mirror" type="checkbox" class="switch-input" ${state.symmetry ? 'checked' : ''} />
  `;
  mirCard.querySelector('#sculpt-opt-mirror').addEventListener('change', (e) => {
    pushUndo(captureSnapshot());
    state.symmetry = e.target.checked;
    evaluateAndRender();
  });
  symSec.appendChild(mirCard);

  const symGrid = document.createElement('div');
  symGrid.className = 'sym-actions-grid';
  [
    ['avg', 'Symmetrize Avg'],
    ['l2r', 'Mirror L → R'],
    ['r2l', 'Mirror R → L'],
  ].forEach(([mode, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sym-action-btn';
    b.dataset.symAction = mode;
    b.textContent = lbl;
    b.addEventListener('click', () => {
      if (!solver) return;
      pushUndo(captureSnapshot(true));
      solver.symmetrizeSculptDeltas(mode);
      _sculptDirty = true;
      state.symmetry = true;
      evaluateAndRender();
      showToast(`Applied ${lbl}`);
    });
    symGrid.appendChild(b);
  });
  symSec.appendChild(symGrid);
  elDrawerBody.appendChild(symSec);

  // 4. Mocap Protection & Clear Sculpt
  const safeSec = document.createElement('div');
  safeSec.className = 'panel-section';
  safeSec.innerHTML = `<div class="section-head"><span class="section-title">GNM Mocap Safety</span></div>`;

  const protCard = document.createElement('label');
  protCard.className = 'inline-toggle-card';
  protCard.innerHTML = `
    <div>
      <div class="toggle-title">Protect Eyes & Mouth Interior</div>
      <div class="toggle-desc">Keeps eyeballs, teeth & tongue aligned for GNM facial mocap</div>
    </div>
    <input id="sculpt-opt-protect" type="checkbox" class="switch-input" ${sculptTool.protectEyesMouth ? 'checked' : ''} />
  `;
  protCard.querySelector('#sculpt-opt-protect').addEventListener('change', (e) => {
    sculptTool.protectEyesMouth = e.target.checked;
    syncSculptModeUI();
  });
  safeSec.appendChild(protCard);

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.id = 'btn-clear-sculpt';
  clearBtn.className = 'danger-btn';
  clearBtn.textContent = 'Clear Sculpt Strokes (Keep Proportions)';
  clearBtn.addEventListener('click', () => {
    if (!solver || !solver.hasSculptDeltas()) {
      showToast('No sculpt strokes to clear');
      return;
    }
    pushUndo(captureSnapshot(true));
    solver.clearSculptDeltas();
    _sculptDirty = true;
    evaluateAndRender();
    showToast('Cleared sculpt strokes');
  });
  safeSec.appendChild(clearBtn);
  elDrawerBody.appendChild(safeSec);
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
        type: 'pca',
      })
    );
  }
  elDrawerBody.appendChild(sec);
}

function renderHeadTab() {
  // 0. Mouth & Tongue Open Preview + Tongue Proportions (with Painted Anatomy!)
  const tonguePrevSec = document.createElement('div');
  tonguePrevSec.className = 'panel-section take-deck';
  const tpHead = document.createElement('div');
  tpHead.className = 'section-head';
  tpHead.innerHTML = `<span class="section-title">Tongue & Mouth Preview</span>`;

  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.id = 'btn-head-open-mouth';
  openBtn.className = `section-action${hasHeadPreview() ? ' active-action' : ''}`;
  openBtn.textContent = hasHeadPreview() ? 'Close Mouth' : 'Open Mouth & Tongue';
  openBtn.addEventListener('click', async () => {
    if (hasHeadPreview()) {
      clearHeadPreview();
      renderActiveTab();
      evaluateAndRender(false);
    } else {
      try {
        if (mocapStudio) await mocapStudio.ensureExpressionsLoaded();
        headPreview.jawOpen = 0.72;
        headPreview.tongueOut = 0.95;
        setCameraFrame('head');
        renderActiveTab();
        evaluateAndRender(false);
      } catch {
        showToast('Could not load facial expression pack');
      }
    }
  });
  tpHead.appendChild(openBtn);
  tonguePrevSec.appendChild(tpHead);

  const addPreviewSlider = (id, label, key, max) => {
    const val = headPreview[key];
    const row = document.createElement('div');
    row.className = 'slider-row';
    row.innerHTML = `
      <div class="slider-meta">
        <div class="slider-label-wrap"><span class="slider-label">${label}</span><span class="slider-code">preview</span></div>
        <span class="slider-val">${Math.round(val * 100)}%</span>
      </div>
      <div class="slider-track-wrap">
        <div class="slider-rail"></div>
        <div class="slider-fill" style="left:0%;width:${(val / max) * 100}%"></div>
        <input id="${id}" class="sculpt-range" type="range" min="0" max="${max}" step="0.05" value="${val}" aria-label="${label}" />
      </div>
    `;
    const inp = row.querySelector('input');
    const valEl = row.querySelector('.slider-val');
    const fillEl = row.querySelector('.slider-fill');
    inp.addEventListener('input', async () => {
      const v = parseFloat(inp.value);
      headPreview[key] = v;
      valEl.textContent = `${Math.round(v * 100)}%`;
      fillEl.style.width = `${(v / max) * 100}%`;
      openBtn.textContent = hasHeadPreview() ? 'Close Mouth' : 'Open Mouth & Tongue';
      if (v > 0.01 && mocapStudio && !solver.expressionPack) {
        await mocapStudio.ensureExpressionsLoaded().catch(() => {});
      }
      evaluateAndRender(false);
    });
    tonguePrevSec.appendChild(row);
  };

  addPreviewSlider('head-prev-jaw', 'Preview Jaw Open', 'jawOpen', 1.2);
  addPreviewSlider('head-prev-tongue', 'Preview Tongue Out', 'tongueOut', 1.4);

  // Direct Tongue Proportions sliders right here for instant visual feedback
  tonguePrevSec.append(
    createSliderControl({ key: 'reg_tongue_len', label: 'Tongue Length', code: 'z-out', type: 'region' }),
    createSliderControl({ key: 'reg_tongue_width', label: 'Tongue Width', code: 'x-scale', type: 'region' }),
    createSliderControl({ key: 'reg_tongue_thick', label: 'Tongue Thickness', code: 'y-scale', type: 'region' })
  );
  elDrawerBody.appendChild(tonguePrevSec);

  const sec = document.createElement('div');
  sec.className = 'panel-section';
  const head = document.createElement('div');
  head.className = 'section-head';
  head.innerHTML = `<span class="section-title">Head & Face (${solver.counts.face} PCA)</span>`;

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
    clearHeadPreview();
    const keys = [
      'reg_tongue_len',
      'reg_tongue_width',
      'reg_tongue_thick',
      ...Array.from({ length: solver.counts.face }, (_, i) => `face_${i}`),
      ...Array.from({ length: solver.counts.eyes }, (_, i) => `eyes_${i}`),
      ...Array.from({ length: solver.counts.hand }, (_, i) => `hand_${i}`),
    ];
    clearSliderKeys(keys);
    renderActiveTab();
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
        type: 'pca',
      })
    );
  }
  elDrawerBody.appendChild(sec);

  // Eyeballs
  const eyeSec = document.createElement('div');
  eyeSec.className = 'panel-section';
  eyeSec.innerHTML = `<div class="section-head"><span class="section-title">Eyeballs (${solver.counts.eyes})</span></div>`;
  for (let i = 0; i < solver.counts.eyes; i++) {
    eyeSec.appendChild(
      createSliderControl({
        key: `eyes_${i}`,
        label: EYE_MODE_HINTS[i] || `Eyes ${i + 1}`,
        code: `eyes_${String(i).padStart(3, '0')}`,
        type: 'pca',
      })
    );
  }
  elDrawerBody.appendChild(eyeSec);

  // Hands (collapsible with quick Frame Hand chip)
  const handSec = document.createElement('div');
  handSec.className = 'panel-section';
  const handHead = document.createElement('div');
  handHead.className = 'section-head';
  handHead.innerHTML = `<span class="section-title">Hands (${solver.counts.hand})</span>`;
  const frameHandBtn = document.createElement('button');
  frameHandBtn.type = 'button';
  frameHandBtn.className = 'section-action';
  frameHandBtn.textContent = 'Frame Hand';
  frameHandBtn.addEventListener('click', () => setCameraFrame('hand'));
  handHead.appendChild(frameHandBtn);
  handSec.appendChild(handHead);

  for (let i = 0; i < solver.counts.hand; i++) {
    handSec.appendChild(
      createSliderControl({
        key: `hand_${i}`,
        label: HAND_MODE_HINTS[i] || `Hand Shape ${i + 1}`,
        code: `hand_${String(i).padStart(3, '0')}`,
        type: 'pca',
      })
    );
  }
  elDrawerBody.appendChild(handSec);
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
  // Pause live mocap camera, take playback, Rig preview, or Mouth/Tongue Preview so OBJ exports clean bind pose
  if (mocapStudio) {
    if (mocapStudio.isControllingPose()) {
      mocapStudio.stopCamera();
      mocapStudio.stopPlayback();
    }
    mocapStudio.clearManualTongue();
  }
  if (hasHeadPreview()) {
    clearHeadPreview();
    if (activeTab === 'head') renderActiveTab();
  }
  if (state.pose === 'mocap') {
    state.pose = 'apose';
  }
  updateMocapLoop();
  evaluateAndRender(false);
  elOptExportSym.checked = state.symmetry;
  elBtnShareObj.hidden = !canNativeShareFiles();
  updateExportSummary();
  elExportModal.hidden = false;
}

async function runObjExport(preferShare) {
  if (!solver) return;
  const baseName = (elExportFilename.value || 'diva_gnm_base').trim().replace(/\.obj$/i, '');
  const filename = `${baseName || 'diva_gnm_base'}.obj`;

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
    showToast('Storage full — export as .JSON to back up');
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
    const tag = slot.hasSculpt ? ' · Sculpted' : '';
    const nameEl = document.createElement('div');
    nameEl.className = 'save-item-name';
    nameEl.textContent = slot.name;
    const metaEl = document.createElement('div');
    metaEl.className = 'save-item-meta';
    metaEl.textContent = `${slot.heightCm} cm · ${(slot.pose || 'apose').toUpperCase()}${tag} · ${slot.date}`;
    info.append(nameEl, metaEl);
    const loadSlot = () => {
      pushUndo(captureSnapshot());
      state = cloneState(slot.state);
      if (slot.sculptB64 && solver) {
        solver.restoreSculptDeltas(base64ToFloat32(slot.sculptB64));
      } else if (solver) {
        solver.clearSculptDeltas();
      }
      activeArchetype = null;
      updateMocapLoop();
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
  // Pose A / T / Rig (Mocap Test)
  [elBtnPoseA, elBtnPoseT, elBtnPoseMocap].forEach((btn) => {
    btn.addEventListener('click', () => {
      if (mocapStudio && mocapStudio.isControllingPose()) {
        mocapStudio.stopCamera();
        mocapStudio.stopPlayback();
      }
      const pose = btn.dataset.pose;
      if (state.pose === pose) return;
      if (pose !== 'mocap') pushUndo(captureSnapshot());
      state.pose = pose;
      updateMocapLoop();
      evaluateAndRender();
      if (pose === 'mocap') {
        showToast('Playing GNM 88-joint mocap articulation test');
      }
    });
  });

  // Symmetry toggle
  elBtnSym.addEventListener('click', () => {
    pushUndo(captureSnapshot());
    state.symmetry = !state.symmetry;
    evaluateAndRender();
    showToast(state.symmetry ? 'X-Symmetry ON (Live mirror active)' : 'X-Symmetry OFF (Asymmetric mode)');
  });

  // Viewport quick Sculpt toggle
  elBtnVpSculpt.addEventListener('click', () => {
    setSculptEnabled(!sculptTool.enabled, true);
  });

  // Unreal range toggle
  elBtnUnreal.addEventListener('click', () => {
    state.unrealRange = !state.unrealRange;
    elBtnUnreal.setAttribute('aria-pressed', String(state.unrealRange));
    renderActiveTab();
    saveAutosave();
    showToast(
      state.unrealRange
        ? 'Unreal Range ON (±7.5σ bones, ±2.2× regions)'
        : 'Standard Range (±3σ bones, ±1.2× regions)'
    );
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
      // Automatically engage Sculpt mode when opening Sculpt tab
      if (tab === 'sculpt' && !sculptTool.enabled) {
        setSculptEnabled(true, false);
      }
      renderActiveTab();
    });
  });

  // Undo / Redo
  elBtnUndo.addEventListener('click', () => {
    if (undoStack.length === 0) return;
    redoStack.push(captureSnapshot());
    restoreSnapshot(undoStack.pop());
    activeArchetype = null;
    updateHistoryButtons();
    updateMocapLoop();
    renderActiveTab();
    evaluateAndRender();
  });

  elBtnRedo.addEventListener('click', () => {
    if (redoStack.length === 0) return;
    undoStack.push(captureSnapshot());
    restoreSnapshot(redoStack.pop());
    activeArchetype = null;
    updateHistoryButtons();
    updateMocapLoop();
    renderActiveTab();
    evaluateAndRender();
  });

  // Quick Bizarre Roll
  document.getElementById('btn-quick-random').addEventListener('click', () => {
    pushUndo(captureSnapshot());
    state = randomizeState(state, 'bizarre', randomStrength, solver);
    activeArchetype = null;
    renderActiveTab();
    evaluateAndRender();
  });

  // Reset All
  document.getElementById('btn-reset-all').addEventListener('click', () => {
    pushUndo(captureSnapshot());
    clearHeadPreview();
    if (mocapStudio) mocapStudio.clearManualTongue();
    state = createEmptyState();
    if (solver) solver.clearSculptDeltas();
    activeArchetype = 'neutral';
    updateMocapLoop();
    renderActiveTab();
    evaluateAndRender();
    if (viewport) viewport.frameCamera('full', ANGLES[angleIndex].id);
    showToast('Reset proportions & sculpt strokes');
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
    const name =
      elSaveSlotName.value.trim() ||
      `Diva Base ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const m = solver.computeMetrics();
    const hasSculpt = solver.hasSculptDeltas();
    const slots = getSavedSlots();
    slots.unshift({
      id: `${Date.now()}`,
      name,
      heightCm: Math.round(m.heightCm),
      pose: state.pose === 'mocap' ? 'apose' : state.pose,
      hasSculpt,
      date: new Date().toLocaleDateString(),
      state: cloneState({ ...state, pose: state.pose === 'mocap' ? 'apose' : state.pose }),
      sculptB64: hasSculpt ? float32ToBase64(solver.sculptDeltas) : null,
    });
    setSavedSlots(slots.slice(0, 20));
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
        pushUndo(captureSnapshot());
        state = {
          pose: data.app_state.pose === 'tpose' ? 'tpose' : 'apose',
          symmetry: data.app_state.symmetry !== undefined ? Boolean(data.app_state.symmetry) : true,
          unrealRange: data.app_state.unrealRange !== undefined ? Boolean(data.app_state.unrealRange) : true,
          sliders: { ...data.app_state.sliders },
        };
        if (data.app_state.sculpt_deltas_f32_b64 && solver) {
          solver.restoreSculptDeltas(base64ToFloat32(data.app_state.sculpt_deltas_f32_b64));
        } else if (solver) {
          solver.clearSculptDeltas();
        }
        activeArchetype = null;
        updateMocapLoop();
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
      state = restored.state;
      if (restored.sculptB64) {
        solver.restoreSculptDeltas(base64ToFloat32(restored.sculptB64));
      }
      activeArchetype =
        Object.keys(state.sliders).length === 0 && !solver.hasSculptDeltas() ? 'neutral' : null;
    }

    viewport = new SculptViewport(elCanvas, solver);
    viewport.onStrokeStart = () => {
      strokeStartSnapshot = captureSnapshot(true);
    };
    viewport.onMeshSculpted = () => {
      _sculptDirty = true;
      evaluateAndRender(false);
    };
    viewport.onStrokeEnd = (modified) => {
      if (modified && strokeStartSnapshot) {
        _sculptDirty = true;
        pushUndo(strokeStartSnapshot);
        saveAutosave();
      }
      strokeStartSnapshot = null;
    };

    mocapStudio = new MocapStudioController({
      solver,
      viewport,
      getState: () => state,
      onPoseOverrideChange: (isDriving) => {
        if (isDriving && state.pose === 'mocap') {
          state.pose = 'apose';
        }
        updateMocapLoop();
        if (!isDriving) evaluateAndRender(false);
      },
      evaluateFrame: (rotationsBone, openxrWeights, rootTranslation, pupilDilation = 0) => {
        const { packedIdentity, regions } = buildSolverInputs(state, solver);
        solver.evaluate(
          packedIdentity,
          rotationsBone,
          false,
          regions,
          openxrWeights,
          rootTranslation,
          pupilDilation
        );
        viewport.updateGeometry();
      },
      showToast,
    });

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
