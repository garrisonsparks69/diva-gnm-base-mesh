/**
 * Multi-software Motion Capture & Voice Take Exporters for Diva GNM Base Mesh:
 *  - Animated Rigged .GLB (glTF 2.0 binary: custom sculpted character + 64-joint
 *    skinning + skeletal keyframes + animated OpenXR facial morph targets)
 *    for Blender, Unreal Engine, Unity, Godot, and Maya
 *  - .BVH (Biovision Hierarchy skeletal mocap, ZXY Euler degrees)
 *  - .WAV (16-bit PCM voice audio, sample-aligned to Trim In/Out)
 *  - GNM Native .JSON (64x3 bone-aligned rotations + 68 OpenXR + 383 GNM PCA)
 *  - Facial .CSV (frame-by-frame OpenXR expression weights)
 *  - .ZIP Studio Take Bundle (all of the above + Blender auto-sync .py script)
 */

import { zipSync, strToU8 } from 'fflate';
import { buildSolverInputs } from '../gnm/controls.js';
import { float32ToBase64 } from '../gnm/exporter.js';
import { getTrimmedTakeData } from './takes.js';

function boneAxisAngleToWorldAxisAngle(solver, j, bx, by, bz) {
  const B = solver.boneOrientations;
  const b9 = j * 9;
  return [
    B[b9] * bx + B[b9 + 1] * by + B[b9 + 2] * bz,
    B[b9 + 3] * bx + B[b9 + 4] * by + B[b9 + 5] * bz,
    B[b9 + 6] * bx + B[b9 + 7] * by + B[b9 + 8] * bz,
  ];
}

function axisAngleToQuat(wx, wy, wz) {
  const theta = Math.hypot(wx, wy, wz);
  if (theta < 1e-8) return [0, 0, 0, 1];
  const half = theta * 0.5;
  const s = Math.sin(half) / theta;
  return [wx * s, wy * s, wz * s, Math.cos(half)];
}

function axisAngleToMat3(wx, wy, wz) {
  const theta = Math.hypot(wx, wy, wz);
  if (theta < 1e-8) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const inv = 1 / theta;
  const kx = wx * inv, ky = wy * inv, kz = wz * inv;
  const s = Math.sin(theta), omc = 1 - Math.cos(theta);
  return [
    1 + omc * (kx * kx - 1), -s * kz + omc * kx * ky,  s * ky + omc * kx * kz,
     s * kz + omc * ky * kx, 1 + omc * (ky * ky - 1), -s * kx + omc * ky * kz,
    -s * ky + omc * kz * kx,  s * kx + omc * kz * ky, 1 + omc * (kz * kz - 1),
  ];
}

/**
 * Decompose rotation matrix R = Rz(z) * Rx(x) * Ry(y) into ZXY Euler degrees
 * (standard BVH Zrotation Xrotation Yrotation convention).
 */
export function mat3ToEulerZXYDeg(R) {
  // R[7] = R_21 = sin(x)
  const sx = Math.max(-1, Math.min(1, R[7]));
  const x = Math.asin(sx);
  let y, z;
  if (Math.abs(sx) < 0.99999) {
    z = Math.atan2(-R[1], R[4]);
    y = Math.atan2(-R[6], R[8]);
  } else {
    z = Math.atan2(R[3], R[0]);
    y = 0;
  }
  const rad2deg = 180 / Math.PI;
  return [z * rad2deg, x * rad2deg, y * rad2deg];
}

function safeSlug(name) {
  return (name || 'diva_take')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'diva_take';
}

