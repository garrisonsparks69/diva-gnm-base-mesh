/**
 * Blender-ready clean-quad Wavefront .OBJ exporter and GNM Body v4 JSON
 * parameter + sculpt-delta exporter (preserving canonical 37,105-vertex order
 * for GNM motion capture pipelines).
 */

import { buildSolverInputs } from './controls.js';

export function float32ToBase64(f32) {
  const bytes = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength);
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

export function base64ToFloat32(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Float32Array(bytes.buffer);
}

/**
 * Generate a clean-quad Wavefront .OBJ Blob directly from the evaluated
 * GNM Body solver mesh.
 *
 * When skinOnly=false, vertices 1..37105 are written in EXACT canonical GNM
 * vertex order so exported base meshes retain 1:1 correspondence with GNM Body
 * motion capture rigs and blendshapes.
 */
export function buildBlenderOBJ(solver, options = {}) {
  const {
    skinOnly = false,
    includeUVs = true,
    includeGroups = true,
    pose = 'apose',
    symmetry = false,
    characterName = 'diva_gnm_base',
  } = options;

  const verts = solver.vOut;
  const quads = solver.quads;
  const quadTiles = solver.quadTiles;
  const uvCoords = solver.uvCoords;
  const quadUvIdx = solver.quadUvIndices;
  const numQuads = solver.numQuads;

  const activeQuads = [];
  for (let q = 0; q < numQuads; q++) {
    if (skinOnly && quadTiles[q] !== 0) continue;
    activeQuads.push(q);
  }

  let vRemap;
  let usedVerts;
  if (!skinOnly) {
    // Preserve exact canonical GNM 0..37104 vertex ordering for mocap/blendshape transfer!
    vRemap = new Int32Array(solver.numVertices);
    usedVerts = new Array(solver.numVertices);
    for (let i = 0; i < solver.numVertices; i++) {
      usedVerts[i] = i;
      vRemap[i] = i + 1;
    }
  } else {
    vRemap = new Int32Array(solver.numVertices).fill(-1);
    usedVerts = [];
    for (let i = 0; i < activeQuads.length; i++) {
      const q4 = activeQuads[i] * 4;
      for (let c = 0; c < 4; c++) {
        const vi = quads[q4 + c];
        if (vRemap[vi] === -1) {
          usedVerts.push(vi);
          vRemap[vi] = usedVerts.length;
        }
      }
    }
  }

  let uvRemap = null;
  let usedUvs = null;
  if (includeUVs) {
    uvRemap = new Int32Array(solver.numUvCoords).fill(-1);
    usedUvs = [];
    for (let i = 0; i < activeQuads.length; i++) {
      const q4 = activeQuads[i] * 4;
      for (let c = 0; c < 4; c++) {
        const ui = quadUvIdx[q4 + c];
        if (uvRemap[ui] === -1) {
          usedUvs.push(ui);
          uvRemap[ui] = usedUvs.length;
        }
      }
    }
  }

  const metrics = solver.computeMetrics();
  const safeObjName = characterName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'diva_gnm_base';

  const chunks = [];
  chunks.push(
    `# Diva GNM Base Mesh — Google GNM Body v4 Export\n` +
    `# Vertices: ${usedVerts.length} | Quads: ${activeQuads.length} (all-quad topology${skinOnly ? ', skin-only shell' : ', canonical GNM vertex order'})\n` +
    `# Height: ${metrics.heightM.toFixed(3)} m (${metrics.headsTall.toFixed(1)} heads) | Pose: ${pose.toUpperCase()} | X-Symmetry: ${symmetry ? 'ON' : 'OFF'}\n` +
    `# Blender Import: File -> Import -> Wavefront (.obj) with default Up=Y, Forward=-Z\n` +
    `o ${safeObjName}\n`
  );

  const BATCH = 4096;
  for (let start = 0; start < usedVerts.length; start += BATCH) {
    const end = Math.min(start + BATCH, usedVerts.length);
    const lines = new Array(end - start);
    for (let i = start; i < end; i++) {
      const v3 = usedVerts[i] * 3;
      lines[i - start] =
        `v ${verts[v3].toFixed(6)} ${verts[v3 + 1].toFixed(6)} ${verts[v3 + 2].toFixed(6)}`;
    }
    chunks.push(lines.join('\n') + '\n');
  }

  if (includeUVs && usedUvs) {
    for (let start = 0; start < usedUvs.length; start += BATCH) {
      const end = Math.min(start + BATCH, usedUvs.length);
      const lines = new Array(end - start);
      for (let i = start; i < end; i++) {
        const u2 = usedUvs[i] * 2;
        lines[i - start] = `vt ${uvCoords[u2].toFixed(6)} ${uvCoords[u2 + 1].toFixed(6)}`;
      }
      chunks.push(lines.join('\n') + '\n');
    }
  }

  const tileBuckets = new Map();
  for (let i = 0; i < activeQuads.length; i++) {
    const q = activeQuads[i];
    const t = quadTiles[q];
    let arr = tileBuckets.get(t);
    if (!arr) {
      arr = [];
      tileBuckets.set(t, arr);
    }
    arr.push(q);
  }

  chunks.push('s 1\n');

  const sortedTiles = Array.from(tileBuckets.keys()).sort((a, b) => a - b);
  for (const tileIdx of sortedTiles) {
    const bucket = tileBuckets.get(tileIdx);
    const groupMeta = solver.udimGroups[tileIdx];
    const groupName = groupMeta ? groupMeta.name : `part_${tileIdx}`;

    if (includeGroups) {
      chunks.push(`g ${groupName}\nusemtl gnm_${groupName}\n`);
    }

    for (let start = 0; start < bucket.length; start += BATCH) {
      const end = Math.min(start + BATCH, bucket.length);
      const lines = new Array(end - start);
      if (includeUVs) {
        for (let i = start; i < end; i++) {
          const q4 = bucket[i] * 4;
          const v0 = vRemap[quads[q4]];
          const v1 = vRemap[quads[q4 + 1]];
          const v2 = vRemap[quads[q4 + 2]];
          const v3 = vRemap[quads[q4 + 3]];
          const t0 = uvRemap[quadUvIdx[q4]];
          const t1 = uvRemap[quadUvIdx[q4 + 1]];
          const t2 = uvRemap[quadUvIdx[q4 + 2]];
          const t3 = uvRemap[quadUvIdx[q4 + 3]];
          lines[i - start] = `f ${v0}/${t0} ${v1}/${t1} ${v2}/${t2} ${v3}/${t3}`;
        }
      } else {
        for (let i = start; i < end; i++) {
          const q4 = bucket[i] * 4;
          const v0 = vRemap[quads[q4]];
          const v1 = vRemap[quads[q4 + 1]];
          const v2 = vRemap[quads[q4 + 2]];
          const v3 = vRemap[quads[q4 + 3]];
          lines[i - start] = `f ${v0} ${v1} ${v2} ${v3}`;
        }
      }
      chunks.push(lines.join('\n') + '\n');
    }
  }

  return {
    blob: new Blob(chunks, { type: 'text/plain;charset=utf-8' }),
    vertexCount: usedVerts.length,
    quadCount: activeQuads.length,
  };
}

