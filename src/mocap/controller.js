/**
 * Mocap & Take Manager UI controller for Diva GNM Base Mesh.
 * Manages live camera + voice capture, 3-2-1 countdown slate, IndexedDB take
 * library, timeline scrubbing & trim In/Out, synced audio playback, and
 * multi-format exports (.GLB, .BVH, .WAV, .JSON, .CSV, .ZIP bundle).
 */

import { loadOpenXRExpressions } from '../gnm/expressions.js';
import { shareOrDownloadFile, canNativeShareFiles } from '../gnm/exporter.js';
import { MediaPipeMocapTracker } from './tracker.js';
import { GNMMocapRetargeter } from './retarget.js';
import { VoiceRecorder, TakeAudioPlayer } from './audio.js';
import {
  TakeRecorder,
  TakeStore,
  createDemoPerformanceTake,
  sampleTakeAtTime,
} from './takes.js';
import {
  buildAnimatedTakeGLB,
  buildTakeBVH,
  buildTakeFacialCSV,
  buildTakeGNMJson,
  buildTakeWAV,
  buildTakeZipBundle,
} from './exporters.js';

const PRESET_TAGS = ['good', 'hero', 'dialogue', 'action', 'alt'];

function fmtTime(sec) {
  const s = Math.max(0, sec || 0);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  return `${String(m).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

function safeSlug(name) {
  return (name || 'diva_take')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'diva_take';
}

export class MocapStudioController {
  constructor({
    solver,
    viewport,
    getState,
    onPoseOverrideChange,
    evaluateFrame,
    showToast,
  }) {
    this.solver = solver;
    this.viewport = viewport;
    this.getState = getState;
    this.onPoseOverrideChange = onPoseOverrideChange;
    this.evaluateFrame = evaluateFrame;
    this.showToast = showToast;

    this.exprPack = null;
    this.exprLoading = null;

    this.tracker = new MediaPipeMocapTracker();
    this.retargeter = new GNMMocapRetargeter(solver);
    this.voice = new VoiceRecorder();
    this.audioPlayer = new TakeAudioPlayer();
    this.recorder = new TakeRecorder(solver.numControlJoints, 68);
    this.store = new TakeStore();

    // Capture configuration
    this.subView = 'capture'; // 'capture' | 'takes'
    this.captureMode = 'upper'; // 'upper' | 'full' | 'face'
    this.facingMode = 'user';
    this.recordAudio = true;
    this.trackHands = false;
    this.voiceLipSyncBoost = true;
    this.smoothing = 0.55;
    this.countdownSec = 3; // 0 | 3 | 5
    this.slateName = 'Scene 01';
    this.nextTakeNum = 1;

    // Live runtime state
    this.cameraActive = false;
    this.cameraStarting = false;
    this.cameraStatus = '';
    this.isCountdown = false;
    this.isRecording = false;
    this._countdownTimer = null;

    // Takes library & playback state
    this.takes = [];
    this.selectedTakeId = null;
    this.filterFavorites = false;
    this.searchQuery = '';
    this.playing = false;
    this.loopPlayback = true;
    this.audioMuted = false;
    this.playheadSec = 0;
    this._playStartMs = 0;
    this._playStartOffset = 0;

    // Reusable buffers for take playback
    this._tmpRot = new Float32Array(solver.numControlJoints * 3);
    this._tmpTrans = new Float32Array(3);
    this._tmpExpr = new Float32Array(68);

    // DOM containers
    this.mountEl = null;
    this.elPipWrap = document.getElementById('mocap-pip');
    this.elPipVideo = document.getElementById('mocap-video');
    this.elPipRecBadge = document.getElementById('mocap-rec-badge');
    this.elCountdownOverlay = document.getElementById('mocap-countdown');
    this.elTakeExportModal = document.getElementById('take-export-modal');

    this._wireGlobalElements();
    this.refreshTakes();
  }

  _wireGlobalElements() {
    const flipBtn = document.getElementById('btn-pip-flip');
    if (flipBtn) {
      flipBtn.addEventListener('click', async () => {
        this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
        if (this.cameraActive) {
          await this.startCamera();
        }
        this.render();
      });
    }

    const closeModal = document.getElementById('btn-close-take-export');
    if (closeModal) {
      closeModal.addEventListener('click', () => {
        this.elTakeExportModal.hidden = true;
      });
    }
    if (this.elTakeExportModal) {
      this.elTakeExportModal.addEventListener('click', (e) => {
        if (e.target === this.elTakeExportModal) this.elTakeExportModal.hidden = true;
      });
    }

    const wireExportBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    wireExportBtn('btn-take-export-zip', () => this._runTakeExport('zip', false));
    wireExportBtn('btn-take-share-zip', () => this._runTakeExport('zip', true));
    wireExportBtn('btn-take-export-glb', () => this._runTakeExport('glb', false));
    wireExportBtn('btn-take-export-bvh', () => this._runTakeExport('bvh', false));
    wireExportBtn('btn-take-export-wav', () => this._runTakeExport('wav', false));
    wireExportBtn('btn-take-export-json', () => this._runTakeExport('json', false));
    wireExportBtn('btn-take-export-csv', () => this._runTakeExport('csv', false));
  }

  async ensureExpressionsLoaded() {
    if (this.exprPack) return this.exprPack;
    if (!this.exprLoading) {
      this.exprLoading = loadOpenXRExpressions('./assets/gnm_openxr_expr.bin.gz')
        .then((pack) => {
          this.exprPack = pack;
          this.solver.setExpressionPack(pack);
          return pack;
        })
        .catch((err) => {
          this.exprLoading = null;
          throw err;
        });
    }
    return this.exprLoading;
  }

  async refreshTakes() {
    this.takes = await this.store.list();
    // Auto-advance take number for current slate
    const sameSlate = this.takes.filter((t) => t.slate === this.slateName);
    this.nextTakeNum =
      sameSlate.reduce((m, t) => Math.max(m, t.takeNumber || 0), 0) + 1;
    if (this.selectedTakeId && !this.takes.some((t) => t.id === this.selectedTakeId)) {
      this.selectedTakeId = this.takes[0]?.id || null;
    }
    if (!this.selectedTakeId && this.takes.length > 0) {
      this.selectedTakeId = this.takes[0].id;
    }
    this.render();
  }

  getSelectedTake() {
    return this.takes.find((t) => t.id === this.selectedTakeId) || null;
  }

  isControllingPose() {
    return this.cameraActive || this.playing || this.isRecording;
  }

  /**
   * Called once per animation frame by main.js when Mocap/Take playback is driving the rig.
   */
  tick(nowSec) {
    // 1. Live camera tracking & recording
    if (this.cameraActive) {
      const det = this.tracker.detectFrame(this.captureMode, this.trackHands);
      if (det) {
        const res = this.retargeter.processFrame({
          timeSec: nowSec,
          mode: this.captureMode,
          mirrorCamera: this.facingMode === 'user',
          poseWorldLandmarks: det.poseWorldLandmarks,
          poseImageLandmarks: det.poseImageLandmarks,
          faceMatrix4: det.faceMatrix4,
          arkitScores: det.arkitScores,
          handLandmarks: det.handLandmarks,
          voiceLevel: this.voice.level,
          voiceLipSyncBoost: this.voiceLipSyncBoost,
        });

        this.evaluateFrame(res.rotations, res.expressions, res.translation);

        if (this.isRecording) {
          this.recorder.pushFrame(res.rotations, res.translation, res.expressions);
          this._updateLiveRecordingUI();
        }
      }
      this._updateVuMeterUI();
      return;
    }

    // 2. Take playback (synced to audio when present)
    if (this.playing) {
      const take = this.getSelectedTake();
      if (!take) {
        this.stopPlayback();
        return;
      }
      const inSec = take.trimInSec || 0;
      const outSec = take.trimOutSec ?? take.durationSec;

      let curSec;
      if (take.hasAudio && !this.audioMuted && this.audioPlayer.playing) {
        curSec = this.audioPlayer.getCurrentTime();
      } else {
        curSec = this._playStartOffset + (performance.now() - this._playStartMs) * 0.001;
      }

      if (curSec >= outSec) {
        if (this.loopPlayback) {
          this.playheadSec = inSec;
          this._playStartOffset = inSec;
          this._playStartMs = performance.now();
          if (take.hasAudio && !this.audioMuted) {
            this.audioPlayer.play(inSec, outSec - inSec).catch(() => {});
          }
          curSec = inSec;
        } else {
          this.playheadSec = outSec;
          this.stopPlayback();
          this._renderTakeFrame(take, outSec);
          this._updatePlaybackScrubberUI();
          return;
        }
      }

      this.playheadSec = curSec;
      this._renderTakeFrame(take, curSec);
      this._updatePlaybackScrubberUI();
    }
  }

  _renderTakeFrame(take, tSec) {
    sampleTakeAtTime(take, tSec, this._tmpRot, this._tmpTrans, this._tmpExpr);
    this.evaluateFrame(this._tmpRot, this._tmpExpr, this._tmpTrans);
  }

  async startCamera() {
    if (this.cameraStarting) return;
    // Unlock WebAudio synchronously within the user tap gesture (iOS Safari requirement)
    if (this.recordAudio) this.voice.unlock();
    this.stopPlayback();
    this.cameraStarting = true;
    this.cameraStatus = 'Loading facial expressions & camera...';
    this.render();

    try {
      await this.ensureExpressionsLoaded();
      this.cameraStatus = 'Requesting camera & mic access...';
      this.render();

      const stream = await this.tracker.startCamera(this.elPipVideo, {
        facingMode: this.facingMode,
        withAudio: this.recordAudio,
      });

      if (this.recordAudio) {
        const micOk = await this.voice.attachStream(stream);
        if (!micOk) {
          this.showToast('Camera started (microphone unavailable — video-only)');
        }
      } else {
        this.voice.detach();
      }

      await this.tracker.ensureModels(this.captureMode, this.trackHands, (msg) => {
        this.cameraStatus = msg;
        this.render();
      });

      this.retargeter.reset();
      this.retargeter.setSmoothing(this.smoothing);
      this.cameraActive = true;
      this.cameraStatus = '';
      if (this.elPipWrap) {
        this.elPipWrap.hidden = false;
        this.elPipVideo.classList.toggle('mirrored', this.facingMode === 'user');
      }
      if (this.onPoseOverrideChange) this.onPoseOverrideChange(true);
      this.showToast(this.voice.hasMic ? 'Live mocap + voice active' : 'Live mocap active');
    } catch (err) {
      console.error(err);
      this.cameraStatus = '';
      this._teardownCameraHardware();
      this.showToast(`Camera error: ${err.message || 'Permission denied'}`);
    } finally {
      this.cameraStarting = false;
      this.render();
    }
  }

  _teardownCameraHardware() {
    this._cancelCountdown();
    this.cameraActive = false;
    this.tracker.stopCamera();
    this.voice.detach();
    if (this.elPipWrap) this.elPipWrap.hidden = true;
    if (this.elPipRecBadge) this.elPipRecBadge.hidden = true;
    if (this.onPoseOverrideChange) this.onPoseOverrideChange(false);
  }

  async stopCamera() {
    if (this.isRecording) {
      await this.stopRecording({ teardownCamera: true });
      return;
    }
    this._teardownCameraHardware();
    this.render();
  }

  _cancelCountdown() {
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
    this.isCountdown = false;
    if (this.elCountdownOverlay) this.elCountdownOverlay.hidden = true;
  }

  async toggleRecord() {
    if (this.isRecording) {
      await this.stopRecording({ teardownCamera: true });
      return;
    }
    if (this.isCountdown) {
      this._cancelCountdown();
      this.render();
      return;
    }
    if (this.recordAudio) this.voice.unlock();
    if (!this.cameraActive) {
      await this.startCamera();
      if (!this.cameraActive) return;
    }

    if (this.countdownSec > 0) {
      this.isCountdown = true;
      let rem = this.countdownSec;
      if (this.elCountdownOverlay) {
        this.elCountdownOverlay.textContent = String(rem);
        this.elCountdownOverlay.hidden = false;
      }
      this.render();

      this._countdownTimer = setInterval(() => {
        rem -= 1;
        if (rem <= 0) {
          this._cancelCountdown();
          this._beginRecordingNow();
        } else if (this.elCountdownOverlay) {
          this.elCountdownOverlay.textContent = String(rem);
        }
      }, 1000);
    } else {
      this._beginRecordingNow();
    }
  }

  _beginRecordingNow() {
    this.isRecording = true;
    this.recorder.start();
    if (this.recordAudio && this.voice.hasMic) this.voice.startRecording();
    if (this.elPipRecBadge) this.elPipRecBadge.hidden = false;
    this.render();
  }

  async stopRecording({ teardownCamera = true } = {}) {
    if (!this.isRecording) return;
    this.isRecording = false;
    if (this.elPipRecBadge) this.elPipRecBadge.hidden = true;

    // Harvest voice & motion frames synchronously BEFORE detaching hardware
    const audioResult = this.recordAudio && this.voice.hasMic ? this.voice.stopRecording() : null;
    const take = this.recorder.stop(
      {
        slate: this.slateName,
        takeNumber: this.nextTakeNum,
        mode: this.captureMode,
      },
      audioResult
    );

    if (teardownCamera) {
      this._teardownCameraHardware();
    }

    try {
      await this.store.save(take);
      this.selectedTakeId = take.id;
      this.playheadSec = 0;
      await this.refreshTakes();
      this.subView = 'takes';
      await this.selectTake(take.id);
      this.showToast(`Saved ${take.name} (${take.durationSec.toFixed(1)}s)`);
    } catch (err) {
      console.error(err);
      this.showToast(`Could not save take: ${err.message || 'Storage error'}`);
    }
  }

  async createDemoTake() {
    this.audioPlayer.unlock();
    try {
      await this.ensureExpressionsLoaded();
      const take = createDemoPerformanceTake(this.solver, this.exprPack, this.nextTakeNum);
      await this.store.save(take);
      await this.refreshTakes();
      this.subView = 'takes';
      await this.selectTake(take.id);
      await this.startPlayback();
      this.showToast(`Created ${take.name} — playing with synced audio`);
    } catch (err) {
      console.error(err);
      this.showToast(`Failed to create test take: ${err.message || 'Network error'}`);
    }
  }

  async selectTake(id) {
    this.stopPlayback();
    this.selectedTakeId = id;
    const take = this.getSelectedTake();
    if (take) {
      try {
        await this.ensureExpressionsLoaded();
        this.playheadSec = take.trimInSec || 0;
        if (take.hasAudio && take.audioWav) {
          await this.audioPlayer.loadWavBuffer(take.audioWav).catch(() => {});
        }
        this._renderTakeFrame(take, this.playheadSec);
      } catch (err) {
        console.error(err);
        this.showToast('Could not load facial expression data');
      }
    }
    this.render();
  }

  async startPlayback() {
    const take = this.getSelectedTake();
    if (!take) return;
    this.audioPlayer.unlock();
    if (this.cameraActive) await this.stopCamera();

    try {
      await this.ensureExpressionsLoaded();
    } catch (err) {
      console.error(err);
      this.showToast('Could not load expression pack for playback');
      return;
    }

    const inSec = take.trimInSec || 0;
    const outSec = take.trimOutSec ?? take.durationSec;
    if (this.playheadSec < inSec || this.playheadSec >= outSec - 0.03) {
      this.playheadSec = inSec;
    }

    this._playStartOffset = this.playheadSec;
    this._playStartMs = performance.now();
    this.playing = true;

    if (take.hasAudio && !this.audioMuted && take.audioWav) {
      if (!this.audioPlayer.buffer) {
        await this.audioPlayer.loadWavBuffer(take.audioWav).catch(() => {});
      }
      this.audioPlayer.play(this.playheadSec, outSec - this.playheadSec).catch(() => {});
    }

    if (this.onPoseOverrideChange) this.onPoseOverrideChange(true);
    this.render();
  }

  stopPlayback() {
    if (!this.playing) return;
    this.playing = false;
    this.audioPlayer.stop();
    if (!this.cameraActive && this.onPoseOverrideChange) {
      this.onPoseOverrideChange(false);
    }
    this.render();
  }

  scrubTake(tSec) {
    const take = this.getSelectedTake();
    if (!take) return;
    if (this.playing) this.stopPlayback();
    this.playheadSec = Math.max(0, Math.min(take.durationSec, tSec));
    this._renderTakeFrame(take, this.playheadSec);
    this._updatePlaybackScrubberUI();
  }

  _updateVuMeterUI() {
    if (!this.mountEl) return;
    const bar = this.mountEl.querySelector('#mocap-vu-fill');
    if (bar) bar.style.width = `${Math.round(this.voice.level * 100)}%`;
  }

  _updateLiveRecordingUI() {
    if (!this.mountEl) return;
    const lbl = this.mountEl.querySelector('#btn-rec-label');
    if (lbl) lbl.textContent = `STOP · ${fmtTime(this.recorder.getElapsedSec())}`;
  }

  _updatePlaybackScrubberUI() {
    if (!this.mountEl) return;
    const take = this.getSelectedTake();
    if (!take) return;
    const inp = this.mountEl.querySelector('#take-scrubber');
    const tc = this.mountEl.querySelector('#take-timecode');
    if (inp) inp.value = String(this.playheadSec);
    if (tc) tc.textContent = `${fmtTime(this.playheadSec)} / ${fmtTime(take.durationSec)} · ${take.fps}fps`;
  }

  openTakeExportModal() {
    const take = this.getSelectedTake();
    if (!take || !this.elTakeExportModal) return;
    this.stopPlayback();

    const inSec = take.trimInSec || 0;
    const outSec = take.trimOutSec ?? take.durationSec;
    const dur = Math.max(0.05, outSec - inSec);
    const estFrames = Math.max(2, Math.round(dur * (take.fps || 30)) + 1);

    const titleEl = document.getElementById('take-export-title');
    const subEl = document.getElementById('take-export-summary');
    const wavBtn = document.getElementById('btn-take-export-wav');
    const shareZipBtn = document.getElementById('btn-take-share-zip');

    if (titleEl) titleEl.textContent = `Export "${take.name}"`;
    if (subEl) {
      subEl.textContent =
        `Trim ${fmtTime(inSec)}–${fmtTime(outSec)} (${dur.toFixed(2)}s · ${estFrames} frames${take.hasAudio ? ' · WAV voice' : ''})`;
    }
    if (wavBtn) wavBtn.disabled = !take.hasAudio;
    if (shareZipBtn) shareZipBtn.hidden = !canNativeShareFiles();

    this.elTakeExportModal.hidden = false;
  }

  async _runTakeExport(kind, preferShare) {
    const take = this.getSelectedTake();
    if (!take) return;
    try {
      await this.ensureExpressionsLoaded();
      const state = this.getState();
      const slug = safeSlug(take.name);

      this.showToast(`Building ${kind.toUpperCase()} export...`);
      await new Promise((r) => setTimeout(r, 20));

      let blob = null;
      let filename = '';

      if (kind === 'zip') {
        const res = buildTakeZipBundle(this.solver, this.exprPack, state, take);
        blob = res.blob;
        filename = res.filename;
      } else if (kind === 'glb') {
        const res = buildAnimatedTakeGLB(this.solver, this.exprPack, state, take);
        blob = res.blob;
        filename = `${slug}.glb`;
      } else if (kind === 'bvh') {
        const res = buildTakeBVH(this.solver, state, take);
        blob = res.blob;
        filename = `${slug}.bvh`;
      } else if (kind === 'wav') {
        const res = buildTakeWAV(take);
        if (!res) {
          this.showToast('This take has no recorded voice audio');
          return;
        }
        blob = res.blob;
        filename = `${slug}.wav`;
      } else if (kind === 'json') {
        const res = buildTakeGNMJson(this.solver, this.exprPack, state, take);
        blob = res.blob;
        filename = `${slug}_gnm.json`;
      } else if (kind === 'csv') {
        const res = buildTakeFacialCSV(this.exprPack, take);
        blob = res.blob;
        filename = `${slug}_face.csv`;
      }

      if (!blob) return;
      const outcome = await shareOrDownloadFile(blob, filename, { preferShare });
      if (outcome !== 'cancelled') {
        const mb = (blob.size / 1048576).toFixed(2);
        this.showToast(`Exported ${filename} (${mb} MB)`);
        if (this.elTakeExportModal) this.elTakeExportModal.hidden = true;
      }
    } catch (err) {
      console.error(err);
      this.showToast(`Export failed: ${err.message || 'Unknown error'}`);
    }
  }

  // ==========================================================================
  // Render Mocap Tab inside Drawer Body
  // ==========================================================================
  mount(container) {
    this.mountEl = container;
    this.render();
  }

  unmount() {
    this.mountEl = null;
  }

  render() {
    if (!this.mountEl) return;
    const el = this.mountEl;
    el.innerHTML = '';

    // Top Sub-view Switcher: Capture | Takes (N)
    const subSwitch = document.createElement('div');
    subSwitch.className = 'mode-switch-row';
    subSwitch.innerHTML = `
      <button type="button" class="mode-switch-btn${this.subView === 'capture' ? ' active' : ''}" data-mocap-sub="capture">Live Capture</button>
      <button type="button" class="mode-switch-btn${this.subView === 'takes' ? ' active' : ''}" data-mocap-sub="takes">Takes (${this.takes.length})</button>
    `;
    subSwitch.querySelectorAll('[data-mocap-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        this.subView = b.dataset.mocapSub;
        this.render();
      });
    });
    el.appendChild(subSwitch);

    if (this.subView === 'capture') {
      this._renderCaptureView(el);
    } else {
      this._renderTakesView(el);
    }
  }

  _renderCaptureView(el) {
    // 1. Transport Bar (Start Camera + REC + Test Take)
    const transSec = document.createElement('div');
    transSec.className = 'panel-section';

    const camRow = document.createElement('div');
    camRow.className = 'mocap-transport-row';

    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.id = 'btn-mocap-camera';
    camBtn.className = this.cameraActive ? 'secondary-btn' : 'primary-btn';
    camBtn.disabled = this.cameraStarting;
    camBtn.textContent = this.cameraStarting
      ? 'Starting...'
      : this.cameraActive
        ? 'Stop Camera'
        : 'Start Camera';
    camBtn.addEventListener('click', () => {
      if (this.cameraActive) this.stopCamera();
      else this.startCamera();
    });

    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.id = 'btn-mocap-record';
    recBtn.className = `rec-btn${this.isRecording ? ' recording' : ''}`;
    recBtn.innerHTML = `<span class="rec-dot"></span><span id="btn-rec-label">${
      this.isRecording
        ? `STOP · ${fmtTime(this.recorder.getElapsedSec())}`
        : this.isCountdown
          ? 'Cancel'
          : 'REC Take'
    }</span>`;
    recBtn.addEventListener('click', () => this.toggleRecord());

    camRow.append(camBtn, recBtn);
    transSec.appendChild(camRow);

    if (this.cameraStatus) {
      const st = document.createElement('div');
      st.className = 'sculpt-hint';
      st.style.marginTop = '8px';
      st.textContent = this.cameraStatus;
      transSec.appendChild(st);
    }

    // Live Voice VU Meter
    const vuWrap = document.createElement('div');
    vuWrap.className = 'vu-row';
    const micStatus = !this.recordAudio
      ? 'MUTED'
      : this.cameraActive && !this.voice.hasMic
        ? 'NO MIC'
        : 'WAV ON';
    vuWrap.innerHTML = `
      <span class="vu-label">Mic</span>
      <div class="vu-track"><div id="mocap-vu-fill" class="vu-fill" style="width:${Math.round(this.voice.level * 100)}%"></div></div>
      <span class="vu-tag">${micStatus}</span>
    `;
    transSec.appendChild(vuWrap);
    el.appendChild(transSec);

    // 2. Slate & Take Settings
    const slateSec = document.createElement('div');
    slateSec.className = 'panel-section';
    slateSec.innerHTML = `<div class="section-head"><span class="section-title">Slate & Countdown</span><span class="slider-code">Next: Take ${String(this.nextTakeNum).padStart(2, '0')}</span></div>`;

    const slateRow = document.createElement('div');
    slateRow.className = 'slate-row';

    const slateInp = document.createElement('input');
    slateInp.type = 'text';
    slateInp.className = 'text-input';
    slateInp.value = this.slateName;
    slateInp.placeholder = 'Slate / Scene name';
    slateInp.addEventListener('change', () => {
      this.slateName = slateInp.value.trim() || 'Scene 01';
      this.refreshTakes();
    });

    const cdWrap = document.createElement('div');
    cdWrap.className = 'segmented-pose';
    [0, 3, 5].forEach((sec) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `seg-btn${this.countdownSec === sec ? ' active' : ''}`;
      b.textContent = sec === 0 ? '0s' : `${sec}s`;
      b.title = sec === 0 ? 'Instant record' : `${sec}-second countdown`;
      b.addEventListener('click', () => {
        this.countdownSec = sec;
        this.render();
      });
      cdWrap.appendChild(b);
    });

    slateRow.append(slateInp, cdWrap);
    slateSec.appendChild(slateRow);
    el.appendChild(slateSec);

    // 3. Capture Mode & Camera Options
    const modeSec = document.createElement('div');
    modeSec.className = 'panel-section';
    modeSec.innerHTML = `<div class="section-head"><span class="section-title">Tracking Mode</span></div>`;

    const modeGrid = document.createElement('div');
    modeGrid.className = 'sym-actions-grid';
    [
      ['upper', 'Upper + Face'],
      ['full', 'Full Body'],
      ['face', 'Face Only'],
    ].forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sym-action-btn${this.captureMode === id ? ' active-chip' : ''}`;
      b.textContent = label;
      b.addEventListener('click', async () => {
        this.captureMode = id;
        this.retargeter.reset();
        if (this.cameraActive) {
          await this.tracker.ensureModels(this.captureMode, this.trackHands);
        }
        this.render();
      });
      modeGrid.appendChild(b);
    });
    modeSec.appendChild(modeGrid);

    // Toggles
    const addToggle = (title, desc, checked, onChange) => {
      const lbl = document.createElement('label');
      lbl.className = 'inline-toggle-card';
      lbl.style.marginTop = '8px';
      lbl.innerHTML = `
        <div><div class="toggle-title">${title}</div><div class="toggle-desc">${desc}</div></div>
        <input type="checkbox" class="switch-input" ${checked ? 'checked' : ''} />
      `;
      lbl.querySelector('input').addEventListener('change', (e) => onChange(e.target.checked));
      modeSec.appendChild(lbl);
    };

    addToggle('Record Synced Voice (.WAV)', 'Captures uncompressed PCM audio with your take', this.recordAudio, async (v) => {
      this.recordAudio = v;
      if (this.cameraActive) await this.startCamera();
      this.render();
    });

    addToggle('Use Rear Camera (Tripod)', 'Switches to back lens without selfie mirroring', this.facingMode === 'environment', async (v) => {
      this.facingMode = v ? 'environment' : 'user';
      if (this.cameraActive) await this.startCamera();
      this.render();
    });

    addToggle('Track Finger Curls (Hands)', 'Adds MediaPipe hand tracking (heavier on older phones)', this.trackHands, async (v) => {
      this.trackHands = v;
      if (this.cameraActive && v) {
        await this.tracker.ensureModels(this.captureMode, true);
      }
    });

    addToggle('Voice Lip-Sync Jaw Boost', 'Boosts jaw_drop from mic volume on distant full-body shots', this.voiceLipSyncBoost, (v) => {
      this.voiceLipSyncBoost = v;
    });

    // Smoothing slider
    const smRow = document.createElement('div');
    smRow.className = 'slider-row';
    smRow.style.marginTop = '10px';
    smRow.innerHTML = `
      <div class="slider-meta">
        <div class="slider-label-wrap"><span class="slider-label">1-Euro Mocap Smoothing</span></div>
        <span id="mocap-sm-val" class="slider-val">${Math.round(this.smoothing * 100)}%</span>
      </div>
      <div class="slider-track-wrap">
        <div class="slider-rail"></div>
        <div id="mocap-sm-fill" class="slider-fill" style="left:0%;width:${this.smoothing * 100}%"></div>
        <input id="mocap-sm-inp" class="sculpt-range" type="range" min="0" max="1" step="0.05" value="${this.smoothing}" aria-label="Mocap smoothing" />
      </div>
    `;
    const smInp = smRow.querySelector('#mocap-sm-inp');
    smInp.addEventListener('input', () => {
      this.smoothing = parseFloat(smInp.value);
      this.retargeter.setSmoothing(this.smoothing);
      smRow.querySelector('#mocap-sm-val').textContent = `${Math.round(this.smoothing * 100)}%`;
      smRow.querySelector('#mocap-sm-fill').style.width = `${this.smoothing * 100}%`;
    });
    modeSec.appendChild(smRow);

    // Demo Test Take helper
    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.id = 'btn-create-demo-take';
    demoBtn.className = 'ghost-btn btn-lg';
    demoBtn.style.marginTop = '12px';
    demoBtn.textContent = 'Generate 4s Test Take (Body + Face + Audio)';
    demoBtn.addEventListener('click', () => this.createDemoTake());
    modeSec.appendChild(demoBtn);

    el.appendChild(modeSec);
  }

  _renderTakesView(el) {
    const selected = this.getSelectedTake();

    // 1. Active Take Playback & Trim Deck
    if (selected) {
      const deck = document.createElement('div');
      deck.className = 'panel-section take-deck';

      const topRow = document.createElement('div');
      topRow.className = 'take-deck-top';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.id = 'btn-take-play';
      playBtn.className = 'primary-btn';
      playBtn.textContent = this.playing ? 'Pause' : 'Play';
      playBtn.addEventListener('click', () => {
        if (this.playing) this.stopPlayback();
        else this.startPlayback();
      });

      const tc = document.createElement('span');
      tc.id = 'take-timecode';
      tc.className = 'metrics-readout';
      tc.textContent = `${fmtTime(this.playheadSec)} / ${fmtTime(selected.durationSec)} · ${selected.fps}fps`;

      const audioBtn = document.createElement('button');
      audioBtn.type = 'button';
      audioBtn.className = 'tool-btn tool-btn-text';
      audioBtn.setAttribute('aria-pressed', String(!this.audioMuted && selected.hasAudio));
      audioBtn.textContent = selected.hasAudio ? (this.audioMuted ? 'Muted' : 'Audio') : 'No Mic';
      audioBtn.disabled = !selected.hasAudio;
      audioBtn.addEventListener('click', () => {
        this.audioMuted = !this.audioMuted;
        if (this.audioMuted) this.audioPlayer.stop();
        this.render();
      });

      const expBtn = document.createElement('button');
      expBtn.type = 'button';
      expBtn.id = 'btn-open-take-export';
      expBtn.className = 'primary-btn';
      expBtn.textContent = 'Export Take';
      expBtn.addEventListener('click', () => this.openTakeExportModal());

      topRow.append(playBtn, tc, audioBtn, expBtn);
      deck.appendChild(topRow);

      // Timeline scrubber with visual Trim In/Out region
      const inSec = selected.trimInSec || 0;
      const outSec = selected.trimOutSec ?? selected.durationSec;
      const dur = Math.max(0.05, selected.durationSec);
      const inPct = (inSec / dur) * 100;
      const outPct = (outSec / dur) * 100;

      const scrubWrap = document.createElement('div');
      scrubWrap.className = 'slider-track-wrap';
      scrubWrap.style.margin = '8px 0 4px';
      scrubWrap.innerHTML = `
        <div class="slider-rail"></div>
        <div class="slider-fill" style="left:${inPct}%;width:${Math.max(1, outPct - inPct)}%"></div>
        <input id="take-scrubber" class="sculpt-range" type="range" min="0" max="${dur}" step="0.01" value="${this.playheadSec}" aria-label="Take timeline scrubber" />
      `;
      const scrubInp = scrubWrap.querySelector('#take-scrubber');
      scrubInp.addEventListener('input', () => {
        this.scrubTake(parseFloat(scrubInp.value));
      });
      deck.appendChild(scrubWrap);

      // Trim In / Out / Reset controls
      const trimRow = document.createElement('div');
      trimRow.className = 'sym-actions-grid';

      const btnIn = document.createElement('button');
      btnIn.type = 'button';
      btnIn.id = 'btn-trim-in';
      btnIn.className = 'sym-action-btn';
      btnIn.textContent = `Set In (${inSec.toFixed(1)}s)`;
      btnIn.addEventListener('click', async () => {
        const nextIn = Math.min(this.playheadSec, (selected.trimOutSec ?? dur) - 0.1);
        await this.store.updateMeta(selected.id, { trimInSec: Math.max(0, nextIn) });
        await this.refreshTakes();
      });

      const btnOut = document.createElement('button');
      btnOut.type = 'button';
      btnOut.id = 'btn-trim-out';
      btnOut.className = 'sym-action-btn';
      btnOut.textContent = `Set Out (${outSec.toFixed(1)}s)`;
      btnOut.addEventListener('click', async () => {
        const nextOut = Math.max(this.playheadSec, (selected.trimInSec || 0) + 0.1);
        await this.store.updateMeta(selected.id, { trimOutSec: Math.min(dur, nextOut) });
        await this.refreshTakes();
      });

      const btnResetTrim = document.createElement('button');
      btnResetTrim.type = 'button';
      btnResetTrim.className = 'sym-action-btn';
      btnResetTrim.textContent = 'Full Range';
      btnResetTrim.addEventListener('click', async () => {
        await this.store.updateMeta(selected.id, { trimInSec: 0, trimOutSec: dur });
        await this.refreshTakes();
      });

      trimRow.append(btnIn, btnOut, btnResetTrim);
      deck.appendChild(trimRow);

      // Take Metadata (Rename, Star, Tags, Notes, Duplicate, Delete)
      const metaDetails = document.createElement('details');
      metaDetails.className = 'pca-details';
      metaDetails.style.marginTop = '10px';
      metaDetails.innerHTML = `<summary>Take Details, Tags & Actions</summary>`;

      const nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.className = 'text-input';
      nameInp.value = selected.name;
      nameInp.style.marginBottom = '8px';
      nameInp.addEventListener('change', async () => {
        const nextName = nameInp.value.trim();
        if (nextName) {
          await this.store.updateMeta(selected.id, { name: nextName });
          await this.refreshTakes();
        }
      });
      metaDetails.appendChild(nameInp);

      const tagRow = document.createElement('div');
      tagRow.className = 'tag-chip-row';
      PRESET_TAGS.forEach((tag) => {
        const has = (selected.tags || []).includes(tag);
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = `tag-chip${has ? ' active' : ''}`;
        tb.textContent = `#${tag}`;
        tb.addEventListener('click', async () => {
          const cur = new Set(selected.tags || []);
          if (cur.has(tag)) cur.delete(tag);
          else cur.add(tag);
          await this.store.updateMeta(selected.id, { tags: Array.from(cur) });
          await this.refreshTakes();
        });
        tagRow.appendChild(tb);
      });
      metaDetails.appendChild(tagRow);

      const notesInp = document.createElement('input');
      notesInp.type = 'text';
      notesInp.className = 'text-input';
      notesInp.placeholder = 'Director notes for this take...';
      notesInp.value = selected.notes || '';
      notesInp.style.margin = '8px 0';
      notesInp.addEventListener('change', async () => {
        await this.store.updateMeta(selected.id, { notes: notesInp.value });
        await this.refreshTakes();
      });
      metaDetails.appendChild(notesInp);

      const actRow = document.createElement('div');
      actRow.className = 'sym-actions-grid';

      const starBtn = document.createElement('button');
      starBtn.type = 'button';
      starBtn.className = `sym-action-btn${selected.favorite ? ' active-chip' : ''}`;
      starBtn.textContent = selected.favorite ? '★ Starred' : '☆ Star';
      starBtn.addEventListener('click', async () => {
        await this.store.updateMeta(selected.id, { favorite: !selected.favorite });
        await this.refreshTakes();
      });

      const dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.className = 'sym-action-btn';
      dupBtn.textContent = 'Duplicate';
      dupBtn.addEventListener('click', async () => {
        const copy = await this.store.duplicate(selected.id);
        if (copy) {
          this.selectedTakeId = copy.id;
          await this.refreshTakes();
          this.showToast(`Duplicated "${selected.name}"`);
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'sym-action-btn';
      delBtn.style.color = '#f38b82';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        this.stopPlayback();
        await this.store.remove(selected.id);
        this.selectedTakeId = null;
        await this.refreshTakes();
        this.showToast('Deleted take');
      });

      actRow.append(starBtn, dupBtn, delBtn);
      metaDetails.appendChild(actRow);
      deck.appendChild(metaDetails);

      el.appendChild(deck);
    }

    // 2. Take Library List + Filter
    const listSec = document.createElement('div');
    listSec.className = 'panel-section';

    const filterRow = document.createElement('div');
    filterRow.className = 'save-form';
    filterRow.style.marginBottom = '10px';

    const searchInp = document.createElement('input');
    searchInp.type = 'text';
    searchInp.className = 'text-input';
    searchInp.placeholder = 'Filter takes by name, slate, tag...';
    searchInp.value = this.searchQuery;
    searchInp.addEventListener('input', () => {
      this.searchQuery = searchInp.value;
      this._renderTakeItems(listContainer);
    });

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `tool-btn tool-btn-text`;
    favBtn.style.height = '40px';
    favBtn.style.padding = '0 12px';
    favBtn.setAttribute('aria-pressed', String(this.filterFavorites));
    favBtn.textContent = '★ Only';
    favBtn.addEventListener('click', () => {
      this.filterFavorites = !this.filterFavorites;
      favBtn.setAttribute('aria-pressed', String(this.filterFavorites));
      this._renderTakeItems(listContainer);
    });

    filterRow.append(searchInp, favBtn);
    listSec.appendChild(filterRow);

    const listContainer = document.createElement('div');
    listContainer.className = 'saves-list';
    listContainer.style.maxHeight = 'none';
    this._renderTakeItems(listContainer);
    listSec.appendChild(listContainer);

    el.appendChild(listSec);
  }

  _renderTakeItems(container) {
    container.innerHTML = '';
    const q = this.searchQuery.trim().toLowerCase();
    const filtered = this.takes.filter((t) => {
      if (this.filterFavorites && !t.favorite) return false;
      if (!q) return true;
      const hay = `${t.name} ${t.slate} ${(t.tags || []).join(' ')} ${t.notes || ''}`.toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="save-empty">${
        this.takes.length === 0
          ? 'No takes yet. Switch to Live Capture to record or generate a 4s Test Take.'
          : 'No takes match this filter.'
      }</div>`;
      return;
    }

    for (const take of filtered) {
      const isSel = take.id === this.selectedTakeId;
      const item = document.createElement('div');
      item.className = `save-item${isSel ? ' active-take' : ''}`;

      const info = document.createElement('div');
      info.className = 'save-item-info';
      const trimTag =
        (take.trimInSec || 0) > 0.02 || (take.trimOutSec ?? take.durationSec) < take.durationSec - 0.02
          ? ' · Trimmed'
          : '';
      const tagStr = take.tags && take.tags.length ? ` · ${take.tags.map((x) => `#${x}`).join(' ')}` : '';
      const nameEl = document.createElement('div');
      nameEl.className = 'save-item-name';
      nameEl.textContent = `${take.favorite ? '★ ' : ''}${take.name}`;
      const metaEl = document.createElement('div');
      metaEl.className = 'save-item-meta';
      metaEl.textContent = `${take.durationSec.toFixed(1)}s · ${take.fps}fps · ${take.mode}${take.hasAudio ? ' · WAV' : ''}${trimTag}${tagStr}`;
      info.append(nameEl, metaEl);
      info.addEventListener('click', () => this.selectTake(take.id));

      const actions = document.createElement('div');
      actions.className = 'save-item-actions';

      const starBtn = document.createElement('button');
      starBtn.type = 'button';
      starBtn.className = 'save-del-btn';
      starBtn.textContent = take.favorite ? '★' : '☆';
      starBtn.style.color = take.favorite ? '#f0884e' : '';
      starBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await this.store.updateMeta(take.id, { favorite: !take.favorite });
        await this.refreshTakes();
      });

      actions.appendChild(starBtn);
      item.append(info, actions);
      container.appendChild(item);
    }
  }
}
