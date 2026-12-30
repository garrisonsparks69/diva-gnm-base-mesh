/**
 * IndexedDB Take Manager, frame recorder, smooth take sampler, trim slicer,
 * and demo take generator for Diva GNM Base Mesh motion capture + voice.
 */

import { buildMocapFrameRotations } from '../gnm/controls.js';
import { encodeWavFromFloat32, trimWavArrayBuffer } from './audio.js';

const DB_NAME = 'diva_gnm_takes_db';
const DB_VERSION = 1;
const STORE_NAME = 'takes';

export class TakeRecorder {
  constructor(numJoints = 64, numExpr = 68) {
    this.numJoints = numJoints;
    this.numExpr = numExpr;
    this.recording = false;
    this.startMs = 0;
    this.timestamps = [];
    this.rotFrames = [];
    this.transFrames = [];
    this.exprFrames = [];
    this.pupilFrames = [];
  }

  start() {
    this.recording = true;
    this.startMs = performance.now();
    this.timestamps = [];
    this.rotFrames = [];
    this.transFrames = [];
    this.exprFrames = [];
    this.pupilFrames = [];
  }

  pushFrame(rotations, translation, expressions, pupilDilation = 0, nowMs = performance.now()) {
    if (!this.recording) return;
    const tSec = Math.max(0, (nowMs - this.startMs) * 0.001);
    this.timestamps.push(tSec);
    this.rotFrames.push(new Float32Array(rotations));
    this.transFrames.push(new Float32Array(translation));
    this.exprFrames.push(new Float32Array(expressions));
    this.pupilFrames.push(Number(pupilDilation) || 0);
  }

  getElapsedSec() {
    if (!this.recording) return 0;
    return Math.max(0, (performance.now() - this.startMs) * 0.001);
  }

  stop(meta = {}, audioResult = null) {
    this.recording = false;
    const N = this.timestamps.length;
    const J3 = this.numJoints * 3;
    const E = this.numExpr;

    const ts = new Float32Array(N);
    const rots = new Float32Array(N * J3);
    const trans = new Float32Array(N * 3);
    const exprs = new Float32Array(N * E);
    const pupils = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      ts[i] = this.timestamps[i];
      rots.set(this.rotFrames[i], i * J3);
      trans.set(this.transFrames[i], i * 3);
      exprs.set(this.exprFrames[i], i * E);
      pupils[i] = this.pupilFrames[i] || 0;
    }

    const motionDur = N > 0 ? ts[N - 1] : 0;
    const audioDur = audioResult ? audioResult.durationSec : 0;
    const durationSec = Math.max(motionDur, audioDur, 0.05);
    const fps = N > 1 && motionDur > 0.05 ? Math.round((N - 1) / motionDur) : 30;

    this.timestamps = [];
    this.rotFrames = [];
    this.transFrames = [];
    this.exprFrames = [];
    this.pupilFrames = [];