// ============================================================================
// 1. Animated Rigged glTF 2.0 Binary (.GLB) with UVs & Sparse Morph Targets
// ============================================================================
export function buildAnimatedTakeGLB(solver, exprPack, state, rawTake) {
  const take = getTrimmedTakeData(rawTake);
  const { packedIdentity, regions } = buildSolverInputs(state, solver);

  // Evaluate neutral bind pose for the user's current sculpted/hyper-unreal character
  solver.evaluate(packedIdentity, null, state.symmetry, regions, null, null);
  solver.computeNormals();

  const origV = solver.numVertices;
  const J = solver.numControlJoints;
  const N = take.frameCount;

  const origPositions = solver.vBind;
  const origNormals = solver.vNorm;
  const bindJoints = new Float64Array(solver.jBind);

  // Collapse 88-joint weights cleanly onto 64 control joints (top 4 normalized) per original vertex
  const origJ0 = new Uint8Array(origV * 4);
  const origW0 = new Float32Array(origV * 4);
  const ctrlMap = solver.rigCtrlIdx;
  const sj = solver.sparseJoints;
  const sw = solver.sparseWeights;
  const accumJ = new Int32Array(5);
  const accumW = new Float32Array(5);

  for (let v = 0; v < origV; v++) {
    let count = 0;
    const v5 = v * 5;
    for (let k = 0; k < 5; k++) {
      const w = sw[v5 + k];
      if (w <= 1e-6) break;
      const cj = ctrlMap[sj[v5 + k]];
      let found = -1;
      for (let a = 0; a < count; a++) {
        if (accumJ[a] === cj) { found = a; break; }
      }
      if (found >= 0) accumW[found] += w;
      else { accumJ[count] = cj; accumW[count] = w; count++; }
    }
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (accumW[j] > accumW[i]) {
          const tw = accumW[i]; accumW[i] = accumW[j]; accumW[j] = tw;
          const tj = accumJ[i]; accumJ[i] = accumJ[j]; accumJ[j] = tj;
        }
      }
    }
    const keep = Math.min(4, count);
    let sum = 0;
    for (let k = 0; k < keep; k++) sum += accumW[k];
    const inv = sum > 1e-8 ? 1 / sum : 1;
    const v4 = v * 4;
    for (let k = 0; k < keep; k++) {
      origJ0[v4 + k] = accumJ[k];
      origW0[v4 + k] = accumW[k] * inv;
    }
    if (keep === 0) {
      origJ0[v4] = 0;
      origW0[v4] = 1;
    }
  }

  // Build seam-split glTF vertex buffers so TEXCOORD_0 has exact GNM UDIM UVs with zero seam stretch,
  // splitting non-cornea opaque anatomy triangles from transparent cornea overlay triangles
  const pairToGltf = new Map();
  const gltfOrigVert = [];
  const gltfUvIdx = [];
  const origToGltf = Array.from({ length: origV }, () => []);
  const quads = solver.quads;
  const quadTiles = solver.quadTiles;
  const quadUvIdx = solver.quadUvIndices;
  const numQuads = solver.numQuads;
  const bodyTriList = [];
  const corneaTriList = [];

  const getGltfVert = (vi, ui) => {
    const key = (vi << 16) | ui;
    let gi = pairToGltf.get(key);
    if (gi === undefined) {
      gi = gltfOrigVert.length;
      pairToGltf.set(key, gi);
      gltfOrigVert.push(vi);
      gltfUvIdx.push(ui);
      origToGltf[vi].push(gi);
    }
    return gi;
  };

  for (let q = 0; q < numQuads; q++) {
    const q4 = q * 4;
    const g0 = getGltfVert(quads[q4], quadUvIdx[q4]);
    const g1 = getGltfVert(quads[q4 + 1], quadUvIdx[q4 + 1]);
    const g2 = getGltfVert(quads[q4 + 2], quadUvIdx[q4 + 2]);
    const g3 = getGltfVert(quads[q4 + 3], quadUvIdx[q4 + 3]);
    const tile = quadTiles[q];
    const dst = tile === 2 || tile === 4 ? corneaTriList : bodyTriList;
    dst.push(g0, g1, g2, g0, g2, g3);
  }
  const bodyTriangles = new Uint32Array(bodyTriList);
  const corneaTriangles = new Uint32Array(corneaTriList);

  const V = gltfOrigVert.length;
  const bindPositions = new Float32Array(V * 3);
  const bindNormals = new Float32Array(V * 3);
  const texcoords0 = new Float32Array(V * 2);
  const colors0 = new Float32Array(V * 3);
  const joints0 = new Uint8Array(V * 4);
  const weights0 = new Float32Array(V * 4);
  const uvCoords = solver.uvCoords;
  const vertPart = solver.vertPart;

  // Linear RGB Painted Anatomy vertex colors (glTF COLOR_0 is linear space)
  const srgbToLin = (c) => Math.pow(c, 2.2);
  const PART_LIN = [
    [0.87, 0.67, 0.58], // 0 skin
    [0.97, 0.96, 0.95], // 1 sclera
    [0.30, 0.48, 0.42], // 2 iris
    [0.03, 0.03, 0.04], // 3 pupil
    [0.92, 0.96, 1.00], // 4 cornea
    [0.96, 0.94, 0.88], // 5 teeth
    [0.76, 0.38, 0.42], // 6 gums
    [0.88, 0.33, 0.39], // 7 tongue
  ].map((rgb) => rgb.map(srgbToLin));

  for (let g = 0; g < V; g++) {
    const v = gltfOrigVert[g];
    const u = gltfUvIdx[g];
    const g3 = g * 3, v3 = v * 3;
    bindPositions[g3]     = origPositions[v3];
    bindPositions[g3 + 1] = origPositions[v3 + 1];
    bindPositions[g3 + 2] = origPositions[v3 + 2];
    bindNormals[g3]       = origNormals[v3];
    bindNormals[g3 + 1]   = origNormals[v3 + 1];
    bindNormals[g3 + 2]   = origNormals[v3 + 2];
    const rgb = PART_LIN[vertPart[v]] || PART_LIN[0];
    colors0[g3]           = rgb[0];
    colors0[g3 + 1]       = rgb[1];
    colors0[g3 + 2]       = rgb[2];
    // glTF 2.0 UV origin is top-left (V flipped vs OBJ/Mari bottom-left)
    texcoords0[g * 2]     = uvCoords[u * 2];
    texcoords0[g * 2 + 1] = 1.0 - uvCoords[u * 2 + 1];
    const g4 = g * 4, v4 = v * 4;
    joints0[g4]     = origJ0[v4];     joints0[g4 + 1] = origJ0[v4 + 1];
    joints0[g4 + 2] = origJ0[v4 + 2]; joints0[g4 + 3] = origJ0[v4 + 3];
    weights0[g4]     = origW0[v4];     weights0[g4 + 1] = origW0[v4 + 1];
    weights0[g4 + 2] = origW0[v4 + 2]; weights0[g4 + 3] = origW0[v4 + 3];
  }

  // Compute inverse bind matrices (64 x mat4 column-major)
  const invBindMats = new Float32Array(J * 16);
  for (let j = 0; j < J; j++) {
    const o = j * 16;
    invBindMats[o] = 1; invBindMats[o + 5] = 1; invBindMats[o + 10] = 1; invBindMats[o + 15] = 1;
    invBindMats[o + 12] = -bindJoints[j * 3];
    invBindMats[o + 13] = -bindJoints[j * 3 + 1];
    invBindMats[o + 14] = -bindJoints[j * 3 + 2];
  }

  // Select active facial expression morph targets used in this take (+ optional pupils_000)
  const activeExprIndices = [];
  if (exprPack) {
    const E = exprPack.numExpressions;
    for (let k = 0; k < E; k++) {
      let maxW = 0;
      for (let f = 0; f < N; f++) {
        const w = Math.abs(take.expressions[f * E + k]);
        if (w > maxW) maxW = w;
      }
      if (maxW > 0.015) activeExprIndices.push(k);
    }
  }
  let includePupilMorph = false;
  if (exprPack && exprPack.pupilShape && take.pupils) {
    for (let f = 0; f < N; f++) {
      if (Math.abs(take.pupils[f]) > 0.015) {
        includePupilMorph = true;
        break;
      }
    }
  }

  const headScaleFactor = regions && regions.reg_head_scale
    ? Math.pow(2.0, regions.reg_head_scale * 0.65)
    : 1.0;

  // Binary buffer builder (4-byte aligned chunks)
  const binChunks = [];
  let binLen = 0;
  const bufferViews = [];
  const accessors = [];

  const addBufferView = (typedArray, target = undefined) => {
    const pad = (4 - (binLen % 4)) % 4;
    if (pad) {
      binChunks.push(new Uint8Array(pad));
      binLen += pad;
    }
    const byteOffset = binLen;
    const u8 = new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    binChunks.push(u8);
    binLen += u8.byteLength;
    const bv = { buffer: 0, byteOffset, byteLength: u8.byteLength };
    if (target !== undefined) bv.target = target;
    const idx = bufferViews.length;
    bufferViews.push(bv);
    return idx;
  };

  const computeMinMaxVec3 = (arr, includeZero = false) => {
    const min = includeZero ? [0, 0, 0] : [Infinity, Infinity, Infinity];
    const max = includeZero ? [0, 0, 0] : [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < arr.length; i += 3) {
      if (arr[i] < min[0]) min[0] = arr[i];
      if (arr[i + 1] < min[1]) min[1] = arr[i + 1];
      if (arr[i + 2] < min[2]) min[2] = arr[i + 2];
      if (arr[i] > max[0]) max[0] = arr[i];
      if (arr[i + 1] > max[1]) max[1] = arr[i + 1];
      if (arr[i + 2] > max[2]) max[2] = arr[i + 2];
    }
    return { min, max };
  };

  const addAccessor = (bvIdx, componentType, count, type, minMax = null) => {
    const acc = { bufferView: bvIdx, componentType, count, type };
    if (minMax) {
      acc.min = minMax.min;
      acc.max = minMax.max;
    }
    const idx = accessors.length;
    accessors.push(acc);
    return idx;
  };

  // Mesh geometry buffers (shared by Painted Anatomy mesh + transparent cornea mesh)
  const bvPos = addBufferView(bindPositions, 34962);
  const accPos = addAccessor(bvPos, 5126, V, 'VEC3', computeMinMaxVec3(bindPositions));
  const bvNorm = addBufferView(bindNormals, 34962);
  const accNorm = addAccessor(bvNorm, 5126, V, 'VEC3');
  const bvUv = addBufferView(texcoords0, 34962);
  const accUv = addAccessor(bvUv, 5126, V, 'VEC2');
  const bvCol = addBufferView(colors0, 34962);
  const accCol = addAccessor(bvCol, 5126, V, 'VEC3');
  const bvJ0 = addBufferView(joints0, 34962);
  const accJ0 = addAccessor(bvJ0, 5121, V, 'VEC4');
  const bvW0 = addBufferView(weights0, 34962);
  const accW0 = addAccessor(bvW0, 5126, V, 'VEC4');
  const bvBodyIdx = addBufferView(bodyTriangles, 34963);
  const accBodyIdx = addAccessor(bvBodyIdx, 5125, bodyTriangles.length, 'SCALAR');
  const bvCorneaIdx = addBufferView(corneaTriangles, 34963);
  const accCorneaIdx = addAccessor(bvCorneaIdx, 5125, corneaTriangles.length, 'SCALAR');
  const bvIBM = addBufferView(invBindMats);
  const accIBM = addAccessor(bvIBM, 5126, J, 'MAT4');

  // Core glTF 2.0 SPARSE Morph Targets (12x smaller & lower mobile RAM vs dense!)
  const targets = [];
  const targetNames = [];
  const targetSources = []; // { type: 'expr', idx } | { type: 'pupil' }

  const pushSparseMorph = (sh, sourceDesc) => {
    const sc = sh.scale * headScaleFactor;
    const pairs = [];
    for (let i = 0; i < sh.count; i++) {
      const origVi = sh.indices[i];
      const d3 = i * 3;
      const dx = sh.deltas[d3] * sc;
      const dy = sh.deltas[d3 + 1] * sc;
      const dz = sh.deltas[d3 + 2] * sc;
      const mapped = origToGltf[origVi];
      for (let m = 0; m < mapped.length; m++) {
        pairs.push([mapped[m], dx, dy, dz]);
      }
    }
    if (pairs.length === 0) return;
    // glTF 2.0 spec requires sparse indices to be strictly increasing
    pairs.sort((a, b) => a[0] - b[0]);
    const spCount = pairs.length;
    const spIdx = new Uint32Array(spCount);
    const spVals = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      spIdx[i] = pairs[i][0];
      spVals[i * 3]     = pairs[i][1];
      spVals[i * 3 + 1] = pairs[i][2];
      spVals[i * 3 + 2] = pairs[i][3];
    }
    const bvSpIdx = addBufferView(spIdx);
    const bvSpVal = addBufferView(spVals);
    const minMax = computeMinMaxVec3(spVals, true);
    const accIdxSparse = accessors.length;
    accessors.push({
      componentType: 5126,
      count: V,
      type: 'VEC3',
      min: minMax.min,
      max: minMax.max,
      sparse: {
        count: spCount,
        indices: { bufferView: bvSpIdx, componentType: 5125 },
        values: { bufferView: bvSpVal },
      },
    });
    targets.push({ POSITION: accIdxSparse });
    targetNames.push(sh.name);
    targetSources.push(sourceDesc);
  };

  for (const k of activeExprIndices) {
    pushSparseMorph(exprPack.shapes[k], { type: 'expr', idx: k });
  }
  if (includePupilMorph) {
    pushSparseMorph(exprPack.pupilShape, { type: 'pupil' });
  }

  // Scene hierarchy: node 0 = root, nodes 1..64 = joints, node 65 = Painted Anatomy mesh, node 66 = glossy cornea mesh
  const nodes = [];
  const jointNodeIndices = [];
  const childrenMap = Array.from({ length: J }, () => []);
  for (let j = 1; j < J; j++) {
    const p = solver.jointParents[j];
    if (p >= 0 && p < J) childrenMap[p].push(j + 1);
  }

  const meshNodeIdx = J + 1;
  const corneaNodeIdx = J + 2;
  nodes.push({
    name: safeSlug(take.name),
    children: [1, meshNodeIdx, corneaNodeIdx],
  });

  for (let j = 0; j < J; j++) {
    jointNodeIndices.push(j + 1);
    const p = solver.jointParents[j];
    const j3 = j * 3;
    const tx = j === 0 ? bindJoints[0] : bindJoints[j3] - bindJoints[p * 3];
    const ty = j === 0 ? bindJoints[1] : bindJoints[j3 + 1] - bindJoints[p * 3 + 1];
    const tz = j === 0 ? bindJoints[2] : bindJoints[j3 + 2] - bindJoints[p * 3 + 2];
    const node = {
      name: solver.jointNames[j],
      translation: [tx, ty, tz],
      rotation: [0, 0, 0, 1],
    };
    if (childrenMap[j].length > 0) node.children = childrenMap[j];
    nodes.push(node);
  }

  nodes.push({
    name: 'diva_gnm_mesh',
    mesh: 0,
    skin: 0,
  });
  nodes.push({
    name: 'diva_gnm_cornea',
    mesh: 1,
    skin: 0,
  });

  // Animation channels & samplers
  const bvTimes = addBufferView(take.timestamps);
  const accTimes = addAccessor(bvTimes, 5126, N, 'SCALAR', {
    min: [take.timestamps[0]],
    max: [take.timestamps[N - 1]],
  });

  const samplers = [];
  const channels = [];

  // Root hips translation track
  const rootTransArr = new Float32Array(N * 3);
  for (let f = 0; f < N; f++) {
    rootTransArr[f * 3]     = bindJoints[0] + take.translations[f * 3];
    rootTransArr[f * 3 + 1] = bindJoints[1] + take.translations[f * 3 + 1];
    rootTransArr[f * 3 + 2] = bindJoints[2] + take.translations[f * 3 + 2];
  }
  const bvRootT = addBufferView(rootTransArr);
  const accRootT = addAccessor(bvRootT, 5126, N, 'VEC3');
  samplers.push({ input: accTimes, interpolation: 'LINEAR', output: accRootT });
  channels.push({ sampler: samplers.length - 1, target: { node: 1, path: 'translation' } });

  // Per-joint quaternion rotation tracks
  const J3 = J * 3;
  for (let j = 0; j < J; j++) {
    let maxMag = 0;
    for (let f = 0; f < N; f++) {
      const o = f * J3 + j * 3;
      const m = Math.abs(take.rotations[o]) + Math.abs(take.rotations[o + 1]) + Math.abs(take.rotations[o + 2]);
      if (m > maxMag) maxMag = m;
    }
    if (j > 0 && maxMag < 1e-4) continue;

    const quats = new Float32Array(N * 4);
    let prevQ = [0, 0, 0, 1];
    for (let f = 0; f < N; f++) {
      const o = f * J3 + j * 3;
      const [wx, wy, wz] = boneAxisAngleToWorldAxisAngle(
        solver,
        j,
        take.rotations[o],
        take.rotations[o + 1],
        take.rotations[o + 2]
      );
      let q = axisAngleToQuat(wx, wy, wz);
      if (q[0] * prevQ[0] + q[1] * prevQ[1] + q[2] * prevQ[2] + q[3] * prevQ[3] < 0) {
        q = [-q[0], -q[1], -q[2], -q[3]];
      }
      prevQ = q;
      quats[f * 4]     = q[0];
      quats[f * 4 + 1] = q[1];
      quats[f * 4 + 2] = q[2];
      quats[f * 4 + 3] = q[3];
    }
    const bvQ = addBufferView(quats);
    const accQ = addAccessor(bvQ, 5126, N, 'VEC4');
    samplers.push({ input: accTimes, interpolation: 'LINEAR', output: accQ });
    channels.push({ sampler: samplers.length - 1, target: { node: j + 1, path: 'rotation' } });
  }

  // Morph target weights track (OpenXR facial expressions + optional pupils_000)
  if (targets.length > 0) {
    const M = targets.length;
    const E = exprPack.numExpressions;
    const wTrack = new Float32Array(N * M);
    for (let f = 0; f < N; f++) {
      for (let m = 0; m < M; m++) {
        const src = targetSources[m];
        wTrack[f * M + m] =
          src.type === 'pupil'
            ? (take.pupils ? take.pupils[f] || 0 : 0)
            : take.expressions[f * E + src.idx];
      }
    }
    const bvMW = addBufferView(wTrack);
    const accMW = addAccessor(bvMW, 5126, wTrack.length, 'SCALAR');
    samplers.push({ input: accTimes, interpolation: 'LINEAR', output: accMW });
    channels.push({ sampler: samplers.length - 1, target: { node: meshNodeIdx, path: 'weights' } });
  }

  const binPad = (4 - (binLen % 4)) % 4;
  if (binPad) {
    binChunks.push(new Uint8Array(binPad));
    binLen += binPad;
  }

  const meshDef = {
    name: 'diva_gnm_mesh',
    primitives: [
      {
        attributes: {
          POSITION: accPos,
          NORMAL: accNorm,
          TEXCOORD_0: accUv,
          COLOR_0: accCol,
          JOINTS_0: accJ0,
          WEIGHTS_0: accW0,
        },
        indices: accBodyIdx,
        material: 0,
        ...(targets.length > 0 ? { targets } : {}),
      },
    ],
    ...(targets.length > 0
      ? {
          weights: new Array(targets.length).fill(0),
          extras: { targetNames },
        }
      : {}),
  };

  const corneaMeshDef = {
    name: 'diva_gnm_cornea',
    primitives: [
      {
        attributes: {
          POSITION: accPos,
          NORMAL: accNorm,
          TEXCOORD_0: accUv,
          JOINTS_0: accJ0,
          WEIGHTS_0: accW0,
        },
        indices: accCorneaIdx,
        material: 1,
      },
    ],
  };

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'Diva GNM Base Mesh (Google GNM Body v4)',
    },
    scene: 0,
    scenes: [{ name: safeSlug(take.name), nodes: [0] }],
    nodes,
    materials: [
      {
        name: 'gnm_painted_anatomy',
        pbrMetallicRoughness: {
          baseColorFactor: [1.0, 1.0, 1.0, 1.0],
          metallicFactor: 0.0,
          roughnessFactor: 0.62,
        },
      },
      {
        name: 'gnm_eye_cornea',
        alphaMode: 'BLEND',
        pbrMetallicRoughness: {
          baseColorFactor: [0.90, 0.96, 1.0, 0.14],
          metallicFactor: 0.0,
          roughnessFactor: 0.05,
        },
      },
    ],
    meshes: [meshDef, corneaMeshDef],
    skins: [
      {
        name: 'gnm_body_rig',
        inverseBindMatrices: accIBM,
        skeleton: 1,
        joints: jointNodeIndices,
      },
    ],
    animations: [
      {
        name: safeSlug(take.name),
        samplers,
        channels,
      },
    ],
    buffers: [{ byteLength: binLen }],
    bufferViews,
    accessors,
  };

  const jsonBytesRaw = new TextEncoder().encode(JSON.stringify(gltf));
  const jsonPad = (4 - (jsonBytesRaw.byteLength % 4)) % 4;
  const jsonChunkLen = jsonBytesRaw.byteLength + jsonPad;
  const totalLen = 12 + 8 + jsonChunkLen + 8 + binLen;

  const glb = new Uint8Array(totalLen);
  const dv = new DataView(glb.buffer);

  // GLB Header
  dv.setUint32(0, 0x46546c67, true); // 'glTF'
  dv.setUint32(4, 2, true);          // version 2
  dv.setUint32(8, totalLen, true);

  // JSON Chunk
  dv.setUint32(12, jsonChunkLen, true);
  dv.setUint32(16, 0x4e4f534a, true); // 'JSON'
  glb.set(jsonBytesRaw, 20);
  for (let i = 0; i < jsonPad; i++) glb[20 + jsonBytesRaw.byteLength + i] = 0x20; // space pad

  // BIN Chunk
  const binHeaderOff = 20 + jsonChunkLen;
  dv.setUint32(binHeaderOff, binLen, true);
  dv.setUint32(binHeaderOff + 4, 0x004e4942, true); // 'BIN\0'
  let writeOff = binHeaderOff + 8;
  for (const chunk of binChunks) {
    glb.set(chunk, writeOff);
    writeOff += chunk.byteLength;
  }

  return {
    blob: new Blob([glb], { type: 'model/gltf-binary' }),
    bytes: glb,
    morphCount: targetNames.length,
    frameCount: N,
  };
}

