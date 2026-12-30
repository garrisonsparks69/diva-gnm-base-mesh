/**
 * Pure-JS exact forward-pass solver for Google GNM Body v4.
 *
 * Evaluates 120 quantized identity modes (61 bone-scale + 24 residual body +
 * 24 face + 8 hand + 3 eyes), exact 61x61 skeletal PCA mapping, joint-anchored
 * regional anatomical proportions (mocap-compatible), bind-space sculpting
 * brushes (Grab, Inflate, Clay, Smooth) with quad-adjacency smoothing, exact
 * X-mirror & L->R / R->L / Avg symmetrize, bone-aligned 64-joint forward
 * kinematics, and the 88-joint swing-twist K=5 sparse LBS rig.
 */

const MAGIC = 0x424d4e47; // 'GNMB' little-endian

function axisAngleToRotMat(rx, ry, rz, out, offset) {
  const theta2 = rx * rx + ry * ry + rz * rz;
  if (theta2 < 1e-16) {
    out[offset] = 1; out[offset + 1] = 0; out[offset + 2] = 0;
    out[offset + 3] = 0; out[offset + 4] = 1; out[offset + 5] = 0;
    out[offset + 6] = 0; out[offset + 7] = 0; out[offset + 8] = 1;
    return;
  }
  const theta = Math.sqrt(theta2);
  const inv = 1.0 / theta;
  const kx = rx * inv, ky = ry * inv, kz = rz * inv;
  const s = Math.sin(theta);
  const omc = 1.0 - Math.cos(theta);
  out[offset]     = 1.0 + omc * (kx * kx - 1.0);
  out[offset + 1] = -s * kz + omc * kx * ky;
  out[offset + 2] =  s * ky + omc * kx * kz;
  out[offset + 3] =  s * kz + omc * ky * kx;
  out[offset + 4] = 1.0 + omc * (ky * ky - 1.0);
  out[offset + 5] = -s * kx + omc * ky * kz;
  out[offset + 6] = -s * ky + omc * kz * kx;
  out[offset + 7] =  s * kx + omc * kz * ky;
  out[offset + 8] = 1.0 + omc * (kz * kz - 1.0);
}

function mat3Mul(A, ao, B, bo, out, oo) {
  const a00 = A[ao],     a01 = A[ao + 1], a02 = A[ao + 2];
  const a10 = A[ao + 3], a11 = A[ao + 4], a12 = A[ao + 5];
  const a20 = A[ao + 6], a21 = A[ao + 7], a22 = A[ao + 8];
  const b00 = B[bo],     b01 = B[bo + 1], b02 = B[bo + 2];
  const b10 = B[bo + 3], b11 = B[bo + 4], b12 = B[bo + 5];
  const b20 = B[bo + 6], b21 = B[bo + 7], b22 = B[bo + 8];
  out[oo]     = a00 * b00 + a01 * b10 + a02 * b20;
  out[oo + 1] = a00 * b01 + a01 * b11 + a02 * b21;
  out[oo + 2] = a00 * b02 + a01 * b12 + a02 * b22;
  out[oo + 3] = a10 * b00 + a11 * b10 + a12 * b20;
  out[oo + 4] = a10 * b01 + a11 * b11 + a12 * b21;
  out[oo + 5] = a10 * b02 + a11 * b12 + a12 * b22;
  out[oo + 6] = a20 * b00 + a21 * b10 + a22 * b20;
  out[oo + 7] = a20 * b01 + a21 * b11 + a22 * b21;
  out[oo + 8] = a20 * b02 + a21 * b12 + a22 * b22;
}

function twistAngle(rx, ry, rz, ax, ay, az) {
  const h2 = 0.25 * (rx * rx + ry * ry + rz * rz);
  let real, imagScale;
  if (h2 <= 1e-5) {
    real = 1.0 - h2 * (0.5 - h2 / 24.0);
    imagScale = 0.5 * (1.0 - h2 * (1.0 / 6.0 - h2 / 120.0));
  } else {
    const h = Math.sqrt(h2);
    real = Math.cos(h);
    imagScale = 0.5 * Math.sin(h) / h;
  }
  let along = imagScale * (rx * ax + ry * ay + rz * az);
  if (real < 0.0) along = -along;
  return 2.0 * Math.atan2(along, Math.abs(real));
}

