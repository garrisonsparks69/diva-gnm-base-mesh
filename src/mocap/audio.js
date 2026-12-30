/**
 * WebAudio PCM voice recorder, WAV encoder/trimmer, and frame-synced
 * voice playback engine for Diva GNM Base Mesh takes.
 */

/**
 * Encode mono Float32Array PCM samples [-1..1] into a standard 16-bit RIFF WAV ArrayBuffer.
 */
export function encodeWavFromFloat32(samples, sampleRate = 48000) {
  const numSamples = samples ? samples.length : 0;
  const dataBytes = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true);  // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

/**
 * Extract a sample-accurate trimmed slice [inSec, outSec] from a 16-bit mono WAV ArrayBuffer.
 */
export function trimWavArrayBuffer(wavBuffer, inSec, outSec) {
  if (!wavBuffer || wavBuffer.byteLength <= 44) return null;
  const dv = new DataView(wavBuffer);
  const sampleRate = dv.getUint32(24, true) || 48000;
  const dataBytes = dv.getUint32(40, true);
  const totalSamples = Math.min(
    Math.floor((wavBuffer.byteLength - 44) / 2),
    Math.floor(dataBytes / 2)
  );
  const startSample = Math.max(0, Math.min(totalSamples, Math.floor(inSec * sampleRate)));
  const endSample = Math.max(startSample, Math.min(totalSamples, Math.ceil(outSec * sampleRate)));
  const sliceCount = endSample - startSample;
  const outBuf = new ArrayBuffer(44 + sliceCount * 2);
  const outView = new DataView(outBuf);

  // Copy header and update sizes
  new Uint8Array(outBuf, 0, 44).set(new Uint8Array(wavBuffer, 0, 44));
  outView.setUint32(4, 36 + sliceCount * 2, true);
  outView.setUint32(40, sliceCount * 2, true);
  new Uint8Array(outBuf, 44).set(
    new Uint8Array(wavBuffer, 44 + startSample * 2, sliceCount * 2)
  );
  return outBuf;
}

export class VoiceRecorder {
  constructor() {
    this.ctx = null;
    this.stream = null;
    this.source = null;
    this.processor = null;
    this.muteGain = null;
    this.recording = false;
    this.hasMic = false;
    this.chunks = [];
    this.totalSamples = 0;
    this.sampleRate = 48000;
    this.level = 0; // live smoothed RMS 0..1
  }

  /**
   * Call synchronously inside a user tap handler before any async awaits
   * so iOS Safari unlocks WebAudio within the user-gesture window.
   */
  unlock() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore if AudioContext unavailable
    }
  }

  async attachStream(mediaStream) {
    // Disconnect old graph while preserving unlocked AudioContext if still open
    this._disconnectNodes();
    this.hasMic = false;
    const audioTracks = mediaStream.getAudioTracks();
    if (!audioTracks || audioTracks.length === 0) return false;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    this.sampleRate = this.ctx.sampleRate || 48000;
    this.stream = mediaStream;
    this.source = this.ctx.createMediaStreamSource(mediaStream);

    // 2048-sample buffer works reliably across iOS Safari & Android Chrome
    this.processor = this.ctx.createScriptProcessor(2048, 1, 1);
    this.muteGain = this.ctx.createGain();
    this.muteGain.gain.value = 0;

    this.processor.onaudioprocess = (ev) => {
      const input = ev.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
      const rms = Math.sqrt(sum / input.length);
      this.level = this.level * 0.65 + Math.min(1, rms * 3.8) * 0.35;

      if (this.recording) {
        const copy = new Float32Array(input.length);
        copy.set(input);
        this.chunks.push(copy);
        this.totalSamples += copy.length;
      }
    };

    this.source.connect(this.processor);
    this.processor.connect(this.muteGain);
    this.muteGain.connect(this.ctx.destination);
    this.hasMic = true;
    return true;
  }

  startRecording() {
    this.chunks = [];
    this.totalSamples = 0;
    this.recording = true;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  stopRecording() {
    this.recording = false;
    if (this.totalSamples === 0) return null;
    const merged = new Float32Array(this.totalSamples);
    let pos = 0;
    for (const c of this.chunks) {
      merged.set(c, pos);
      pos += c.length;
    }
    this.chunks = [];
    this.totalSamples = 0;
    return {
      wavBuffer: encodeWavFromFloat32(merged, this.sampleRate),
      sampleRate: this.sampleRate,
      durationSec: merged.length / this.sampleRate,
    };
  }

  _disconnectNodes() {
    try {
      if (this.processor) this.processor.disconnect();
      if (this.source) this.source.disconnect();
      if (this.muteGain) this.muteGain.disconnect();
    } catch {
      // Ignore cleanup errors
    }
    this.processor = null;
    this.source = null;
    this.muteGain = null;
  }

  detach() {
    this.recording = false;
    this.hasMic = false;
    this.level = 0;
    this._disconnectNodes();
    try {
      if (this.ctx && this.ctx.state !== 'closed') this.ctx.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.stream = null;
  }
}

/**
 * Sample-accurate synced audio player for Take playback & scrubbing.
 */
export class TakeAudioPlayer {
  constructor() {
    this.ctx = null;
    this.buffer = null;
    this.source = null;
    this.playing = false;
    this.startCtxTime = 0;
    this.startOffsetSec = 0;
  }

  unlock() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx || this.ctx.state === 'closed') this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {
      // Ignore
    }
  }

  async loadWavBuffer(wavBuffer) {
    this.stop();
    this.buffer = null;
    if (!wavBuffer || wavBuffer.byteLength <= 44) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx || this.ctx.state === 'closed') this.ctx = new AudioCtx();
    const copy = wavBuffer.slice(0);
    this.buffer = await this.ctx.decodeAudioData(copy);
    return true;
  }

  async play(offsetSec = 0, durationSec = undefined) {
    if (!this.buffer || !this.ctx) return false;
    this.stop();
    const safeOff = Math.max(0, Math.min(this.buffer.duration - 0.01, offsetSec));
    this.startOffsetSec = safeOff;
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    src.connect(this.ctx.destination);
    this.source = src;
    this.startCtxTime = this.ctx.currentTime;
    this.playing = true;
    src.onended = () => {
      if (this.source === src) {
        this.playing = false;
        this.source = null;
      }
    };
    if (durationSec !== undefined && durationSec > 0) {
      src.start(0, safeOff, durationSec);
    } else {
      src.start(0, safeOff);
    }
    return true;
  }

  stop() {
    if (this.source) {
      try {
        this.source.stop();
        this.source.disconnect();
      } catch {
        // Already stopped
      }
      this.source = null;
    }
    this.playing = false;
  }

  getCurrentTime() {
    if (!this.playing || !this.ctx) return this.startOffsetSec;
    return this.startOffsetSec + (this.ctx.currentTime - this.startCtxTime);
  }
}