// ============================================================================
// 2. Biovision Hierarchy (.BVH) Skeletal Mocap
// ============================================================================
export function buildTakeBVH(solver, state, rawTake) {
  const take = getTrimmedTakeData(rawTake);
  const { packedIdentity, regions } = buildSolverInputs(state, solver);
  solver.evaluate(packedIdentity, null, state.symmetry, regions, null, null);

  const J = solver.numControlJoints;
  const jb = solver.jBind;
  const children = Array.from({ length: J }, () => []);
  for (let j = 1; j < J; j++) {
    const p = solver.jointParents[j];
    if (p >= 0 && p < J) children[p].push(j);
  }

  const lines = ['HIERARCHY'];
  const visitOrder = [];

  const emitJoint = (j, depth) => {
    const pad = '  '.repeat(depth);
    const name = solver.jointNames[j];
    visitOrder.push(j);
    const p = solver.jointParents[j];
    const ox = j === 0 ? jb[0] : jb[j * 3] - jb[p * 3];
    const oy = j === 0 ? jb[1] : jb[j * 3 + 1] - jb[p * 3 + 1];
    const oz = j === 0 ? jb[2] : jb[j * 3 + 2] - jb[p * 3 + 2];

    lines.push(`${pad}${j === 0 ? 'ROOT' : 'JOINT'} ${name}`);
    lines.push(`${pad}{`);
    lines.push(`${pad}  OFFSET ${ox.toFixed(6)} ${oy.toFixed(6)} ${oz.toFixed(6)}`);
    if (j === 0) {
      lines.push(`${pad}  CHANNELS 6 Xposition Yposition Zposition Zrotation Xrotation Yrotation`);
    } else {
      lines.push(`${pad}  CHANNELS 3 Zrotation Xrotation Yrotation`);
    }

    if (children[j].length === 0) {
      // Short tip End Site along parent->joint direction
      const len = Math.hypot(ox, oy, oz) || 1;
      const tip = 0.04;
      lines.push(`${pad}  End Site`);
      lines.push(`${pad}  {`);
      lines.push(
        `${pad}    OFFSET ${((ox / len) * tip).toFixed(6)} ${((oy / len) * tip).toFixed(6)} ${((oz / len) * tip).toFixed(6)}`
      );
      lines.push(`${pad}  }`);
    } else {
      for (const c of children[j]) emitJoint(c, depth + 1);
    }
    lines.push(`${pad}}`);
  };

  emitJoint(0, 0);

  const N = take.frameCount;
  const frameTime = 1.0 / (take.fps || 30);
  lines.push('MOTION');
  lines.push(`Frames: ${N}`);
  lines.push(`Frame Time: ${frameTime.toFixed(6)}`);

  const J3 = J * 3;
  for (let f = 0; f < N; f++) {
    const vals = [];
    for (let k = 0; k < visitOrder.length; k++) {
      const j = visitOrder[k];
      if (j === 0) {
        vals.push(
          (jb[0] + take.translations[f * 3]).toFixed(5),
          (jb[1] + take.translations[f * 3 + 1]).toFixed(5),
          (jb[2] + take.translations[f * 3 + 2]).toFixed(5)
        );
      }
      const o = f * J3 + j * 3;
      const [wx, wy, wz] = boneAxisAngleToWorldAxisAngle(
        solver,
        j,
        take.rotations[o],
        take.rotations[o + 1],
        take.rotations[o + 2]
      );
      const [rz, rx, ry] = mat3ToEulerZXYDeg(axisAngleToMat3(wx, wy, wz));
      vals.push(rz.toFixed(4), rx.toFixed(4), ry.toFixed(4));
    }
    lines.push(vals.join(' '));
  }

  const text = lines.join('\n') + '\n';
  return {
    blob: new Blob([text], { type: 'text/plain;charset=utf-8' }),
    text,
    frameCount: N,
  };
}

