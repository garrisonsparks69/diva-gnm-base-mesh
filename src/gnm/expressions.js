/**
 * Lazy-loaded 68-channel OpenXR facial expression pack for Google GNM Body v4.
 * Maps MediaPipe 52 ARKit facial blendshapes directly to GNM's 68 OpenXR channels
 * and projects to GNM's 383-dim PCA expression space for native GNM export.
 */

const EXPR_MAGIC = 0x454d4e47; // 'GNME' little-endian

async function gunzipBuffer(buffer) {
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

export async function loadOpenXRExpressions(url = './assets/gnm_openxr_expr.bin.gz') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch OpenXR expressions (${res.status})`);
  let buf = await res.arrayBuffer();
  const head = new Uint8Array(buf, 0, 4);
  if (head[0] === 0x1f && head[1] === 0x8b) {
    buf = await gunzipBuffer(buf);
  }
  return new OpenXRExpressionPack(buf);
}

/**
 * Standard 52 ARKit blendshape names (used by MediaPipe FaceLandmarker & LiveLink CSV).
 */
export const ARKIT_52_NAMES = [
  'browDownLeft', 'browDownRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight',
  'cheekPuff', 'cheekSquintLeft', 'cheekSquintRight',
  'eyeBlinkLeft', 'eyeBlinkRight', 'eyeLookDownLeft', 'eyeLookDownRight',
  'eyeLookInLeft', 'eyeLookInRight', 'eyeLookOutLeft', 'eyeLookOutRight',
  'eyeLookUpLeft', 'eyeLookUpRight', 'eyeSquintLeft', 'eyeSquintRight',
  'eyeWideLeft', 'eyeWideRight',
  'jawForward', 'jawLeft', 'jawOpen', 'jawRight',
  'mouthClose', 'mouthDimpleLeft', 'mouthDimpleRight', 'mouthFrownLeft', 'mouthFrownRight',
  'mouthFunnel', 'mouthLeft', 'mouthLowerDownLeft', 'mouthLowerDownRight',
  'mouthPressLeft', 'mouthPressRight', 'mouthPucker', 'mouthRight',
  'mouthRollLower', 'mouthRollUpper', 'mouthShrugLower', 'mouthShrugUpper',
  'mouthSmileLeft', 'mouthSmileRight', 'mouthStretchLeft', 'mouthStretchRight',
  'mouthUpperUpLeft', 'mouthUpperUpRight',
  'noseSneerLeft', 'noseSneerRight',
  'tongueOut',
];

export class OpenXRExpressionPack {
  constructor(arrayBuffer) {
    const dv = new DataView(arrayBuffer);
    if (dv.getUint32(0, true) !== EXPR_MAGIC) {
      throw new Error('Invalid OpenXR expression binary magic header');
    }
    const headerLen = dv.getUint32(4, true);
    const headerBytes = new Uint8Array(arrayBuffer, 8, headerLen);
    const header = JSON.parse(new TextDecoder('utf-8').decode(headerBytes));
    const payloadStart = 8 + headerLen;

    this.numVertices = header.numVertices;
    this.numExpressions = header.numExpressions;
    this.pcaDim = header.pcaDim;
    this.expressionNames = header.expressionNames;
    this.nameToIndex = Object.create(null);
    for (let i = 0; i < this.expressionNames.length; i++) {
      this.nameToIndex[this.expressionNames[i]] = i;
    }

    this.openxr2pca = new Float32Array(
      arrayBuffer,
      payloadStart + header.openxr2pcaOffset,
      this.numExpressions * this.pcaDim
    );

    this.shapes = header.shapes.map((s) => ({
      name: s.name,
      count: s.count,
      scale: s.scale,
      indices: new Uint16Array(arrayBuffer, payloadStart + s.idxOffset, s.count),
      deltas: new Int16Array(arrayBuffer, payloadStart + s.delOffset, s.count * 3),
    }));

    this.pupilShape = header.pupilShape
      ? {
          name: header.pupilShape.name,
          count: header.pupilShape.count,
          scale: header.pupilShape.scale,
          indices: new Uint16Array(arrayBuffer, payloadStart + header.pupilShape.idxOffset, header.pupilShape.count),
          deltas: new Int16Array(arrayBuffer, payloadStart + header.pupilShape.delOffset, header.pupilShape.count * 3),
        }
      : null;
  }

  /**
   * Add weighted OpenXR facial blendshapes directly onto vBind (before regional
   * head scaling so giant/tiny stylized heads scale expressions cleanly).
   */
  applyToVertices(weights68, vBind) {
    if (!weights68) return;
    const n = Math.min(this.numExpressions, weights68.length);
    for (let k = 0; k < n; k++) {
      const w = weights68[k];
      if (w < 1e-4 && w > -1e-4) continue;
      const sh = this.shapes[k];
      const ws = w * sh.scale;
      const idx = sh.indices;
      const del = sh.deltas;
      const cnt = sh.count;
      for (let i = 0; i < cnt; i++) {
        const v3 = idx[i] * 3;
        const d3 = i * 3;
        vBind[v3]     += ws * del[d3];
        vBind[v3 + 1] += ws * del[d3 + 1];
        vBind[v3 + 2] += ws * del[d3 + 2];
      }
    }
  }

  /**
   * Apply GNM's native pupil dilation blendshape (pupils_000) driven by wide-eye
   * surprise / vocal intensity.
   */
  applyPupilDilation(dilation, vBind) {
    if (!this.pupilShape || !dilation) return;
    const d = Math.max(-1.5, Math.min(2.5, dilation));
    if (d < 1e-4 && d > -1e-4) return;
    const sh = this.pupilShape;
    const ws = d * sh.scale;
    const idx = sh.indices;
    const del = sh.deltas;
    const cnt = sh.count;
    for (let i = 0; i < cnt; i++) {
      const v3 = idx[i] * 3;
      const d3 = i * 3;
      vBind[v3]     += ws * del[d3];
      vBind[v3 + 1] += ws * del[d3 + 1];
      vBind[v3 + 2] += ws * del[d3 + 2];
    }
  }

  /**
   * Convert 68-channel OpenXR weights -> exact 383-dim GNM Body PCA expression vector.
   */
  toGnmPca383(weights68) {
    const out = new Float32Array(this.pcaDim);
    const M = this.openxr2pca;
    const P = this.pcaDim;
    for (let k = 0; k < this.numExpressions; k++) {
      const w = weights68[k];
      if (w === 0) continue;
      const row = k * P;
      for (let p = 0; p < P; p++) {
        out[p] += w * M[row + p];
      }
    }
    return out;
  }

  /**
   * Map MediaPipe FaceLandmarker 52 ARKit scores onto GNM's 68 OpenXR channels.
   * When mirrorLR=true (front selfie camera mirror mode), Left/Right facial
   * asymmetries swap so the avatar mirrors the performer like a real mirror.
   */
  mapArkitToOpenXR(arkitMap, out68 = new Float32Array(this.numExpressions), mirrorLR = false, maxVal = 3.0) {
    out68.fill(0);
    const swapName = (name) => {
      if (!mirrorLR) return name;
      if (name.endsWith('Left')) return name.slice(0, -4) + 'Right';
      if (name.endsWith('Right')) return name.slice(0, -5) + 'Left';
      return name;
    };
    const g = (name) => arkitMap[swapName(name)] || 0;
    const set = (oxrName, val) => {
      const idx = this.nameToIndex[oxrName];
      if (idx !== undefined) out68[idx] = Math.max(0, Math.min(maxVal, val));
    };

    // Brows
    set('brow_lowerer_l', g('browDownLeft'));
    set('brow_lowerer_r', g('browDownRight'));
    set('inner_brow_raiser_l', g('browInnerUp'));
    set('inner_brow_raiser_r', g('browInnerUp'));
    set('outer_brow_raiser_l', g('browOuterUpLeft'));
    set('outer_brow_raiser_r', g('browOuterUpRight'));

    // Cheeks & Nose
    set('cheek_puff_l', g('cheekPuff'));
    set('cheek_puff_r', g('cheekPuff'));
    set('cheek_raiser_l', g('cheekSquintLeft'));
    set('cheek_raiser_r', g('cheekSquintRight'));
    set('nose_wrinkler_l', g('noseSneerLeft'));
    set('nose_wrinkler_r', g('noseSneerRight'));

    // Eyes
    set('eyes_closed_l', g('eyeBlinkLeft'));
    set('eyes_closed_r', g('eyeBlinkRight'));
    set('lid_tightener_l', g('eyeSquintLeft'));
    set('lid_tightener_r', g('eyeSquintRight'));
    set('upper_lid_raiser_l', g('eyeWideLeft'));
    set('upper_lid_raiser_r', g('eyeWideRight'));
    set('eyes_look_down_l', g('eyeLookDownLeft'));
    set('eyes_look_down_r', g('eyeLookDownRight'));
    set('eyes_look_up_l', g('eyeLookUpLeft'));
    set('eyes_look_up_r', g('eyeLookUpRight'));
    set('eyes_look_left_l', g('eyeLookOutLeft'));
    set('eyes_look_left_r', g('eyeLookInRight'));
    set('eyes_look_right_l', g('eyeLookInLeft'));
    set('eyes_look_right_r', g('eyeLookOutRight'));

    // Jaw
    set('jaw_drop', g('jawOpen'));
    set('jaw_sideways_left', g('jawLeft'));
    set('jaw_sideways_right', g('jawRight'));
    set('jaw_thrust', g('jawForward'));

    // Lips & Mouth
    set('lips_toward', g('mouthClose'));
    set('dimpler_l', g('mouthDimpleLeft'));
    set('dimpler_r', g('mouthDimpleRight'));
    set('lip_corner_depressor_l', g('mouthFrownLeft'));
    set('lip_corner_depressor_r', g('mouthFrownRight'));
    set('lip_corner_puller_l', g('mouthSmileLeft'));
    set('lip_corner_puller_r', g('mouthSmileRight'));
    set('lip_stretcher_l', g('mouthStretchLeft'));
    set('lip_stretcher_r', g('mouthStretchRight'));
    set('lip_pressor_l', g('mouthPressLeft'));
    set('lip_pressor_r', g('mouthPressRight'));
    set('mouth_left', g('mouthLeft'));
    set('mouth_right', g('mouthRight'));
    set('lower_lip_depressor_l', g('mouthLowerDownLeft'));
    set('lower_lip_depressor_r', g('mouthLowerDownRight'));
    set('upper_lip_raiser_l', g('mouthUpperUpLeft'));
    set('upper_lip_raiser_r', g('mouthUpperUpRight'));

    const funnel = g('mouthFunnel');
    set('lip_funneler_lb', funnel);
    set('lip_funneler_lt', funnel);
    set('lip_funneler_rb', funnel);
    set('lip_funneler_rt', funnel);

    const pucker = g('mouthPucker');
    set('lip_pucker_l', pucker);
    set('lip_pucker_r', pucker);

    const rollLo = g('mouthRollLower');
    const rollUp = g('mouthRollUpper');
    set('lip_suck_lb', rollLo);
    set('lip_suck_rb', rollLo);
    set('lip_suck_lt', rollUp);
    set('lip_suck_rt', rollUp);

    set('chin_raiser_b', g('mouthShrugLower'));
    set('chin_raiser_t', g('mouthShrugUpper'));
    set('tongue_out', g('tongueOut'));

    return out68;
  }
}