    return {
      id: `take_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      slate: meta.slate || 'Scene 01',
      takeNumber: meta.takeNumber || 1,
      name: meta.name || `${meta.slate || 'Scene 01'} — Take ${String(meta.takeNumber || 1).padStart(2, '0')}`,
      createdAt: new Date().toISOString(),
      mode: meta.mode || 'upper',
      favorite: false,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      notes: meta.notes || '',
      fps,
      durationSec,
      trimInSec: 0,
      trimOutSec: durationSec,
      frameCount: N,
      numJoints: this.numJoints,
      numExpr: E,
      timestamps: ts,
      rotations: rots,
      translations: trans,
      expressions: exprs,
      pupils,
      hasAudio: Boolean(audioResult && audioResult.wavBuffer),
      audioSampleRate: audioResult ? audioResult.sampleRate : 0,
      audioWav: audioResult ? audioResult.wavBuffer : null,
    };
  }
}

/**
 * Sample interpolated rotations, translation, 68 OpenXR expressions, and
 * optional pupil dilation at time tSec. Returns interpolated pupilDilation.
 */
export function sampleTakeAtTime(take, tSec, outRot, outTrans, outExpr) {
  const N = take.frameCount;
  if (N === 0) {
    outRot.fill(0);
    outTrans.fill(0);
    outExpr.fill(0);
    return 0;
  }
  const ts = take.timestamps;
  const J3 = (take.numJoints || 64) * 3;
  const E = take.numExpr || 68;
  const pupils = take.pupils;

  if (N === 1 || tSec <= ts[0]) {
    outRot.set(take.rotations.subarray(0, J3));
    outTrans.set(take.translations.subarray(0, 3));
    outExpr.set(take.expressions.subarray(0, E));
    return pupils ? pupils[0] || 0 : 0;
  }
  if (tSec >= ts[N - 1]) {
    const last = N - 1;
    outRot.set(take.rotations.subarray(last * J3, (last + 1) * J3));
    outTrans.set(take.translations.subarray(last * 3, (last + 1) * 3));
    outExpr.set(take.expressions.subarray(last * E, (last + 1) * E));
    return pupils ? pupils[last] || 0 : 0;
  }

  // Binary search for surrounding frames [lo, lo+1]
  let lo = 0;
  let hi = N - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (ts[mid] <= tSec) lo = mid;
    else hi = mid;
  }

  const dt = ts[hi] - ts[lo];
  const f = dt > 1e-6 ? (tSec - ts[lo]) / dt : 0;
  const omf = 1 - f;

  const r0 = lo * J3, r1 = hi * J3;
  for (let i = 0; i < J3; i++) {
    outRot[i] = take.rotations[r0 + i] * omf + take.rotations[r1 + i] * f;
  }
  const t0 = lo * 3, t1 = hi * 3;
  for (let i = 0; i < 3; i++) {
    outTrans[i] = take.translations[t0 + i] * omf + take.translations[t1 + i] * f;
  }
  const e0 = lo * E, e1 = hi * E;
  for (let i = 0; i < E; i++) {
    outExpr[i] = take.expressions[e0 + i] * omf + take.expressions[e1 + i] * f;
  }
  return pupils ? (pupils[lo] || 0) * omf + (pupils[hi] || 0) * f : 0;
}

/**
 * Return a trimmed, time-rebased (0..dur) copy of a Take for export.
 * Also trims the PCM WAV buffer sample-accurately to match [trimInSec, trimOutSec].
 */
export function getTrimmedTakeData(take) {
  const inSec = Math.max(0, take.trimInSec || 0);
  const outSec = Math.max(inSec + 0.05, Math.min(take.durationSec, take.trimOutSec ?? take.durationSec));
  const dur = outSec - inSec;
  const J3 = (take.numJoints || 64) * 3;
  const E = take.numExpr || 68;

  // Resample cleanly at take's nominal fps (clamped 24..60) for uniform-rate DCC export
  const targetFps = Math.max(24, Math.min(60, take.fps || 30));
  const frameCount = Math.max(2, Math.round(dur * targetFps) + 1);
  const timestamps = new Float32Array(frameCount);
  const rotations = new Float32Array(frameCount * J3);
  const translations = new Float32Array(frameCount * 3);
  const expressions = new Float32Array(frameCount * E);
  const pupils = new Float32Array(frameCount);

  const tmpRot = new Float32Array(J3);
  const tmpTrans = new Float32Array(3);
  const tmpExpr = new Float32Array(E);

  for (let i = 0; i < frameCount; i++) {
    const relT = Math.min(dur, i / targetFps);
    timestamps[i] = relT;
    pupils[i] = sampleTakeAtTime(take, inSec + relT, tmpRot, tmpTrans, tmpExpr);
    rotations.set(tmpRot, i * J3);
    translations.set(tmpTrans, i * 3);
    expressions.set(tmpExpr, i * E);
  }

  const audioWav =
    take.hasAudio && take.audioWav
      ? trimWavArrayBuffer(take.audioWav, inSec, outSec)
      : null;

  return {
    ...take,
    fps: targetFps,
    durationSec: dur,
    trimInSec: 0,
    trimOutSec: dur,
    frameCount,
    timestamps,
    rotations,
    translations,
    expressions,
    pupils,
    hasAudio: Boolean(audioWav),
    audioWav,
  };
}

/**
 * Generate a 4-second synthetic test take (body + face expressions + synced WAV)
 * so users can test playback, scrubbing, trimming, and DCC exports immediately.
 */
export function createDemoPerformanceTake(solver, exprPack, takeNumber = 1) {
  const fps = 30;
  const durationSec = 4.0;
  const frameCount = Math.round(durationSec * fps) + 1;
  const J = solver.numControlJoints;
  const J3 = J * 3;
  const E = 68;

  const timestamps = new Float32Array(frameCount);
  const rotations = new Float32Array(frameCount * J3);
  const translations = new Float32Array(frameCount * 3);
  const expressions = new Float32Array(frameCount * E);
  const pupils = new Float32Array(frameCount);

  const idxOf = (name) => (exprPack ? exprPack.nameToIndex[name] : -1);
  const iJaw = idxOf('jaw_drop');
  const iSmileL = idxOf('lip_corner_puller_l');
  const iSmileR = idxOf('lip_corner_puller_r');
  const iBlinkL = idxOf('eyes_closed_l');
  const iBlinkR = idxOf('eyes_closed_r');
  const iBrowL = idxOf('inner_brow_raiser_l');
  const iBrowR = idxOf('inner_brow_raiser_r');
  const iOutBrowR = idxOf('outer_brow_raiser_r');
  const iPuckerL = idxOf('lip_pucker_l');
  const iPuckerR = idxOf('lip_pucker_r');
  const iTongueOut = idxOf('tongue_out');
  const iTongueL = idxOf('tongue_left');
  const iTongueR = idxOf('tongue_right');
  const iTongueUp = idxOf('tongue_up');

  for (let f = 0; f < frameCount; f++) {
    const t = f / fps;
    timestamps[f] = t;
    const rot = buildMocapFrameRotations(t, solver);
    rotations.set(rot, f * J3);
    translations[f * 3] = Math.sin(t * 1.4) * 0.08;
    translations[f * 3 + 1] = Math.abs(Math.sin(t * 2.1)) * 0.025;

    const eOff = f * E;
    // Playful tongue-out waggle window (t = 1.6s .. 2.75s)
    const tongueWin =
      t >= 1.55 && t <= 2.80
        ? Math.sin(((t - 1.55) / 1.25) * Math.PI)
        : 0;
    const tongueOut = Math.min(1.25, tongueWin * 1.35);
    const waggle = Math.sin((t - 1.55) * 10.5);

    // Rhythmic speech-like jaw + lip modulation (with jaw clearance during tongue out)
    const talkEnv = Math.max(0, Math.sin(t * 9.5) * 0.5 + 0.5) * Math.max(0, Math.sin(t * 2.4));
    if (iJaw >= 0) expressions[eOff + iJaw] = Math.max(talkEnv * 0.68, tongueOut * 0.62);
    if (iPuckerL >= 0) expressions[eOff + iPuckerL] = Math.max(0, Math.cos(t * 6.0)) * 0.35 * (1 - tongueWin * 0.7);
    if (iPuckerR >= 0) expressions[eOff + iPuckerR] = Math.max(0, Math.cos(t * 6.0)) * 0.35 * (1 - tongueWin * 0.7);

    if (iTongueOut >= 0) expressions[eOff + iTongueOut] = tongueOut;
    if (iTongueL >= 0) expressions[eOff + iTongueL] = Math.max(0, waggle) * tongueWin * 0.85;
    if (iTongueR >= 0) expressions[eOff + iTongueR] = Math.max(0, -waggle) * tongueWin * 0.85;
    if (iTongueUp >= 0) expressions[eOff + iTongueUp] = Math.max(0, Math.cos((t - 1.55) * 6.5)) * tongueWin * 0.35;

    // Smile & brow lift
    const smile = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.5 - 0.5));
    if (iSmileL >= 0) expressions[eOff + iSmileL] = smile;
    if (iSmileR >= 0) expressions[eOff + iSmileR] = smile;
    const brow = Math.max(0, Math.sin(t * 2.2)) * 0.72;
    if (iBrowL >= 0) expressions[eOff + iBrowL] = brow;
    if (iBrowR >= 0) expressions[eOff + iBrowR] = brow;

    // Cheeky asymmetric left wink at t=0.85s + full blink at t=3.15s
    const winkL = Math.exp(-Math.pow((t - 0.85) / 0.14, 2));
    const blinkAll = Math.exp(-Math.pow((t - 3.15) / 0.06, 2));
    if (iBlinkL >= 0) expressions[eOff + iBlinkL] = Math.min(1.1, winkL * 1.05 + blinkAll);
    if (iBlinkR >= 0) expressions[eOff + iBlinkR] = Math.min(1.0, blinkAll);
    if (iOutBrowR >= 0) expressions[eOff + iOutBrowR] = Math.min(1.1, winkL * 0.9 + brow * 0.5);

    // Expressive pupil dilation synced to brow surprise & tongue playfulness
    pupils[f] = Math.min(1.6, brow * 1.1 + tongueWin * 0.9 + talkEnv * 0.35);
  }

  // Synthesize gentle voice-cadence reference WAV synced to jaw motion
  const sr = 24000;
  const nSamp = Math.round(durationSec * sr);
  const pcm = new Float32Array(nSamp);
  for (let i = 0; i < nSamp; i++) {
    const t = i / sr;
    const talkEnv = Math.max(0, Math.sin(t * 9.5) * 0.5 + 0.5) * Math.max(0, Math.sin(t * 2.4));
    const f0 = 185 + 28 * Math.sin(t * 3.1);
    const tone =
      0.55 * Math.sin(2 * Math.PI * f0 * t) +
      0.30 * Math.sin(2 * Math.PI * f0 * 2 * t) +
      0.15 * Math.sin(2 * Math.PI * f0 * 3 * t);
    pcm[i] = tone * talkEnv * 0.22;
  }

  return {
    id: `take_demo_${Date.now()}`,
    slate: 'Test Slate',
    takeNumber,
    name: `Test Slate — Take ${String(takeNumber).padStart(2, '0')}`,
    createdAt: new Date().toISOString(),
    mode: 'full',
    favorite: false,
    tags: ['demo', 'test'],
    notes: 'Synthetic body + face + tongue + synced audio reference take',
    fps,
    durationSec,
    trimInSec: 0,
    trimOutSec: durationSec,
    frameCount,
    numJoints: J,
    numExpr: E,
    timestamps,
    rotations,
    translations,
    expressions,
    pupils,
    hasAudio: true,
    audioSampleRate: sr,
    audioWav: encodeWavFromFloat32(pcm, sr),
  };
}

/**
 * Persistent IndexedDB store for takes (with in-memory fallback).
 */
export class TakeStore {
  constructor() {
    this.db = null;
    this.mem = new Map();
  }

  async _open() {
    if (this.db) return this.db;
    if (typeof indexedDB === 'undefined') return null;
    try {
      this.db = await new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return this.db;
    } catch {
      return null;
    }
  }

  async list() {
    const db = await this._open();
    if (!db) {
      return Array.from(this.mem.values()).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = req.result || [];
        items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async get(id) {
    const db = await this._open();
    if (!db) return this.mem.get(id) || null;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async save(take) {
    const db = await this._open();
    if (!db) {
      this.mem.set(take.id, take);
      return take;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(take);
      tx.oncomplete = () => resolve(take);
      tx.onerror = () => reject(tx.error);
    });
  }

  async updateMeta(id, patch) {
    const existing = await this.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch };
    return this.save(updated);
  }

  async duplicate(id) {
    const src = await this.get(id);
    if (!src) return null;
    const copy = {
      ...src,
      id: `take_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: `${src.name} (Copy)`,
      createdAt: new Date().toISOString(),
      timestamps: new Float32Array(src.timestamps),
      rotations: new Float32Array(src.rotations),
      translations: new Float32Array(src.translations),
      expressions: new Float32Array(src.expressions),
      pupils: src.pupils ? new Float32Array(src.pupils) : null,
      audioWav: src.audioWav ? src.audioWav.slice(0) : null,
    };
    return this.save(copy);
  }

  async remove(id) {
    const db = await this._open();
    if (!db) {
      this.mem.delete(id);
      return;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