// ============================================================================
// 3. GNM Native Take .JSON (for Python gnm_body / custom pipelines)
// ============================================================================
export function buildTakeGNMJson(solver, exprPack, state, rawTake) {
  const take = getTrimmedTakeData(rawTake);
  const { packedIdentity, regions } = buildSolverInputs(state, solver);
  solver.evaluate(packedIdentity, null, state.symmetry, regions, null, null);

  const N = take.frameCount;
  const J = solver.numControlJoints;
  const J3 = J * 3;
  const E = exprPack ? exprPack.numExpressions : 68;

  const frames = new Array(N);
  for (let f = 0; f < N; f++) {
    const rots = [];
    for (let j = 0; j < J; j++) {
      const o = f * J3 + j * 3;
      rots.push([
        Number(take.rotations[o].toFixed(5)),
        Number(take.rotations[o + 1].toFixed(5)),
        Number(take.rotations[o + 2].toFixed(5)),
      ]);
    }
    const oxrSlice = take.expressions.subarray(f * E, (f + 1) * E);
    const oxrArr = Array.from(oxrSlice, (v) => Number(v.toFixed(4)));
    const pca383 = exprPack
      ? Array.from(exprPack.toGnmPca383(oxrSlice), (v) => Number(v.toFixed(4)))
      : null;

    frames[f] = {
      t: Number(take.timestamps[f].toFixed(4)),
      translation: [
        Number(take.translations[f * 3].toFixed(5)),
        Number(take.translations[f * 3 + 1].toFixed(5)),
        Number(take.translations[f * 3 + 2].toFixed(5)),
      ],
      rotations_bone_aligned_64x3: rots,
      openxr_68: oxrArr,
      pupil_dilation: Number((take.pupils ? take.pupils[f] || 0 : 0).toFixed(4)),
      ...(pca383 ? { gnm_expression_pca_383: pca383 } : {}),
    };
  }

  const bindJoints64x3 = [];
  for (let j = 0; j < J; j++) {
    bindJoints64x3.push([
      Number(solver.jBind[j * 3].toFixed(6)),
      Number(solver.jBind[j * 3 + 1].toFixed(6)),
      Number(solver.jBind[j * 3 + 2].toFixed(6)),
    ]);
  }

  const doc = {
    schema: 'diva-gnm-mocap-take-v1',
    model: 'google/gnm-v4',
    variant: 'body',
    take: {
      id: take.id,
      name: take.name,
      slate: take.slate,
      takeNumber: take.takeNumber,
      mode: take.mode,
      tags: take.tags,
      notes: take.notes,
      fps: take.fps,
      duration_sec: Number(take.durationSec.toFixed(4)),
      frame_count: N,
      has_audio: take.hasAudio,
      audio_sample_rate: take.audioSampleRate,
    },
    character: {
      gnm_identity_352: solver.toFullIdentity352(packedIdentity),
      gnm_bind_joints_64x3: bindJoints64x3,
      sculpt_deltas_f32_b64: solver.hasSculptDeltas() ? float32ToBase64(solver.sculptDeltas) : null,
      joint_names: solver.jointNames,
      openxr_expression_names: exprPack ? exprPack.expressionNames : [],
    },
    frames,
  };

  const text = JSON.stringify(doc);
  return {
    blob: new Blob([text], { type: 'application/json;charset=utf-8' }),
    text,
  };
}

