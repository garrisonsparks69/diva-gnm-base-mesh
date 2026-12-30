/**
 * Blender-ready clean-quad Wavefront .OBJ exporter and GNM Body v4 JSON
 * parameter exporter, with mobile Web Share API + fallback download support.
 */

import { buildSolverInputs } from './controls.js';

/**
 * Generate a clean-quad Wavefront .OBJ Blob directly from the evaluated
 * GNM Body solver mesh.
 *
 * Coordinate system:
 *   GNM Body is Y-up, +Z forward, real-world meters (feet at Y=0).
 *   Blender's default Wavefront OBJ importer (Up: Y, Forward: -Z) imports this
 *   mesh standing upright on Z=0 facing Front View (-Y) at 1:1 meter scale.
 */
export function buildBlenderOBJ(solver, options = {}) {
  const {
    skinOnly = false,
    includeUVs = true,
    includeGroups = true,
    pose = 'apose',
    symmetry = false,
    characterName = 'gnm_sculpt',
  } = options;

  const verts = solver.vOut;
  const quads = solver.quads;
  const quadTiles = solver.quadTiles;
  const uvCoords = solver.uvCoords;
  const quadUvIdx = solver.quadUvIndices;
  const numQuads = solver.numQuads;

  // Determine active quads
  const activeQuads = [];
  for (let q = 0; q < numQuads; q++) {
    if (skinOnly && quadTiles[q] !== 0) continue;
    activeQuads.push(q);
  }

  // Remap vertex and UV indices densely (avoids orphan vertices in skinOnly mode)
  const vRemap = new Int32Array(solver.numVertices).fill(-1);
  const usedVerts = [];
  for (let i = 0; i < activeQuads.length; i++) {
    const q4 = activeQuads[i] * 4;
    for (let c = 0; c < 4; c++) {
      const vi = quads[q4 + c];
      if (vRemap[vi] === -1) {
        usedVerts.push(vi);
        vRemap[vi] = usedVerts.length; // 1-based OBJ index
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
          uvRemap[ui] = usedUvs.length; // 1-based OBJ index
        }
      }
    }
  }

  const metrics = solver.computeMetrics();
  const safeObjName = characterName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'gnm_sculpt';

  const chunks = [];
  chunks.push(
    `# Google GNM Body v4 Base Sculpt Export\n` +
    `# Vertices: ${usedVerts.length} | Quads: ${activeQuads.length} (all-quad topology)\n` +
    `# Height: ${metrics.heightM.toFixed(3)} m (${metrics.headsTall.toFixed(1)} heads) | Pose: ${pose.toUpperCase()} | X-Symmetry: ${symmetry ? 'ON' : 'OFF'}\n` +
    `# Blender Import: File -> Import -> Wavefront (.obj) with default Up=Y, Forward=-Z\n` +
    `o ${safeObjName}\n`
  );

  // Write vertex positions in batches to keep memory pressure low on mobile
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

  // Write UDIM UVs (tiles 1001..1007)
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

  // Group quads by UDIM part (skin, eyes, teeth, tongue) for easy hiding/masking in Blender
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
 * Build a portable JSON parameter file containing both the UI slider state
 * (for reloading in this web app) and the full 352-dim GNM Body v4 identity
 * vector + 64x3 rotations for Google's Python gnm_numpy.GNM API.
 */
export function buildGNMParameterJSON(state, solver, characterName = 'gnm_sculpt') {
  const { packedIdentity, rotationsBone } = buildSolverInputs(state, solver);
  const fullIdentity352 = solver.toFullIdentity352(packedIdentity);
  const rotations64x3 = [];
  for (let j = 0; j < solver.numControlJoints; j++) {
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

  const payload = {
    schema: 'gnm-body-sculpt-preset-v1',
    model: 'google/gnm-v4',
    variant: 'body',
    name: characterName,
    createdAt: new Date().toISOString(),
    metrics: {
      height_m: Number(metrics.heightM.toFixed(4)),
      heads_tall: Number(metrics.headsTall.toFixed(2)),
    },
    app_state: {
      pose: state.pose,
      symmetry: state.symmetry,
      sliders: state.sliders,
    },
    gnm_identity_352: fullIdentity352,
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
      // Fall through to direct download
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
