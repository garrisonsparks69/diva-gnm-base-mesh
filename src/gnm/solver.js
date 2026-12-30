/**
 * Pure-JS exact forward-pass solver for Google GNM Body v4.
 *
 * Evaluates 120 quantized identity modes (61 bone-scale + 24 residual body +
 * 24 face + 8 hand + 3 eyes), exact 61x61 skeletal PCA mapping, bone-aligned
 * 64-joint forward kinematics, 88-joint swing-twist deformation rig, and
 * exact K=5 sparse LBS. Supports optional exact X-symmetry via mirror_indices.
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

  if (onProgress) onProgress(0.96, 'Initializing 37k-quad solver...');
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

    // Build identity component descriptors (zero-copy views into Int16Array deltas)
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

    // Derive render triangles (exact same signed volume & winding as original triangles)
    this.triangles = new Uint32Array(this.numQuads * 6);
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
    }

    // Derive deduplicated quad-edge index buffer for true quad wireframe display
    this.quadEdgeIndices = this._buildQuadEdgeIndices();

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
    // Only build edges for skin quads (tile 0) so internal mouth/eyes don't clutter wireframe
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
   * Evaluate 3D vertices for packed identity vector [numIdentity],
   * optional bone-aligned rotations [64 * 3], and optional symmetry enforcement.
   */
  evaluate(packedIdentity, rotationsBone = null, enforceSymmetry = false) {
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

    if (enforceSymmetry) {
      this._symmetrizeInPlace(this.vBind);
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

    if (!hasPose) {
      this.vOut.set(this.vBind);
      return this.vOut;
    }

    // Convert bone-aligned rotations to world-aligned: r_world = B @ r_bone
    const B = this.boneOrientations;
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

    // Forward kinematics over 64 control joints
    for (let k = 0; k < 9; k++) this.worldR[k] = this.localR[k];
    this.worldT[0] = this.jBind[0];
    this.worldT[1] = this.jBind[1];
    this.worldT[2] = this.jBind[2];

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
    const vb = this.vBind;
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
      this._symmetrizeInPlace(vo);
    }

    return vo;
  }

  _symmetrizeInPlace(verts) {
    const mir = this.mirrorIndices;
    const tmp = this.vSymTmp;
    const V = this.numVertices;
    for (let i = 0; i < V; i++) {
      const m = mir[i];
      const i3 = i * 3;
      if (m === i) {
        tmp[i3] = 0;
        tmp[i3 + 1] = verts[i3 + 1];
        tmp[i3 + 2] = verts[i3 + 2];
      } else {
        const m3 = m * 3;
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

  /**
   * Expand packed 120-dim identity vector into the full 352-dim GNM Body v4 vector
   * compatible with Google's Python gnm_numpy.GNM(identity=...).
   */
  toFullIdentity352(packedIdentity) {
    const full = new Array(this.fullIdentityDim).fill(0);
    for (let k = 0; k < this.numIdentity; k++) {
      const orig = this.identityMeta[k].originalIndex;
      full[orig] = Number(packedIdentity[k].toFixed(6));
    }
    return full;
  }

  /**
   * Live sculpt proportions: height (m), head height (m), heads-tall ratio,
   * shoulder width (m), hip width (m).
   */
  computeMetrics() {
    const v = this.vOut;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < this.numVertices; i++) {
      const y = v[i * 3 + 1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const heightM = maxY - minY;

    // Estimate chin-to-crown head height using front-facing head vertices
    const faceMask = this.regionMasks.face;
    const headJIdx = this.jointMap['head'];
    const headY = this.jBind[headJIdx * 3 + 1];
    const headZ = this.jBind[headJIdx * 3 + 2];
    const chinFloor = headY - 0.075;
    let headMinY = Infinity, headMaxY = -Infinity;
    for (let i = 0; i < faceMask.length; i++) {
      const v3 = faceMask[i] * 3;
      const y = v[v3 + 1];
      const z = v[v3 + 2];
      if (y > headMaxY) headMaxY = y;
      if (y > chinFloor && z > headZ + 0.03 && y < headMinY) headMinY = y;
    }
    const headH = Number.isFinite(headMinY) ? Math.max(0.16, headMaxY - headMinY) : 0.225;
    const headsTall = heightM / headH;

    // Joint-based shoulder & hip span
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