// ============================================================================
// 4. OpenXR Facial Blendshapes + Pupil Dilation .CSV (Unreal / Blender / Maya)
// ============================================================================
export function buildTakeFacialCSV(exprPack, rawTake) {
  const take = getTrimmedTakeData(rawTake);
  const names = exprPack
    ? exprPack.expressionNames
    : Array.from({ length: 68 }, (_, i) => `expr_${i}`);
  const N = take.frameCount;
  const E = names.length;
  const fps = take.fps || 30;

  const lines = [`Frame,TimeSec,Timecode,${names.join(',')},pupil_dilation`];
  for (let f = 0; f < N; f++) {
    const t = take.timestamps[f];
    const mins = Math.floor(t / 60);
    const secs = Math.floor(t % 60);
    const frm = Math.floor((t - Math.floor(t)) * fps);
    const tc = `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frm).padStart(2, '0')}`;
    const vals = new Array(E + 1);
    const off = f * E;
    for (let k = 0; k < E; k++) vals[k] = take.expressions[off + k].toFixed(4);
    vals[E] = (take.pupils ? take.pupils[f] || 0 : 0).toFixed(4);
    lines.push(`${f},${t.toFixed(4)},${tc},${vals.join(',')}`);
  }

  const text = lines.join('\n') + '\n';
  return {
    blob: new Blob([text], { type: 'text/csv;charset=utf-8' }),
    text,
  };
}