async function gunzipBuffer(buffer) {
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

export async function loadGNMModel(url, onProgress) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch GNM Body model (${response.status})`);
  }

  let rawBuffer;
  const totalBytes = Number(response.headers.get('content-length')) || 0;
  if (response.body && onProgress) {
    const reader = response.body.getReader();
    const chunks = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      const frac = totalBytes > 0 ? Math.min(0.85, (loaded / totalBytes) * 0.85) : 0.4;
      onProgress(frac, `Downloading model (${(loaded / 1048576).toFixed(1)} MB)`);
    }
    const merged = new Uint8Array(loaded);
    let pos = 0;
    for (const c of chunks) {
      merged.set(c, pos);
      pos += c.byteLength;
    }
    rawBuffer = merged.buffer;
  } else {
    rawBuffer = await response.arrayBuffer();
  }

  const headBytes = new Uint8Array(rawBuffer, 0, 4);
  const isGzip = headBytes[0] === 0x1f && headBytes[1] === 0x8b;
  let buffer = rawBuffer;
  if (isGzip) {
    if (onProgress) onProgress(0.9, 'Decompressing GNM Body weights...');
    buffer = await gunzipBuffer(rawBuffer);
  }

  if (onProgress) onProgress(0.96, 'Initializing 37k-quad solver & sculpt engine...');
  return new GNMBodySolver(buffer);
}

export class GNMBodySolver {
  constructor(arrayBuffer) {
    const dv = new DataView(arrayBuffer);
    const magic = dv.getUint32(0, true);
    if (magic !== MAGIC) {
      throw new Error('Invalid GNM Body binary bundle magic header');
    }
    const headerLen = dv.getUint32(4, true);
    const headerBytes = new Uint8Array(arrayBuffer, 8, headerLen);
    const header = JSON.parse(new TextDecoder('utf-8').decode(headerBytes));
    const payloadStart = 8 + headerLen;

    this.header = header;
    this.numVertices = header.numVertices;
    this.numQuads = header.numQuads;
    this.numUvCoords = header.numUvCoords;
    this.numControlJoints = header.numControlJoints;
    this.numDeformationJoints = header.numDeformationJoints;
    this.numIdentity = header.identityMeta.length;
    this.fullIdentityDim = header.fullIdentityDim;

    this.jointNames = header.jointNames;
    this.jointMap = Object.create(null);
    for (let i = 0; i < this.jointNames.length; i++) {
      this.jointMap[this.jointNames[i]] = i;
    }
    this.jointParents = Int32Array.from(header.jointParentIndices);
    this.rigCtrlIdx = Int32Array.from(header.rigControlJointIndices);
    this.rigTwistDrv = Int32Array.from(header.rigTwistDriverIndices);
    this.rigTwistFrac = Float32Array.from(header.rigTwistFractions);
    this.skeletalStds = Float32Array.from(header.skeletalStds);
    this.udimGroups = header.udimGroups;
    this.counts = header.counts;

    const view = (name, TypedArr) => {
      const info = header.offsets[name];
      return new TypedArr(arrayBuffer, payloadStart + info.offset, info.count);
    };

    this.templateVertices = view('templateVertices', Float32Array);
    this.templateJoints = view('templateJoints', Float32Array);
    this.boneOrientations = view('boneOrientations', Float32Array);
    this.skeletalPcaMapping = view('skeletalPcaMapping', Float32Array);
    this.quads = view('quads', Uint16Array);
    this.quadTiles = view('quadTiles', Uint8Array);
    this.uvCoords = view('uvCoords', Float32Array);
    this.quadUvIndices = view('quadUvIndices', Uint16Array);
    this.mirrorIndices = view('mirrorIndices', Uint16Array);
    this.vertPart = view('vertPart', Uint8Array);
    this.sparseJoints = view('sparseJoints', Uint8Array);
    this.sparseWeightsU16 = view('sparseWeights', Uint16Array);
    this.idJointBasis = view('idJointBasis', Float32Array);

    this.regionMasks = {
      face: view('faceMask', Uint16Array),
      hand: view('handMask', Uint16Array),
      eyes: view('eyesMask', Uint16Array),
    };

    // Pre-decode float weights for tight LBS loop
    this.sparseWeights = new Float32Array(this.sparseWeightsU16.length);
    const invU16 = 1.0 / 65535.0;
    for (let i = 0; i < this.sparseWeightsU16.length; i++) {
      this.sparseWeights[i] = this.sparseWeightsU16[i] * invU16;
    }

    // Build identity component descriptors
    this.identityMeta = header.identityMeta;
    this.identityNameToPackedIdx = Object.create(null);
    this.identityComps = new Array(this.numIdentity);

    for (let k = 0; k < this.numIdentity; k++) {
      const m = header.identityMeta[k];
      this.identityNameToPackedIdx[m.name] = k;
      const del = new Int16Array(arrayBuffer, payloadStart + m.delOffset, m.count * 3);
      if (m.storage === 'sparse') {
        const idx = new Uint16Array(arrayBuffer, payloadStart + m.idxOffset, m.count);
        this.identityComps[k] = {
          storage: 'sparse',
          count: m.count,
          scale: m.scale,
          indices: idx,
          deltas: del,
        };
      } else if (m.storage === 'masked') {
        this.identityComps[k] = {
          storage: 'masked',
          count: m.count,
          scale: m.scale,
          indices: this.regionMasks[m.mask],
          deltas: del,
        };
      } else {
        this.identityComps[k] = {
          storage: 'dense',
          count: m.count,
          scale: m.scale,
          deltas: del,
        };
      }
    }

    // Derive render triangles (full, plus non-cornea / cornea split for Painted Anatomy)
    this.triangles = new Uint32Array(this.numQuads * 6);
    const nonCornea = [];
    const cornea = [];
    for (let q = 0; q < this.numQuads; q++) {
      const q4 = q * 4;
      const t6 = q * 6;
      const a = this.quads[q4];
      const b = this.quads[q4 + 1];
      const c = this.quads[q4 + 2];
      const d = this.quads[q4 + 3];
      this.triangles[t6]     = a;
      this.triangles[t6 + 1] = b;
      this.triangles[t6 + 2] = c;
      this.triangles[t6 + 3] = a;
      this.triangles[t6 + 4] = c;
      this.triangles[t6 + 5] = d;
      const tile = this.quadTiles[q];
      if (tile === 2 || tile === 4) {
        cornea.push(a, b, c, a, c, d);
      } else {
        nonCornea.push(a, b, c, a, c, d);
      }
    }
    this.nonCorneaTriangles = new Uint32Array(nonCornea);
    this.corneaTriangles = new Uint32Array(cornea);

    // Collect tongue vertex indices (vertPart === 7) for direct tongue proportion sliders
    const tongueVerts = [];
    for (let v = 0; v < this.numVertices; v++) {
      if (this.vertPart[v] === 7) tongueVerts.push(v);
    }
    this.tongueIndices = new Uint16Array(tongueVerts);

    // Deduplicated quad-edge index buffer & quad 1-ring adjacency for Smooth brush
    this.quadEdgeIndices = this._buildQuadEdgeIndices();
    const adj = this._buildVertexAdjacency();
    this.adjOffsets = adj.offsets;
    this.adjNeighbors = adj.neighbors;

    // Precompute smooth anatomical region weights from GNM's 88-joint rig
    this.regionWeights = this._buildAnatomicalRegionWeights();

    // Precompute paired L/R joint mirror map so X-Symmetry aligns skeleton joints to 0.000mm too
    this.jointMirrorIndices = new Int32Array(this.numControlJoints);
    for (let j = 0; j < this.numControlJoints; j++) {
      const name = this.jointNames[j];
      let mirrorName = name;
      if (name.startsWith('left_')) mirrorName = 'right_' + name.slice(5);
      else if (name.startsWith('right_')) mirrorName = 'left_' + name.slice(6);
      this.jointMirrorIndices[j] = this.jointMap[mirrorName] ?? j;
    }

    // Persistent bind-space sculpt displacement layer (survives pose & slider edits)
    this.sculptDeltas = new Float32Array(this.numVertices * 3);
    this.hasPoseActive = false;

    // Working buffers
    this.vBind = new Float32Array(this.numVertices * 3);
    this.vOut = new Float32Array(this.numVertices * 3);
    this.vSymTmp = new Float32Array(this.numVertices * 3);
    this.vNorm = new Float32Array(this.numVertices * 3);
    this.jBind = new Float64Array(this.numControlJoints * 3);
    this.rotWorld = new Float64Array(this.numControlJoints * 3);
    this.localR = new Float64Array(this.numControlJoints * 9);
    this.worldR = new Float64Array(this.numControlJoints * 9);
    this.worldT = new Float64Array(this.numControlJoints * 3);
    this.rigR = new Float64Array(this.numDeformationJoints * 9);
    this.skinT = new Float64Array(this.numDeformationJoints * 3);
    this.tmpTwistR = new Float64Array(9);
  }

  _buildQuadEdgeIndices() {
    const seen = new Set();
    const edges = [];
    for (let q = 0; q < this.numQuads; q++) {
      if (this.quadTiles[q] !== 0) continue;
      const q4 = q * 4;
      const v0 = this.quads[q4];
      const v1 = this.quads[q4 + 1];
      const v2 = this.quads[q4 + 2];
      const v3 = this.quads[q4 + 3];
      const pairs = [[v0, v1], [v1, v2], [v2, v3], [v3, v0]];
      for (let i = 0; i < 4; i++) {
        const a = pairs[i][0];
        const b = pairs[i][1];
        const lo = a < b ? a : b;
        const hi = a < b ? b : a;
        const key = (lo << 16) | hi;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push(lo, hi);
        }
      }
    }
    return new Uint32Array(edges);
  }

  _buildVertexAdjacency() {
    const V = this.numVertices;
    const lists = new Array(V);
    for (let i = 0; i < V; i++) lists[i] = [];

    const addEdge = (a, b) => {
      const la = lists[a];
      if (!la.includes(b)) la.push(b);
      const lb = lists[b];
      if (!lb.includes(a)) lb.push(a);
    };

    for (let q = 0; q < this.numQuads; q++) {
      const q4 = q * 4;
      const v0 = this.quads[q4];
      const v1 = this.quads[q4 + 1];
      const v2 = this.quads[q4 + 2];
      const v3 = this.quads[q4 + 3];
      addEdge(v0, v1);
      addEdge(v1, v2);
      addEdge(v2, v3);
      addEdge(v3, v0);
    }

    const offsets = new Int32Array(V + 1);
    let total = 0;
    for (let i = 0; i < V; i++) {
      offsets[i] = total;
      total += lists[i].length;
    }
    offsets[V] = total;
    const neighbors = new Uint16Array(total);
    let ptr = 0;
    for (let i = 0; i < V; i++) {
      const l = lists[i];
      for (let j = 0; j < l.length; j++) neighbors[ptr++] = l[j];
    }
    return { offsets, neighbors };
  }

  /**
   * Build smooth per-vertex regional weight tables directly from GNM's 88-joint
   * LBS skinning weights. Because every deformation joint maps cleanly to a
   * control joint via rigCtrlIdx, these weights give zero-seam anatomical falloff.
   */
  _buildAnatomicalRegionWeights() {
    const V = this.numVertices;
    const J = this.numControlJoints;
    const jm = this.jointMap;

    // Collect descendant sets for hierarchical uniform scaling (head, hands, feet)
    const getDescendants = (rootName) => {
      const set = new Set();
      const rootIdx = jm[rootName];
      if (rootIdx === undefined) return set;
      set.add(rootIdx);
      let changed = true;
      while (changed) {
        changed = false;
        for (let j = 0; j < J; j++) {
          if (!set.has(j) && set.has(this.jointParents[j])) {
            set.add(j);
            changed = true;
          }
        }
      }
      return set;
    };

    const headSet = getDescendants('head');
    const lHandSet = getDescendants('left_hand');
    const rHandSet = getDescendants('right_hand');
    const lFootSet = getDescendants('left_foot');
    const rFootSet = getDescendants('right_foot');

    const idNeck = jm['neck'];
    const idSpine1 = jm['spine_1'];
    const idSpine2 = jm['spine_2'];
    const idSpine3 = jm['spine_3'];
    const idHips = jm['hips'];
    const idLSh = jm['left_shoulder'];
    const idRSh = jm['right_shoulder'];
    const idLArm = jm['left_arm'];
    const idRArm = jm['right_arm'];
    const idLElbow = jm['left_elbow'];
    const idRElbow = jm['right_elbow'];
    const idLLeg = jm['left_leg'];
    const idRLeg = jm['right_leg'];
    const idLKnee = jm['left_knee'];
    const idRKnee = jm['right_knee'];

    // Store sparse (indices, weights) for each region so evaluation is ~0.3 ms
    const buckets = {
      head: [],
      neck: [],
      chest: [],
      waist: [],
      hips: [],
      lShoulder: [],
      rShoulder: [],
      lUpperArm: [],
      rUpperArm: [],
      lForearm: [],
      rForearm: [],
      lHand: [],
      rHand: [],
      lThigh: [],
      rThigh: [],
      lShin: [],
      rShin: [],
      lFoot: [],
      rFoot: [],
    };

    const sj = this.sparseJoints;
    const sw = this.sparseWeights;
    const ctrl = this.rigCtrlIdx;

    for (let v = 0; v < V; v++) {
      let wHead = 0, wNeck = 0, wChest = 0, wWaist = 0, wHips = 0;
      let wLSh = 0, wRSh = 0, wLUA = 0, wRUA = 0, wLFA = 0, wRFA = 0;
      let wLH = 0, wRH = 0, wLTh = 0, wRTh = 0, wLShn = 0, wRShn = 0, wLF = 0, wRF = 0;

      const v5 = v * 5;
      for (let k = 0; k < 5; k++) {
        const w = sw[v5 + k];
        if (w <= 1e-4) break;
        const c = ctrl[sj[v5 + k]];
        if (headSet.has(c)) wHead += w;
        if (c === idNeck) wNeck += w;
        if (c === idSpine3 || c === idLSh || c === idRSh) wChest += w;
        if (c === idSpine2) wChest += w * 0.35;
        if (c === idSpine1 || c === idSpine2) wWaist += w;
        if (c === idHips) wHips += w;
        if (c === idLLeg || c === idRLeg) wHips += w * 0.32;
        if (c === idLSh) wLSh += w;
        if (c === idRSh) wRSh += w;
        if (c === idLArm) { wLUA += w; wLSh += w * 0.35; }
        if (c === idRArm) { wRUA += w; wRSh += w * 0.35; }
        if (c === idLElbow) wLFA += w;
        if (c === idRElbow) wRFA += w;
        if (lHandSet.has(c)) wLH += w;
        if (rHandSet.has(c)) wRH += w;
        if (c === idLLeg) wLTh += w;
        if (c === idRLeg) wRTh += w;
        if (c === idLKnee) wLShn += w;
        if (c === idRKnee) wRShn += w;
        if (lFootSet.has(c)) wLF += w;
        if (rFootSet.has(c)) wRF += w;
      }

      if (wHead > 0.01) buckets.head.push(v, Math.min(1, wHead));
      if (wNeck > 0.01) buckets.neck.push(v, Math.min(1, wNeck));
      if (wChest > 0.01) buckets.chest.push(v, Math.min(1, wChest));
      if (wWaist > 0.01) buckets.waist.push(v, Math.min(1, wWaist));
      if (wHips > 0.01) buckets.hips.push(v, Math.min(1, wHips));
      if (wLSh > 0.01) buckets.lShoulder.push(v, Math.min(1, wLSh));
      if (wRSh > 0.01) buckets.rShoulder.push(v, Math.min(1, wRSh));
      if (wLUA > 0.01) buckets.lUpperArm.push(v, Math.min(1, wLUA));
      if (wRUA > 0.01) buckets.rUpperArm.push(v, Math.min(1, wRUA));
      if (wLFA > 0.01) buckets.lForearm.push(v, Math.min(1, wLFA));
      if (wRFA > 0.01) buckets.rForearm.push(v, Math.min(1, wRFA));
      if (wLH > 0.01) buckets.lHand.push(v, Math.min(1, wLH));
      if (wRH > 0.01) buckets.rHand.push(v, Math.min(1, wRH));
      if (wLTh > 0.01) buckets.lThigh.push(v, Math.min(1, wLTh));
      if (wRTh > 0.01) buckets.rThigh.push(v, Math.min(1, wRTh));
      if (wLShn > 0.01) buckets.lShin.push(v, Math.min(1, wLShn));
      if (wRShn > 0.01) buckets.rShin.push(v, Math.min(1, wRShn));
      if (wLF > 0.01) buckets.lFoot.push(v, Math.min(1, wLF));
      if (wRF > 0.01) buckets.rFoot.push(v, Math.min(1, wRF));
    }

    const pack = (arr) => {
      const n = arr.length / 2;
      const idx = new Uint16Array(n);
      const wts = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        idx[i] = arr[i * 2];
        wts[i] = arr[i * 2 + 1];
      }
      return { idx, wts, count: n };
    };

    const result = {};
    for (const [k, arr] of Object.entries(buckets)) {
      result[k] = pack(arr);
    }
    result.jointSets = {
      head: Array.from(headSet),
      lHand: Array.from(lHandSet),
      rHand: Array.from(rHandSet),
      lFoot: Array.from(lFootSet),
      rFoot: Array.from(rFootSet),
    };
    return result;
  }

  /**
   * Project 61-dim skeletal PCA z-vector to 61 per-bone axial scale deltas
   * and add onto outSkel[0..60].
   */
  addSkeletalPca(zPca, outSkel) {
    const M = this.skeletalPcaMapping;
    for (let r = 0; r < zPca.length; r++) {
      const z = zPca[r];
      if (z === 0) continue;
      const rowOff = r * 61;
      for (let c = 0; c < 61; c++) {
        outSkel[c] += z * M[rowOff + c];
      }
    }
  }

  /**
   * Apply mocap-compatible regional anatomical proportion morphs in bind space.
   * Uniform part scales (Head, Hands, Feet) also scale child joints around the
   * pivot joint so GNM facial & hand mocap pivots remain aligned.
   */
  _applyRegionalDeforms(regions) {
    if (!regions) return;
    const vb = this.vBind;
    const jb = this.jBind;
    const jm = this.jointMap;
    const rw = this.regionWeights;

    // Helper: uniform scale of region + child joints around pivot joint
    const scaleAroundJoint = (region, childJoints, pivotName, amount) => {
      if (!amount) return;
      const factor = Math.pow(2.0, amount * 0.65); // amount in [-2, +2] -> ~0.4x .. 2.46x
      const dScale = factor - 1.0;
      const pIdx = jm[pivotName] * 3;
      const px = jb[pIdx], py = jb[pIdx + 1], pz = jb[pIdx + 2];
      const { idx, wts, count } = region;
      for (let i = 0; i < count; i++) {
        const v3 = idx[i] * 3;
        const s = dScale * wts[i];
        vb[v3]     += (vb[v3] - px) * s;
        vb[v3 + 1] += (vb[v3 + 1] - py) * s;
        vb[v3 + 2] += (vb[v3 + 2] - pz) * s;
      }
      for (let i = 0; i < childJoints.length; i++) {
        const j3 = childJoints[i] * 3;
        if (j3 === pIdx) continue;
        jb[j3]     = px + (jb[j3] - px) * factor;
        jb[j3 + 1] = py + (jb[j3 + 1] - py) * factor;
        jb[j3 + 2] = pz + (jb[j3 + 2] - pz) * factor;
      }
    };

    // Helper: radial scale perpendicular to a bone segment (a -> b)
    const scaleBoneRadial = (region, jAName, jBName, amount) => {
      if (!amount) return;
      const dScale = Math.pow(2.0, amount * 0.6) - 1.0;
      const a3 = jm[jAName] * 3;
      const b3 = jm[jBName] * 3;
      const ax = jb[a3], ay = jb[a3 + 1], az = jb[a3 + 2];
      let dx = jb[b3] - ax, dy = jb[b3 + 1] - ay, dz = jb[b3 + 2] - az;
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len; dy /= len; dz /= len;

      const { idx, wts, count } = region;
      for (let i = 0; i < count; i++) {
        const v3 = idx[i] * 3;
        const rx = vb[v3] - ax, ry = vb[v3 + 1] - ay, rz = vb[v3 + 2] - az;
        const proj = rx * dx + ry * dy + rz * dz;
        const px = rx - proj * dx;
        const py = ry - proj * dy;
        const pz = rz - proj * dz;
        const s = dScale * wts[i];
        vb[v3]     += px * s;
        vb[v3 + 1] += py * s;
        vb[v3 + 2] += pz * s;
      }
    };

    // Helper: independent X/Z torso cross-section scale around joint center
    const scaleTorsoXZ = (region, pivotName, amtX, amtZ, frontBias = 0) => {
      if (!amtX && !amtZ) return;
      const sx = amtX ? Math.pow(2.0, amtX * 0.55) - 1.0 : 0;
      const sz = amtZ ? Math.pow(2.0, amtZ * 0.55) - 1.0 : 0;
      const p3 = jm[pivotName] * 3;
      const px = jb[p3], pz = jb[p3 + 2];
      const { idx, wts, count } = region;
      for (let i = 0; i < count; i++) {
        const v3 = idx[i] * 3;
        const w = wts[i];
        if (sx !== 0) {
          vb[v3] += (vb[v3] - px) * (sx * w);
        }
        if (sz !== 0) {
          const dz = vb[v3 + 2] - pz;
          let zWeight = w;
          // Optional front/back directional bias (e.g. chest front vs glutes rear)
          if (frontBias > 0) {
            zWeight *= dz > 0 ? 1.25 : 0.35;
          } else if (frontBias < 0) {
            zWeight *= dz < 0 ? 1.35 : 0.25;
          }
          vb[v3 + 2] += dz * (sz * zWeight);
        }
      }
    };

    // 1. Torso cross-sections
    scaleTorsoXZ(rw.chest, 'spine_3', regions.reg_chest_w || 0, regions.reg_chest_d || 0, 1);
    scaleTorsoXZ(rw.waist, 'spine_2', regions.reg_waist_w || 0, regions.reg_waist_d || 0, 0);
    scaleTorsoXZ(rw.hips, 'hips', regions.reg_hip_w || 0, regions.reg_glute_d || 0, -1);

    // 2. Shoulder / Deltoid bulk (radial around shoulder->arm)
    if (regions.reg_shoulder_bulk) {
      scaleBoneRadial(rw.lShoulder, 'left_shoulder', 'left_arm', regions.reg_shoulder_bulk);
      scaleBoneRadial(rw.rShoulder, 'right_shoulder', 'right_arm', regions.reg_shoulder_bulk);
    }

    // 3. Neck & Limb Girths
    if (regions.reg_neck_thick) {
      scaleBoneRadial(rw.neck, 'neck', 'head', regions.reg_neck_thick);
    }
    if (regions.reg_uarm_girth) {
      scaleBoneRadial(rw.lUpperArm, 'left_arm', 'left_elbow', regions.reg_uarm_girth);
      scaleBoneRadial(rw.rUpperArm, 'right_arm', 'right_elbow', regions.reg_uarm_girth);
    }
    if (regions.reg_farm_girth) {
      scaleBoneRadial(rw.lForearm, 'left_elbow', 'left_hand', regions.reg_farm_girth);
      scaleBoneRadial(rw.rForearm, 'right_elbow', 'right_hand', regions.reg_farm_girth);
    }
    if (regions.reg_thigh_girth) {
      scaleBoneRadial(rw.lThigh, 'left_leg', 'left_knee', regions.reg_thigh_girth);
      scaleBoneRadial(rw.rThigh, 'right_leg', 'right_knee', regions.reg_thigh_girth);
    }
    if (regions.reg_shin_girth) {
      scaleBoneRadial(rw.lShin, 'left_knee', 'left_foot', regions.reg_shin_girth);
      scaleBoneRadial(rw.rShin, 'right_knee', 'right_foot', regions.reg_shin_girth);
    }

    // 4. Uniform joint-aligned part scales (Head, Hands, Feet)
    if (regions.reg_head_scale) {
      scaleAroundJoint(rw.head, rw.jointSets.head, 'head', regions.reg_head_scale);
    }
    if (regions.reg_hand_scale) {
      scaleAroundJoint(rw.lHand, rw.jointSets.lHand, 'left_hand', regions.reg_hand_scale);
      scaleAroundJoint(rw.rHand, rw.jointSets.rHand, 'right_hand', regions.reg_hand_scale);
    }
    if (regions.reg_foot_scale) {
      scaleAroundJoint(rw.lFoot, rw.jointSets.lFoot, 'left_foot', regions.reg_foot_scale);
      scaleAroundJoint(rw.rFoot, rw.jointSets.rFoot, 'right_foot', regions.reg_foot_scale);
    }

    // Re-plant feet at Y = 0 if foot scale or extreme proportions shifted ground contact
    let minY = Infinity;
    for (let i = 0; i < this.numVertices; i++) {
      const y = vb[i * 3 + 1];
      if (y < minY) minY = y;
    }
    if (Math.abs(minY) > 1e-4 && Number.isFinite(minY)) {
      for (let i = 0; i < this.numVertices; i++) vb[i * 3 + 1] -= minY;
      for (let j = 0; j < this.numControlJoints; j++) jb[j * 3 + 1] -= minY;
    }
  }

  /**
   * Apply tongue length/width/thickness proportions in neutral bind space BEFORE
   * OpenXR tongue curl/waggle expressions so bent tongues never shear along +Z.
   */
  _applyTongueDeforms(regions) {
    if (
      !regions ||
      this.tongueIndices.length === 0 ||
      (!regions.reg_tongue_len && !regions.reg_tongue_width && !regions.reg_tongue_thick)
    ) {
      return;
    }
    const vb = this.vBind;
    const tIdx = this.tongueIndices;
    const tCount = tIdx.length;
    let minZ = Infinity;
    let sumX = 0, sumY = 0;
    for (let i = 0; i < tCount; i++) {
      const v3 = tIdx[i] * 3;
      sumX += vb[v3];
      sumY += vb[v3 + 1];
      if (vb[v3 + 2] < minZ) minZ = vb[v3 + 2];
    }
    const avgX = sumX / tCount;
    const avgY = sumY / tCount;
    const sLen = regions.reg_tongue_len ? Math.pow(2.0, regions.reg_tongue_len * 0.72) : 1.0;
    const sWid = regions.reg_tongue_width ? Math.pow(2.0, regions.reg_tongue_width * 0.58) : 1.0;
    const sThk = regions.reg_tongue_thick ? Math.pow(2.0, regions.reg_tongue_thick * 0.58) : 1.0;
    for (let i = 0; i < tCount; i++) {
      const v3 = tIdx[i] * 3;
      if (sWid !== 1.0) vb[v3] = avgX + (vb[v3] - avgX) * sWid;
      if (sThk !== 1.0) vb[v3 + 1] = avgY + (vb[v3 + 1] - avgY) * sThk;
      if (sLen !== 1.0) vb[v3 + 2] = minZ + (vb[v3 + 2] - minZ) * sLen;
    }
  }

  setExpressionPack(pack) {
    this.expressionPack = pack || null;
  }

  /**
   * Evaluate 3D vertices for packed identity vector [numIdentity],
   * optional bone-aligned rotations [64 * 3], optional symmetry mode,
   * optional regional anatomical proportions, optional OpenXR 68 facial
   * expression weights, optional root translation [3], and optional pupil dilation.
   */
  evaluate(
    packedIdentity,
    rotationsBone = null,
    enforceSymmetry = false,
    regions = null,
    openxrWeights = null,
    rootTranslation = null,
    pupilDilation = 0
  ) {
    const V = this.numVertices;
    const J = this.numControlJoints;
    const D = this.numDeformationJoints;

    this.vBind.set(this.templateVertices);
    for (let i = 0; i < J * 3; i++) this.jBind[i] = this.templateJoints[i];

    if (packedIdentity) {
      const jStride = J * 3;
      const vb = this.vBind;
      const jb = this.jBind;
      const idJB = this.idJointBasis;

      for (let k = 0; k < this.numIdentity; k++) {
        const c = packedIdentity[k];
        if (c === 0) continue;
        const comp = this.identityComps[k];
        const cs = c * comp.scale;
        const del = comp.deltas;

        if (comp.storage === 'dense') {
          const len3 = V * 3;
          for (let i = 0; i < len3; i++) {
            vb[i] += cs * del[i];
          }
        } else {
          const idx = comp.indices;
          const cnt = comp.count;
          for (let i = 0; i < cnt; i++) {
            const v3 = idx[i] * 3;
            const d3 = i * 3;
            vb[v3]     += cs * del[d3];
            vb[v3 + 1] += cs * del[d3 + 1];
            vb[v3 + 2] += cs * del[d3 + 2];
          }
        }

        const jbOff = k * jStride;
        for (let i = 0; i < jStride; i++) {
          jb[i] += c * idJB[jbOff + i];
        }
      }
    }

    // Apply Tongue Proportions in neutral bind pose BEFORE OpenXR expressions so
    // curled/waggled tongues never shear, then expressions, then Head/Body regional scaling
    if (regions) {
      this._applyTongueDeforms(regions);
    }

    // Apply OpenXR facial expressions & pupil dilation BEFORE regional head scaling so
    // giant/tiny stylized heads scale facial deformation cleanly around the head joint
    if (openxrWeights && this.expressionPack) {
      this.expressionPack.applyToVertices(openxrWeights, this.vBind);
    }
    if (pupilDilation && this.expressionPack) {
      this.expressionPack.applyPupilDilation(pupilDilation, this.vBind);
    }

    // Apply mocap-compatible regional proportions
    if (regions) {
      this._applyRegionalDeforms(regions);
    }

    // Add persistent bind-space sculpt displacements
    const sd = this.sculptDeltas;
    const vb = this.vBind;
    const len3 = V * 3;
    for (let i = 0; i < len3; i++) {
      vb[i] += sd[i];
    }

    if (enforceSymmetry) {
      this._symmetrizeInPlace(this.vBind, 'avg');
      this._symmetrizeJointsInPlace(this.jBind);
    }

    let hasPose = false;
    if (rotationsBone) {
      for (let i = 0; i < J * 3; i++) {
        if (rotationsBone[i] !== 0) {
          hasPose = true;
          break;
        }
      }
    }
    if (!hasPose && rootTranslation) {
      if (rootTranslation[0] !== 0 || rootTranslation[1] !== 0 || rootTranslation[2] !== 0) {
        hasPose = true;
      }
    }
    this.hasPoseActive = hasPose;

    if (!hasPose) {
      this.vOut.set(this.vBind);
      return this.vOut;
    }

    // Convert bone-aligned rotations to world-aligned: r_world = B @ r_bone
    const B = this.boneOrientations;
    if (rotationsBone) {
      for (let j = 0; j < J; j++) {
        const r3 = j * 3;
        const b9 = j * 9;
        const bx = rotationsBone[r3], by = rotationsBone[r3 + 1], bz = rotationsBone[r3 + 2];
        const wx = B[b9]     * bx + B[b9 + 1] * by + B[b9 + 2] * bz;
        const wy = B[b9 + 3] * bx + B[b9 + 4] * by + B[b9 + 5] * bz;
        const wz = B[b9 + 6] * bx + B[b9 + 7] * by + B[b9 + 8] * bz;
        this.rotWorld[r3] = wx;
        this.rotWorld[r3 + 1] = wy;
        this.rotWorld[r3 + 2] = wz;
        axisAngleToRotMat(wx, wy, wz, this.localR, b9);
      }
    } else {
      this.rotWorld.fill(0);
      for (let j = 0; j < J; j++) axisAngleToRotMat(0, 0, 0, this.localR, j * 9);
    }

    // Forward kinematics over 64 control joints
    for (let k = 0; k < 9; k++) this.worldR[k] = this.localR[k];
    const tx = rootTranslation ? rootTranslation[0] : 0;
    const ty = rootTranslation ? rootTranslation[1] : 0;
    const tz = rootTranslation ? rootTranslation[2] : 0;
    this.worldT[0] = this.jBind[0] + tx;
    this.worldT[1] = this.jBind[1] + ty;
    this.worldT[2] = this.jBind[2] + tz;

    for (let j = 1; j < J; j++) {
      const p = this.jointParents[j];
      const j9 = j * 9, p9 = p * 9;
      const j3 = j * 3, p3 = p * 3;
      mat3Mul(this.worldR, p9, this.localR, j9, this.worldR, j9);
      const dx = this.jBind[j3] - this.jBind[p3];
      const dy = this.jBind[j3 + 1] - this.jBind[p3 + 1];
      const dz = this.jBind[j3 + 2] - this.jBind[p3 + 2];
      this.worldT[j3]     = this.worldT[p3]     + this.worldR[p9]     * dx + this.worldR[p9 + 1] * dy + this.worldR[p9 + 2] * dz;
      this.worldT[j3 + 1] = this.worldT[p3 + 1] + this.worldR[p9 + 3] * dx + this.worldR[p9 + 4] * dy + this.worldR[p9 + 5] * dz;
      this.worldT[j3 + 2] = this.worldT[p3 + 2] + this.worldR[p9 + 6] * dx + this.worldR[p9 + 7] * dy + this.worldR[p9 + 8] * dz;
    }

    // 88-joint swing-twist deformation rig
    for (let d = 0; d < D; d++) {
      const c = this.rigCtrlIdx[d];
      const c9 = c * 9, c3 = c * 3;
      const d9 = d * 9, d3 = d * 3;
      const drv = this.rigTwistDrv[d];
      if (drv !== -1) {
        const ax = B[c9 + 2], ay = B[c9 + 5], az = B[c9 + 8];
        const dr3 = drv * 3;
        const twAng = twistAngle(
          this.rotWorld[dr3], this.rotWorld[dr3 + 1], this.rotWorld[dr3 + 2],
          ax, ay, az
        );
        const scale = this.rigTwistFrac[d] - (drv === c ? 1.0 : 0.0);
        const ang = scale * twAng;
        axisAngleToRotMat(ax * ang, ay * ang, az * ang, this.tmpTwistR, 0);
        mat3Mul(this.worldR, c9, this.tmpTwistR, 0, this.rigR, d9);
      } else {
        for (let k = 0; k < 9; k++) this.rigR[d9 + k] = this.worldR[c9 + k];
      }
      const jx = this.jBind[c3], jy = this.jBind[c3 + 1], jz = this.jBind[c3 + 2];
      this.skinT[d3]     = this.worldT[c3]     - (this.rigR[d9]     * jx + this.rigR[d9 + 1] * jy + this.rigR[d9 + 2] * jz);
      this.skinT[d3 + 1] = this.worldT[c3 + 1] - (this.rigR[d9 + 3] * jx + this.rigR[d9 + 4] * jy + this.rigR[d9 + 5] * jz);
      this.skinT[d3 + 2] = this.worldT[c3 + 2] - (this.rigR[d9 + 6] * jx + this.rigR[d9 + 7] * jy + this.rigR[d9 + 8] * jz);
    }

    // Exact K=5 sparse LBS
    const sj = this.sparseJoints;
    const sw = this.sparseWeights;
    const rigR = this.rigR;
    const skinT = this.skinT;
    const vo = this.vOut;
    for (let v = 0; v < V; v++) {
      const v3 = v * 3;
      const v5 = v * 5;
      const vx = vb[v3], vy = vb[v3 + 1], vz = vb[v3 + 2];
      let ox = 0, oy = 0, oz = 0;
      for (let k = 0; k < 5; k++) {
        const w = sw[v5 + k];
        if (w === 0) break;
        const d = sj[v5 + k];
        const d9 = d * 9, d3 = d * 3;
        ox += w * (rigR[d9]     * vx + rigR[d9 + 1] * vy + rigR[d9 + 2] * vz + skinT[d3]);
        oy += w * (rigR[d9 + 3] * vx + rigR[d9 + 4] * vy + rigR[d9 + 5] * vz + skinT[d3 + 1]);
        oz += w * (rigR[d9 + 6] * vx + rigR[d9 + 7] * vy + rigR[d9 + 8] * vz + skinT[d3 + 2]);
      }
      vo[v3] = ox;
      vo[v3 + 1] = oy;
      vo[v3 + 2] = oz;
    }

    if (enforceSymmetry) {
      this._symmetrizeInPlace(vo, 'avg');
    }

    return vo;
  }

  /**
   * Transform a posed-space displacement (dx, dy, dz) at vertex v back into
   * bind-space using the transpose of vertex v's blended LBS rotation matrix.
   */
  _poseDeltaToBindDelta(v, dx, dy, dz, out) {
    if (!this.hasPoseActive) {
      out[0] = dx; out[1] = dy; out[2] = dz;
      return;
    }
    const v5 = v * 5;
    const sj = this.sparseJoints;
    const sw = this.sparseWeights;
    const rigR = this.rigR;
    let r00 = 0, r01 = 0, r02 = 0;
    let r10 = 0, r11 = 0, r12 = 0;
    let r20 = 0, r21 = 0, r22 = 0;
    for (let k = 0; k < 5; k++) {
      const w = sw[v5 + k];
      if (w === 0) break;
      const d9 = sj[v5 + k] * 9;
      r00 += w * rigR[d9];     r01 += w * rigR[d9 + 1]; r02 += w * rigR[d9 + 2];
      r10 += w * rigR[d9 + 3]; r11 += w * rigR[d9 + 4]; r12 += w * rigR[d9 + 5];
      r20 += w * rigR[d9 + 6]; r21 += w * rigR[d9 + 7]; r22 += w * rigR[d9 + 8];
    }
    // Transpose multiply (R^T * d)
    out[0] = r00 * dx + r10 * dy + r20 * dz;
    out[1] = r01 * dx + r11 * dy + r21 * dz;
    out[2] = r02 * dx + r12 * dy + r22 * dz;
  }

  /**
   * Capture initial vertex weights for a Grab brush stroke so dragging pulls
   * a coherent clay region smoothly without re-querying radius mid-drag.
   */
  beginGrabStroke(hitPoint, radius, mirrorX = true, protectEyesMouth = true) {
    const captureSide = (cx, cy, cz) => {
      const r2 = radius * radius;
      const invR2 = 1.0 / Math.max(r2, 1e-8);
      const v = this.vOut;
      const vp = this.vertPart;
      const idx = [];
      const wts = [];
      for (let i = 0; i < this.numVertices; i++) {
        if (protectEyesMouth && vp[i] !== 0) continue;
        const i3 = i * 3;
        const dx = v[i3] - cx;
        const dy = v[i3 + 1] - cy;
        const dz = v[i3 + 2] - cz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= r2) continue;
        const t = 1.0 - d2 * invR2;
        idx.push(i);
        wts.push(t * t);
      }
      return { idx: new Uint16Array(idx), wts: new Float32Array(wts) };
    };

    const primary = captureSide(hitPoint[0], hitPoint[1], hitPoint[2]);
    let mirrored = null;
    if (mirrorX) {
      mirrored = captureSide(-hitPoint[0], hitPoint[1], hitPoint[2]);
    }
    return { primary, mirrored };
  }

  applyGrabDelta(grabData, dragDelta, strength = 1.0) {
    if (!grabData) return false;
    const sd = this.sculptDeltas;
    const tmp = [0, 0, 0];
    let touched = false;

    const applySide = (side, dx, dy, dz) => {
      const { idx, wts } = side;
      for (let i = 0; i < idx.length; i++) {
        const vi = idx[i];
        const w = wts[i] * strength;
        this._poseDeltaToBindDelta(vi, dx * w, dy * w, dz * w, tmp);
        const v3 = vi * 3;
        sd[v3]     += tmp[0];
        sd[v3 + 1] += tmp[1];
        sd[v3 + 2] += tmp[2];
        touched = true;
      }
    };

    applySide(grabData.primary, dragDelta[0], dragDelta[1], dragDelta[2]);
    if (grabData.mirrored) {
      applySide(grabData.mirrored, -dragDelta[0], dragDelta[1], dragDelta[2]);
    }
    return touched;
  }

  /**
   * Apply a surface-based sculpt brush stamp ('inflate' | 'clay' | 'smooth').
   */
  applyBrushStamp({
    brush,
    hitPoint,
    hitNormal,
    radius = 0.08,
    strength = 0.5,
    invert = false,
    mirrorX = true,
    protectEyesMouth = true,
  }) {
    const applyOneSide = (cx, cy, cz, nx, ny, nz) => {
      const r2 = radius * radius;
      const invR2 = 1.0 / Math.max(r2, 1e-8);
      const v = this.vOut;
      const n = this.vNorm;
      const vp = this.vertPart;
      const sd = this.sculptDeltas;
      const sign = invert ? -1.0 : 1.0;
      const tmp = [0, 0, 0];
      let touched = false;

      if (brush === 'smooth') {
        const offsets = this.adjOffsets;
        const neighbors = this.adjNeighbors;
        const vb = this.vBind;
        const factor = Math.min(0.85, strength * 0.65);
        const updates = [];

        for (let i = 0; i < this.numVertices; i++) {
          if (protectEyesMouth && vp[i] !== 0) continue;
          const i3 = i * 3;
          const dx = v[i3] - cx;
          const dy = v[i3 + 1] - cy;
          const dz = v[i3 + 2] - cz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2) continue;
          const t = 1.0 - d2 * invR2;
          const w = t * t * factor;

          const start = offsets[i];
          const end = offsets[i + 1];
          const deg = end - start;
          if (deg === 0) continue;

          // Smooth total bind-space surface (smooths both raw sculpt & rough creases)
          let ax = 0, ay = 0, az = 0;
          for (let e = start; e < end; e++) {
            const nb3 = neighbors[e] * 3;
            ax += vb[nb3];
            ay += vb[nb3 + 1];
            az += vb[nb3 + 2];
          }
          const invDeg = 1.0 / deg;
          updates.push(
            i,
            (ax * invDeg - vb[i3]) * w,
            (ay * invDeg - vb[i3 + 1]) * w,
            (az * invDeg - vb[i3 + 2]) * w
          );
        }

        for (let u = 0; u < updates.length; u += 4) {
          const i3 = updates[u] * 3;
          sd[i3]     += updates[u + 1];
          sd[i3 + 1] += updates[u + 2];
          sd[i3 + 2] += updates[u + 3];
          touched = true;
        }
        return touched;
      }

      // Inflate (per-vertex normal) or Clay (average hit plane normal)
      const amp = radius * 0.11 * strength * sign;
      for (let i = 0; i < this.numVertices; i++) {
        if (protectEyesMouth && vp[i] !== 0) continue;
        const i3 = i * 3;
        const dx = v[i3] - cx;
        const dy = v[i3 + 1] - cy;
        const dz = v[i3 + 2] - cz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= r2) continue;
        const t = 1.0 - d2 * invR2;
        const falloff = t * t * amp;

        let dirX, dirY, dirZ;
        if (brush === 'inflate') {
          dirX = n[i3];
          dirY = n[i3 + 1];
          dirZ = n[i3 + 2];
        } else {
          // Clay brush: push along hit normal blended slightly with vertex normal
          dirX = nx * 0.78 + n[i3] * 0.22;
          dirY = ny * 0.78 + n[i3 + 1] * 0.22;
          dirZ = nz * 0.78 + n[i3 + 2] * 0.22;
        }

        this._poseDeltaToBindDelta(i, dirX * falloff, dirY * falloff, dirZ * falloff, tmp);
        sd[i3]     += tmp[0];
        sd[i3 + 1] += tmp[1];
        sd[i3 + 2] += tmp[2];
        touched = true;
      }
      return touched;
    };

    const a = applyOneSide(
      hitPoint[0], hitPoint[1], hitPoint[2],
      hitNormal[0], hitNormal[1], hitNormal[2]
    );
    let b = false;
    if (mirrorX) {
      if (Math.abs(hitPoint[0]) > 0.004) {
        b = applyOneSide(
          -hitPoint[0], hitPoint[1], hitPoint[2],
          -hitNormal[0], hitNormal[1], hitNormal[2]
        );
      } else {
        // Only average vertices within the brush sphere so unrelated asymmetric strokes survive
        const r2 = radius * radius;
        const v = this.vOut;
        const sd = this.sculptDeltas;
        const mir = this.mirrorIndices;
        for (let i = 0; i < this.numVertices; i++) {
          const i3 = i * 3;
          const dx = v[i3] - hitPoint[0];
          const dy = v[i3 + 1] - hitPoint[1];
          const dz = v[i3 + 2] - hitPoint[2];
          if (dx * dx + dy * dy + dz * dz >= r2) continue;
          const m = mir[i];
          if (m === i) {
            sd[i3] = 0;
          } else if (m > i) {
            const m3 = m * 3;
            const ax = 0.5 * (sd[i3] - sd[m3]);
            const ay = 0.5 * (sd[i3 + 1] + sd[m3 + 1]);
            const az = 0.5 * (sd[i3 + 2] + sd[m3 + 2]);
            sd[i3] = ax; sd[i3 + 1] = ay; sd[i3 + 2] = az;
            sd[m3] = -ax; sd[m3 + 1] = ay; sd[m3 + 2] = az;
          }
        }
      }
    }
    return a || b;
  }

  _symmetrizeJointsInPlace(joints) {
    const jm = this.jointMirrorIndices;
    const J = this.numControlJoints;
    for (let j = 0; j < J; j++) {
      const m = jm[j];
      const j3 = j * 3;
      if (m === j) {
        joints[j3] = 0;
      } else if (m > j) {
        const m3 = m * 3;
        const ax = 0.5 * (joints[j3] - joints[m3]);
        const ay = 0.5 * (joints[j3 + 1] + joints[m3 + 1]);
        const az = 0.5 * (joints[j3 + 2] + joints[m3 + 2]);
        joints[j3] = ax; joints[j3 + 1] = ay; joints[j3 + 2] = az;
        joints[m3] = -ax; joints[m3 + 1] = ay; joints[m3 + 2] = az;
      }
    }
  }

  /**
   * Symmetrize the persistent sculpt displacement layer across X = 0 using
   * GNM's exact mirror_indices correspondence.
   *   'avg': average both sides
   *   'l2r': copy anatomical Left (+X) -> Right (-X)
   *   'r2l': copy anatomical Right (-X) -> Left (+X)
   */
  symmetrizeSculptDeltas(mode = 'avg') {
    this._symmetrizeInPlace(this.sculptDeltas, mode, this.templateVertices);
  }

  hasSculptDeltas() {
    const sd = this.sculptDeltas;
    for (let i = 0; i < sd.length; i++) {
      if (Math.abs(sd[i]) > 1e-6) return true;
    }
    return false;
  }

  clearSculptDeltas() {
    this.sculptDeltas.fill(0);
  }

  cloneSculptDeltas() {
    return new Float32Array(this.sculptDeltas);
  }

  restoreSculptDeltas(arr) {
    if (arr && arr.length === this.sculptDeltas.length) {
      this.sculptDeltas.set(arr);
    } else {
      this.sculptDeltas.fill(0);
    }
  }

  _symmetrizeInPlace(verts, mode = 'avg', refPositions = null) {
    const mir = this.mirrorIndices;
    const tmp = this.vSymTmp;
    const ref = refPositions || verts;
    const V = this.numVertices;

    for (let i = 0; i < V; i++) {
      const m = mir[i];
      const i3 = i * 3;
      if (m === i) {
        tmp[i3] = 0;
        tmp[i3 + 1] = verts[i3 + 1];
        tmp[i3 + 2] = verts[i3 + 2];
        continue;
      }
      const m3 = m * 3;
      if (mode === 'l2r') {
        // Anatomical Left is +X; copy +X side onto -X side
        if (ref[i3] >= 0) {
          tmp[i3] = verts[i3];
          tmp[i3 + 1] = verts[i3 + 1];
          tmp[i3 + 2] = verts[i3 + 2];
        } else {
          tmp[i3] = -verts[m3];
          tmp[i3 + 1] = verts[m3 + 1];
          tmp[i3 + 2] = verts[m3 + 2];
        }
      } else if (mode === 'r2l') {
        // Anatomical Right is -X; copy -X side onto +X side
        if (ref[i3] <= 0) {
          tmp[i3] = verts[i3];
          tmp[i3 + 1] = verts[i3 + 1];
          tmp[i3 + 2] = verts[i3 + 2];
        } else {
          tmp[i3] = -verts[m3];
          tmp[i3 + 1] = verts[m3 + 1];
          tmp[i3 + 2] = verts[m3 + 2];
        }
      } else {
        tmp[i3]     = 0.5 * (verts[i3] - verts[m3]);
        tmp[i3 + 1] = 0.5 * (verts[i3 + 1] + verts[m3 + 1]);
        tmp[i3 + 2] = 0.5 * (verts[i3 + 2] + verts[m3 + 2]);
      }
    }
    verts.set(tmp);
  }

  computeNormals() {
    const n = this.vNorm;
    const v = this.vOut;
    const tris = this.triangles;
    n.fill(0);
    for (let i = 0; i < tris.length; i += 3) {
      const a = tris[i] * 3;
      const b = tris[i + 1] * 3;
      const c = tris[i + 2] * 3;
      const ax = v[a], ay = v[a + 1], az = v[a + 2];
      const e1x = v[b] - ax, e1y = v[b + 1] - ay, e1z = v[b + 2] - az;
      const e2x = v[c] - ax, e2y = v[c + 1] - ay, e2z = v[c + 2] - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      n[a] += nx; n[a + 1] += ny; n[a + 2] += nz;
      n[b] += nx; n[b + 1] += ny; n[b + 2] += nz;
      n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
    }
    for (let i = 0; i < this.numVertices; i++) {
      const o = i * 3;
      const nx = n[o], ny = n[o + 1], nz = n[o + 2];
      const len = Math.hypot(nx, ny, nz);
      if (len > 1e-12) {
        const inv = 1.0 / len;
        n[o] = nx * inv;
        n[o + 1] = ny * inv;
        n[o + 2] = nz * inv;
      } else {
        n[o] = 0; n[o + 1] = 1; n[o + 2] = 0;
      }
    }
    return n;
  }

  toFullIdentity352(packedIdentity) {
    const full = new Array(this.fullIdentityDim).fill(0);
    for (let k = 0; k < this.numIdentity; k++) {
      const orig = this.identityMeta[k].originalIndex;
      full[orig] = Number(packedIdentity[k].toFixed(6));
    }
    return full;
  }

  computeMetrics() {
    const v = this.vOut;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < this.numVertices; i++) {
      const y = v[i * 3 + 1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const heightM = maxY - minY;

    const faceMask = this.regionMasks.face;
    const headJIdx = this.jointMap['head'];
    const headY = this.jBind[headJIdx * 3 + 1];
    const headZ = this.jBind[headJIdx * 3 + 2];
    let headMaxY = -Infinity;
    for (let i = 0; i < faceMask.length; i++) {
      const y = v[faceMask[i] * 3 + 1];
      if (y > headMaxY) headMaxY = y;
    }
    const crownAboveJoint = Math.max(0.08, headMaxY - headY);
    const chinFloor = headY - crownAboveJoint * 0.34;
    let headMinY = Infinity;
    for (let i = 0; i < faceMask.length; i++) {
      const v3 = faceMask[i] * 3;
      const y = v[v3 + 1];
      const z = v[v3 + 2];
      if (y > chinFloor && z > headZ + 0.03 && y < headMinY) headMinY = y;
    }
    const headH = Number.isFinite(headMinY) ? Math.max(0.10, headMaxY - headMinY) : crownAboveJoint * 1.3;
    const headsTall = heightM / headH;

    const lArm = this.jointMap['left_arm'] * 3;
    const rArm = this.jointMap['right_arm'] * 3;
    const lLeg = this.jointMap['left_leg'] * 3;
    const rLeg = this.jointMap['right_leg'] * 3;
    const shoulderSpanM = Math.abs(this.jBind[lArm] - this.jBind[rArm]);
    const hipSpanM = Math.abs(this.jBind[lLeg] - this.jBind[rLeg]);

    return {
      heightM,
      heightCm: heightM * 100,
      headsTall,
      shoulderSpanCm: shoulderSpanM * 100,
      hipSpanCm: hipSpanM * 100,
      headCenterY: headY,
      minY,
      maxY,
    };
  }
}