/**
 * Build a portable GNM mocap-ready JSON parameter file containing:
 * - reloadable app_state (sliders, pose, symmetry, unrealRange, sculpt deltas)
 * - full 352-dim gnm_identity_352 vector
 * - custom bind-space vertex offsets (from regional morphs + sculpting)
 * - exact 64x3 custom bind-space joint positions for GNM mocap rigs
 */
export function buildGNMParameterJSON(state, solver, characterName = 'diva_gnm_base') {
  const { packedIdentity, rotationsBone } = buildSolverInputs(state, solver);
  const fullIdentity352 = solver.toFullIdentity352(packedIdentity);
  const rotations64x3 = [];
  const bindJoints64x3 = [];
  for (let j = 0; j < solver.numControlJoints; j++) {
    bindJoints64x3.push([
      Number(solver.jBind[j * 3].toFixed(6)),
      Number(solver.jBind[j * 3 + 1].toFixed(6)),
      Number(solver.jBind[j * 3 + 2].toFixed(6)),
    ]);
    if (rotationsBone) {
      rotations64x3.push([
        Number(rotationsBone[j * 3].toFixed(6)),
        Number(rotationsBone[j * 3 + 1].toFixed(6)),
        Number(rotationsBone[j * 3 + 2].toFixed(6)),
      ]);
    } else {
      rotations64x3.push([0, 0, 0]);
    }
  }
  const metrics = solver.computeMetrics();
  const hasSculpt = solver.hasSculptDeltas();

  const payload = {
    schema: 'diva-gnm-base-mesh-preset-v2',
    model: 'google/gnm-v4',
    variant: 'body',
    name: characterName,
    createdAt: new Date().toISOString(),
    metrics: {
      height_m: Number(metrics.heightM.toFixed(4)),
      heads_tall: Number(metrics.headsTall.toFixed(2)),
    },
    app_state: {
      pose: state.pose === 'mocap' ? 'apose' : state.pose,
      symmetry: state.symmetry,
      unrealRange: state.unrealRange,
      sliders: state.sliders,
      sculpt_deltas_f32_b64: hasSculpt ? float32ToBase64(solver.sculptDeltas) : null,
    },
    gnm_identity_352: fullIdentity352,
    gnm_bind_joints_64x3: bindJoints64x3,
    gnm_rotations_bone_aligned_64x3: rotations64x3,
  };

  return new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
}

export function canNativeShareFiles() {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    const probe = new File(['x'], 'probe.obj', { type: 'text/plain' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export async function shareOrDownloadFile(blob, filename, { preferShare = false } = {}) {
  if (preferShare && canNativeShareFiles()) {
    try {
      const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
      await navigator.share({
        title: filename,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