// ============================================================================
// 5. Trimmed Voice .WAV
// ============================================================================
export function buildTakeWAV(rawTake) {
  const take = getTrimmedTakeData(rawTake);
  if (!take.hasAudio || !take.audioWav) return null;
  return {
    blob: new Blob([take.audioWav], { type: 'audio/wav' }),
    bytes: new Uint8Array(take.audioWav),
  };
}

// ============================================================================
// 6. Blender Auto-Import Helper Script (drops .glb + synced .wav on timeline)
// ============================================================================
function buildBlenderImportScript(slug, fps, frameCount, hasAudio) {
  return `"""
Diva GNM Base Mesh — Blender Auto-Import Script
Open Blender -> Scripting -> Open this file -> Run Script.
Loads the animated rigged GLB (body + facial shape keys) and places the
frame-synced WAV voice track at Frame 1 with Audio Scrubbing enabled.
"""
import os
import bpy

base_dir = os.path.dirname(os.path.abspath(__file__))
glb_path = os.path.join(base_dir, "${slug}.glb")
wav_path = os.path.join(base_dir, "${slug}.wav")

scene = bpy.context.scene
scene.render.fps = ${fps}
scene.frame_start = 1
scene.frame_end = ${Math.max(2, frameCount)}
scene.sync_mode = 'AUDIO_SYNC'
scene.use_audio_scrub = True

if os.path.exists(glb_path):
    bpy.ops.import_scene.gltf(filepath=glb_path)

if ${hasAudio ? 'True' : 'False'} and os.path.exists(wav_path):
    if not scene.sequence_editor:
        scene.sequence_editor_create()
    strips = getattr(scene.sequence_editor, "strips", None) or scene.sequence_editor.sequences
    strips.new_sound(
        name="${slug}_voice",
        filepath=wav_path,
        channel=1,
        frame_start=1,
    )

print("Loaded Diva GNM take: ${slug}")
`;
}

// ============================================================================
// 7. Complete Studio Take .ZIP Bundle
// ============================================================================
export function buildTakeZipBundle(solver, exprPack, state, rawTake) {
  const slug = safeSlug(rawTake.name);
  const glb = buildAnimatedTakeGLB(solver, exprPack, state, rawTake);
  const bvh = buildTakeBVH(solver, state, rawTake);
  const gnmJson = buildTakeGNMJson(solver, exprPack, state, rawTake);
  const csv = buildTakeFacialCSV(exprPack, rawTake);
  const wav = buildTakeWAV(rawTake);
  const pyScript = buildBlenderImportScript(
    slug,
    Math.max(24, Math.min(60, rawTake.fps || 30)),
    glb.frameCount,
    Boolean(wav)
  );

  const files = {
    [`${slug}/${slug}.glb`]: glb.bytes,
    [`${slug}/${slug}.bvh`]: strToU8(bvh.text),
    [`${slug}/${slug}_gnm.json`]: strToU8(gnmJson.text),
    [`${slug}/${slug}_face.csv`]: strToU8(csv.text),
    [`${slug}/import_take_blender.py`]: strToU8(pyScript),
  };
  if (wav) {
    files[`${slug}/${slug}.wav`] = wav.bytes;
  }

  const zipped = zipSync(files, { level: 6 });
  return {
    blob: new Blob([zipped], { type: 'application/zip' }),
    bytes: zipped,
    filename: `${slug}_take_bundle.zip`,
    fileList: Object.keys(files),
  };
}
