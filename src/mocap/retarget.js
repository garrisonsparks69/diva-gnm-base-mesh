/**
 * Hierarchical 3D landmark -> Google GNM Body v4 bone-aligned retargeter
 * with adaptive 1-Euro filtering for smooth phone-camera mocap.
 *
 * Converts MediaPipe Pose (33 3D world landmarks), Face (4x4 transform + 52
 * ARKit blendshapes), and Hands (21 3D landmarks/hand) directly into GNM's
 * 64-joint bone-aligned axis-angle rotations [64*3], root translation [3],
 * and 68-channel OpenXR facial expressions.
 */

function norm3(x, y, z) {
  const l = Math.hypot(x, y, z);
  return l > 1e-8 ? [x / l, y / l, z / l] : [0, 1, 0];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function mat3Mul(A, B) {
  return [
    A[0] * B[0] + A[1] * B[3] + A[2] * B[6],
    A[0] * B[1] + A[1] * B[4] + A[2] * B[7],
    A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
    A[3] * B[0] + A[4] * B[3] + A[5] * B[6],
    A[3] * B[1] + A[4] * B[4] + A[5] * B[7],
    A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
    A[6] * B[0] + A[7] * B[3] + A[8] * B[6],
    A[6] * B[1] + A[7] * B[4] + A[8] * B[7],
    A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
  ];
}

function mat3T(A) {
  return [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
}

function mat3Vec(A, v) {
  return [
    A[0] * v[0] + A[1] * v[1] + A[2] * v[2],
    A[3] * v[0] + A[4] * v[1] + A[5] * v[2],
    A[6] * v[0] + A[7] * v[1] + A[8] * v[2],
  ];
}

function axisAngleToMat3(ax, ay, az, theta) {
  if (Math.abs(theta) < 1e-8) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const s = Math.sin(theta);
  const omc = 1 - Math.cos(theta);
  return [
    1 + omc * (ax * ax - 1), -s * az + omc * ax * ay,  s * ay + omc * ax * az,
     s * az + omc * ay * ax, 1 + omc * (ay * ay - 1), -s * ax + omc * ay * az,
    -s * ay + omc * az * ax,  s * ax + omc * az * ay, 1 + omc * (az * az - 1),
  ];
}

/**
 * Shortest-arc rotation matrix aligning unit vector u -> unit vector v.
 */
function rotBetween(u, v) {
  const c = Math.max(-1, Math.min(1, dot3(u, v)));
  if (c > 0.99999) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  if (c < -0.99999) {
    // 180° fallback around any perpendicular axis
    const ortho = Math.abs(u[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
    const ax = norm3(...cross3(u, ortho));
    return axisAngleToMat3(ax[0], ax[1], ax[2], Math.PI);
  }
  const cr = cross3(u, v);
  const s = Math.hypot(cr[0], cr[1], cr[2]);
  const theta = Math.atan2(s, c);
  return axisAngleToMat3(cr[0] / s, cr[1] / s, cr[2] / s, theta);
}

/**
 * Matrix logarithm: SO(3) 3x3 rotation matrix -> world axis-angle [rx, ry, rz].
 */
export function mat3ToAxisAngle(R) {
  const trace = R[0] + R[4] + R[8];
  const cosTheta = Math.max(-1, Math.min(1, (trace - 1) * 0.5));
  const theta = Math.acos(cosTheta);
  if (theta < 1e-6) {
    return [
      0.5 * (R[7] - R[5]),
      0.5 * (R[2] - R[6]),
      0.5 * (R[3] - R[1]),
    ];
  }
  const sinTheta = Math.sin(theta);
  if (Math.abs(sinTheta) < 1e-5) {
    // Near pi
    const xx = Math.max(0, (R[0] + 1) * 0.5);
    const yy = Math.max(0, (R[4] + 1) * 0.5);
    const zz = Math.max(0, (R[8] + 1) * 0.5);
    let x = Math.sqrt(xx), y = Math.sqrt(yy), z = Math.sqrt(zz);
    if (R[7] - R[5] < 0) x = -x;
    if (R[2] - R[6] < 0) y = -y;
    if (R[3] - R[1] < 0) z = -z;
    const l = Math.hypot(x, y, z) || 1;
    return [(x / l) * theta, (y / l) * theta, (z / l) * theta];
  }
  const k = theta / (2 * sinTheta);
  return [
    (R[7] - R[5]) * k,
    (R[2] - R[6]) * k,
    (R[3] - R[1]) * k,
  ];
}

function clampAxisAngle(aa, maxRad) {
  const len = Math.hypot(aa[0], aa[1], aa[2]);
  if (len <= maxRad || len < 1e-8) return aa;
  const s = maxRad / len;
  return [aa[0] * s, aa[1] * s, aa[2] * s];
}

/**
 * Vectorized 1-Euro low-pass filter (Casiez et al.) for smooth, low-latency mocap.
 */
export class OneEuroArrayFilter {
  constructor(size, minCutoff = 1.6, beta = 0.08, dCutoff = 1.0) {
    this.size = size;
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.xPrev = new Float32Array(size);
    this.dxPrev = new Float32Array(size);
    this.initialized = false;
    this.lastT = 0;
  }

  reset() {
    this.initialized = false;
    this.xPrev.fill(0);
    this.dxPrev.fill(0);
  }

  _alpha(dt, cutoff) {
    const tau = 1.0 / (2 * Math.PI * cutoff);
    return 1.0 / (1.0 + tau / Math.max(dt, 1e-4));
  }

  filter(values, tSec, out = new Float32Array(this.size)) {
    if (!this.initialized) {
      this.xPrev.set(values);
      this.dxPrev.fill(0);
      this.lastT = tSec;
      this.initialized = true;
      out.set(values);
      return out;
    }
    const dt = Math.max(1 / 120, Math.min(0.2, tSec - this.lastT));
    this.lastT = tSec;
    const aD = this._alpha(dt, this.dCutoff);

    for (let i = 0; i < this.size; i++) {
      const x = values[i];
      const dx = (x - this.xPrev[i]) / dt;
      const dxHat = aD * dx + (1 - aD) * this.dxPrev[i];
      const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
      const aX = this._alpha(dt, cutoff);
      const xHat = aX * x + (1 - aX) * this.xPrev[i];
      this.xPrev[i] = xHat;
      this.dxPrev[i] = dxHat;
      out[i] = xHat;
    }
    return out;
  }
}

export class GNMMocapRetargeter {
  constructor(solver) {
    this.solver = solver;
    this.jm = solver.jointMap;

    // Precompute bind-pose rest bone directions in GNM Y-up world space
    this.restDirs = Object.create(null);
    const pairs = [
      ['hips', 'spine_1'],
      ['spine_1', 'spine_2'],
      ['spine_2', 'spine_3'],
      ['spine_3', 'neck'],
      ['neck', 'head'],
      ['left_arm', 'left_elbow'],
      ['left_elbow', 'left_hand'],
      ['right_arm', 'right_elbow'],
      ['right_elbow', 'right_hand'],
      ['left_leg', 'left_knee'],
      ['left_knee', 'left_foot'],
      ['right_leg', 'right_knee'],
      ['right_knee', 'right_foot'],
    ];
    const tj = solver.templateJoints;
    for (const [p, c] of pairs) {
      const p3 = this.jm[p] * 3;
      const c3 = this.jm[c] * 3;
      this.restDirs[p] = norm3(tj[c3] - tj[p3], tj[c3 + 1] - tj[p3 + 1], tj[c3 + 2] - tj[p3 + 2]);
    }

    this.rotFilter = new OneEuroArrayFilter(solver.numControlJoints * 3, 2.2, 0.12);
    this.transFilter = new OneEuroArrayFilter(3, 1.8, 0.05);
    this.exprFilter = new OneEuroArrayFilter(68, 3.2, 0.15);

    this.rawRot = new Float32Array(solver.numControlJoints * 3);
    this.rawTrans = new Float32Array(3);
    this.rawExpr = new Float32Array(68);
    this.outRot = new Float32Array(solver.numControlJoints * 3);
    this.outTrans = new Float32Array(3);
    this.outExpr = new Float32Array(68);
    this.baseHipCenter = null;
  }

  reset() {
    this.rotFilter.reset();
    this.transFilter.reset();
    this.exprFilter.reset();
    this.rawRot.fill(0);
    this.rawTrans.fill(0);
    this.rawExpr.fill(0);
    this.baseHipCenter = null;
    this._lastPoseSec = -10;
    this._lastFaceSec = -10;
    this._lastHandSec = -10;
    this._lastMode = null;
  }

  _orthonormalizeMat3(R) {
    // Gram-Schmidt orthonormalization of columns ensuring proper SO(3) det = +1
    const c0 = norm3(R[0], R[3], R[6]);
    const c1Raw = [R[1], R[4], R[7]];
    const d01 = dot3(c0, c1Raw);
    const c1 = norm3(
      c1Raw[0] - d01 * c0[0],
      c1Raw[1] - d01 * c0[1],
      c1Raw[2] - d01 * c0[2]
    );
    const c2 = norm3(...cross3(c0, c1));
    return [
      c0[0], c1[0], c2[0],
      c0[1], c1[1], c2[1],
      c0[2], c1[2], c2[2],
    ];
  }

  _decayJoints(names, factor) {
    for (let i = 0; i < names.length; i++) {
      const idx = this.jm[names[i]];
      if (idx === undefined) continue;
      const o = idx * 3;
      this.rawRot[o] *= factor;
      this.rawRot[o + 1] *= factor;
      this.rawRot[o + 2] *= factor;
    }
  }

  setSmoothing(level) {
    // level: 0 (raw/snappy) .. 1 (very smooth)
    const minCut = 4.5 - level * 3.4; // 4.5 -> 1.1 Hz
    this.rotFilter.minCutoff = minCut;
    this.transFilter.minCutoff = Math.max(0.8, minCut * 0.8);
    this.exprFilter.minCutoff = minCut * 1.4;
  }

  _writeBoneLocalFromWorld(jointName, RlocalWorld, maxRad = 2.6) {
    const idx = this.jm[jointName];
    if (idx === undefined) return;
    const rWorld = clampAxisAngle(mat3ToAxisAngle(RlocalWorld), maxRad);
    // r_bone = B^T @ r_world
    const B = this.solver.boneOrientations;
    const b9 = idx * 9;
    const bx = B[b9] * rWorld[0] + B[b9 + 3] * rWorld[1] + B[b9 + 6] * rWorld[2];
    const by = B[b9 + 1] * rWorld[0] + B[b9 + 4] * rWorld[1] + B[b9 + 7] * rWorld[2];
    const bz = B[b9 + 2] * rWorld[0] + B[b9 + 5] * rWorld[1] + B[b9 + 8] * rWorld[2];
    const r3 = idx * 3;
    this.rawRot[r3] = bx;
    this.rawRot[r3 + 1] = by;
    this.rawRot[r3 + 2] = bz;
  }

  _mpToGnm(lm, mirrorCamera) {
    return mirrorCamera
      ? [lm.x, -lm.y, -lm.z]
      : [-lm.x, -lm.y, -lm.z];
  }

  /**
   * Retarget one camera frame into filtered GNM rotations, root translation,
   * and OpenXR 68 facial expression weights. Holds last valid values across
   * brief occlusions (decays gently after prolonged loss) to prevent zero-snaps.
   */
  processFrame({
    timeSec,
    mode = 'upper', // 'full' | 'upper' | 'face'
    mirrorCamera = true,
    poseWorldLandmarks = null,
    poseImageLandmarks = null,
    faceMatrix4 = null,
    arkitScores = null,
    handLandmarks = null,
    voiceLevel = 0,
    voiceLipSyncBoost = false,
  }) {
    if (this._lastMode !== mode) {
      // Zero inactive regions when switching capture modes cleanly
      if (mode === 'face') {
        this._decayJoints(
          ['hips', 'spine_1', 'spine_2', 'spine_3', 'left_arm', 'left_elbow', 'right_arm', 'right_elbow', 'left_leg', 'left_knee', 'right_leg', 'right_knee'],
          0
        );
        this.rawTrans.fill(0);
      } else if (mode === 'upper') {
        this._decayJoints(['hips', 'left_leg', 'left_knee', 'right_leg', 'right_knee'], 0);
        this.rawTrans.fill(0);
      }
      this._lastMode = mode;
    }

    let Rspine3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

    // 1. Body / Upper-body Pose retargeting
    if ((mode === 'full' || mode === 'upper') && poseWorldLandmarks && poseWorldLandmarks.length >= 29) {
      this._lastPoseSec = timeSec;
      const lm = (i) => this._mpToGnm(poseWorldLandmarks[i], mirrorCamera);
      const vis = (i) => (poseWorldLandmarks[i].visibility ?? 1.0);

      const iLSh = mirrorCamera ? 12 : 11;
      const iRSh = mirrorCamera ? 11 : 12;
      const iLEl = mirrorCamera ? 14 : 13;
      const iREl = mirrorCamera ? 13 : 14;
      const iLWr = mirrorCamera ? 16 : 15;
      const iRWr = mirrorCamera ? 15 : 16;
      const iLHp = mirrorCamera ? 24 : 23;
      const iRHp = mirrorCamera ? 23 : 24;
      const iLKn = mirrorCamera ? 26 : 25;
      const iRKn = mirrorCamera ? 25 : 26;
      const iLAn = mirrorCamera ? 28 : 27;
      const iRAn = mirrorCamera ? 27 : 28;

      const lSh = lm(iLSh), rSh = lm(iRSh);
      const lHp = lm(iLHp), rHp = lm(iRHp);

      const midHip = [(lHp[0] + rHp[0]) * 0.5, (lHp[1] + rHp[1]) * 0.5, (lHp[2] + rHp[2]) * 0.5];
      const midSh = [(lSh[0] + rSh[0]) * 0.5, (lSh[1] + rSh[1]) * 0.5, (lSh[2] + rSh[2]) * 0.5];

      const hipX = norm3(lHp[0] - rHp[0], lHp[1] - rHp[1], lHp[2] - rHp[2]);
      const upDir = norm3(midSh[0] - midHip[0], midSh[1] - midHip[1], midSh[2] - midHip[2]);
      const shX = norm3(lSh[0] - rSh[0], lSh[1] - rSh[1], lSh[2] - rSh[2]);

      const fwdHip = norm3(...cross3(hipX, upDir));
      const orthoHipX = norm3(...cross3(upDir, fwdHip));
      const Rhips = [
        orthoHipX[0], upDir[0], fwdHip[0],
        orthoHipX[1], upDir[1], fwdHip[1],
        orthoHipX[2], upDir[2], fwdHip[2],
      ];

      const fwdSh = norm3(...cross3(shX, upDir));
      const orthoShX = norm3(...cross3(upDir, fwdSh));
      const Rtorso = [
        orthoShX[0], upDir[0], fwdSh[0],
        orthoShX[1], upDir[1], fwdSh[1],
        orthoShX[2], upDir[2], fwdSh[2],
      ];

      let Rroot = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      if (mode === 'full') {
        Rroot = Rhips;
        this._writeBoneLocalFromWorld('hips', Rroot, 1.5);
        const RspineDelta = mat3Mul(mat3T(Rroot), Rtorso);
        const aaSpine = clampAxisAngle(mat3ToAxisAngle(RspineDelta), 1.0);
        const spMag = Math.hypot(...aaSpine);
        const RspStep = spMag > 1e-6
          ? axisAngleToMat3(aaSpine[0] / spMag, aaSpine[1] / spMag, aaSpine[2] / spMag, spMag / 3)
          : [1, 0, 0, 0, 1, 0, 0, 0, 1];
        this._writeBoneLocalFromWorld('spine_1', RspStep, 0.45);
        this._writeBoneLocalFromWorld('spine_2', RspStep, 0.45);
        this._writeBoneLocalFromWorld('spine_3', RspStep, 0.45);
        Rspine3 = Rtorso;

        if (poseImageLandmarks && poseImageLandmarks.length >= 25) {
          const imMidX = (poseImageLandmarks[23].x + poseImageLandmarks[24].x) * 0.5;
          const imMidY = (poseImageLandmarks[23].y + poseImageLandmarks[24].y) * 0.5;
          if (!this.baseHipCenter) this.baseHipCenter = [imMidX, imMidY];
          const signX = mirrorCamera ? -1 : 1;
          this.rawTrans[0] = Math.max(-0.8, Math.min(0.8, (imMidX - this.baseHipCenter[0]) * 1.4 * signX));
          this.rawTrans[1] = Math.max(-0.35, Math.min(0.45, (this.baseHipCenter[1] - imMidY) * 1.1));
        }
      } else {
        const aaTorso = clampAxisAngle(mat3ToAxisAngle(Rtorso), 0.9);
        const mag = Math.hypot(...aaTorso);
        const RspStep = mag > 1e-6
          ? axisAngleToMat3(aaTorso[0] / mag, aaTorso[1] / mag, aaTorso[2] / mag, mag / 3)
          : [1, 0, 0, 0, 1, 0, 0, 0, 1];
        this._writeBoneLocalFromWorld('spine_1', RspStep, 0.35);
        this._writeBoneLocalFromWorld('spine_2', RspStep, 0.35);
        this._writeBoneLocalFromWorld('spine_3', RspStep, 0.35);
        Rspine3 = Rtorso;
      }

      const solveChain = (jUpper, jLower, Rparent, p0, p1, p2, v1, v2) => {
        if (v1 < 0.35) return; // Hold previous limb rotation across brief occlusion
        const dUpperTarget = norm3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        const dUpperRestWorld = mat3Vec(Rparent, this.restDirs[jUpper]);
        const RswingUpper = rotBetween(dUpperRestWorld, dUpperTarget);
        const RupperWorld = mat3Mul(RswingUpper, Rparent);
        const RupperLocal = mat3Mul(mat3T(Rparent), RupperWorld);
        this._writeBoneLocalFromWorld(jUpper, RupperLocal, 2.5);

        if (v2 < 0.35) return;
        const dLowerTarget = norm3(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
        const dLowerRestWorld = mat3Vec(RupperWorld, this.restDirs[jLower]);
        const RswingLower = rotBetween(dLowerRestWorld, dLowerTarget);
        const RlowerWorld = mat3Mul(RswingLower, RupperWorld);
        const RlowerLocal = mat3Mul(mat3T(RupperWorld), RlowerWorld);
        this._writeBoneLocalFromWorld(jLower, RlowerLocal, 2.5);
      };

      solveChain('left_arm', 'left_elbow', Rspine3, lSh, lm(iLEl), lm(iLWr), vis(iLEl), vis(iLWr));
      solveChain('right_arm', 'right_elbow', Rspine3, rSh, lm(iREl), lm(iRWr), vis(iREl), vis(iRWr));

      if (mode === 'full') {
        solveChain('left_leg', 'left_knee', Rroot, lHp, lm(iLKn), lm(iLAn), vis(iLKn), vis(iLAn));
        solveChain('right_leg', 'right_knee', Rroot, rHp, lm(iRKn), lm(iRAn), vis(iRKn), vis(iRAn));
      }
    } else if ((mode === 'full' || mode === 'upper') && timeSec - this._lastPoseSec > 0.6) {
      // Gentle decay toward neutral only after prolonged body tracking loss
      this._decayJoints(
        ['hips', 'spine_1', 'spine_2', 'spine_3', 'left_arm', 'left_elbow', 'right_arm', 'right_elbow', 'left_leg', 'left_knee', 'right_leg', 'right_knee'],
        0.92
      );
      this.rawTrans[0] *= 0.92;
      this.rawTrans[1] *= 0.92;
      this.rawTrans[2] *= 0.92;
    }

    // 2. Head Rotation & Facial Expressions from MediaPipe FaceLandmarker
    if (faceMatrix4 && faceMatrix4.length === 16) {
      this._lastFaceSec = timeSec;
      const m = faceMatrix4;
      const sx = mirrorCamera ? -1 : 1;
      // Extract column-major upper 3x3 conjugated by diag(sx, 1, 1) and orthonormalize to SO(3)
      const RheadWorld = this._orthonormalizeMat3([
        m[0],      m[4] * sx, m[8] * sx,
        m[1] * sx, m[5],      m[9],
        m[2] * sx, m[6],      m[10],
      ]);
      const RheadRel = mat3Mul(mat3T(Rspine3), RheadWorld);
      const aaHead = clampAxisAngle(mat3ToAxisAngle(RheadRel), 1.25);
      const hMag = Math.hypot(...aaHead);
      if (hMag > 1e-6) {
        const ax = aaHead[0] / hMag, ay = aaHead[1] / hMag, az = aaHead[2] / hMag;
        this._writeBoneLocalFromWorld('neck', axisAngleToMat3(ax, ay, az, hMag * 0.35), 0.55);
        this._writeBoneLocalFromWorld('head', axisAngleToMat3(ax, ay, az, hMag * 0.65), 0.95);
      } else {
        this._decayJoints(['neck', 'head'], 0.85);
      }
    } else if (timeSec - this._lastFaceSec > 0.5) {
      this._decayJoints(['neck', 'head', 'left_eye', 'right_eye'], 0.9);
    }

    if (arkitScores && this.solver.expressionPack) {
      this._lastFaceSec = timeSec;
      this.solver.expressionPack.mapArkitToOpenXR(arkitScores, this.rawExpr, mirrorCamera);

      // Drive GNM left_eye / right_eye joints cleanly (respecting mirrorCamera!)
      const g = (name) => {
        if (!mirrorCamera) return arkitScores[name] || 0;
        if (name.endsWith('Left')) return arkitScores[name.slice(0, -4) + 'Right'] || 0;
        if (name.endsWith('Right')) return arkitScores[name.slice(0, -5) + 'Left'] || 0;
        return arkitScores[name] || 0;
      };
      const yawL = (g('eyeLookOutLeft') - g('eyeLookInLeft')) * 0.38;
      const pitchL = (g('eyeLookDownLeft') - g('eyeLookUpLeft')) * 0.30;
      const yawR = (g('eyeLookInRight') - g('eyeLookOutRight')) * 0.38;
      const pitchR = (g('eyeLookDownRight') - g('eyeLookUpRight')) * 0.30;

      const leIdx = this.jm['left_eye'] * 3;
      const reIdx = this.jm['right_eye'] * 3;
      if (leIdx >= 0) { this.rawRot[leIdx + 1] = pitchL; this.rawRot[leIdx + 2] = yawL; }
      if (reIdx >= 0) { this.rawRot[reIdx + 1] = pitchR; this.rawRot[reIdx + 2] = yawR; }
    } else if (timeSec - this._lastFaceSec > 0.5) {
      for (let i = 0; i < this.rawExpr.length; i++) this.rawExpr[i] *= 0.88;
    }

    // Optional voice-driven jaw boost
    if (voiceLipSyncBoost && voiceLevel > 0.04 && this.solver.expressionPack) {
      const jawIdx = this.solver.expressionPack.nameToIndex['jaw_drop'];
      if (jawIdx !== undefined) {
        const audioJaw = Math.min(0.85, (voiceLevel - 0.04) * 2.1);
        this.rawExpr[jawIdx] = Math.max(this.rawExpr[jawIdx], audioJaw);
      }
    }

    // 3. Hand finger curls (with gentle decay on occlusion)
    if (handLandmarks && handLandmarks.length > 0) {
      this._lastHandSec = timeSec;
      this._applyHandCurls(handLandmarks, mirrorCamera);
    } else if (timeSec - this._lastHandSec > 0.4) {
      const fingers = ['index', 'middle', 'ring', 'pinky'];
      for (const side of ['left', 'right']) {
        for (const f of fingers) {
          this._decayJoints([`${side}_hand_${f}_1`, `${side}_hand_${f}_2`, `${side}_hand_${f}_3`], 0.88);
        }
      }
    }

    // 4. Adaptive 1-Euro smoothing
    this.rotFilter.filter(this.rawRot, timeSec, this.outRot);
    this.transFilter.filter(this.rawTrans, timeSec, this.outTrans);
    this.exprFilter.filter(this.rawExpr, timeSec, this.outExpr);

    return {
      rotations: this.outRot,
      translation: this.outTrans,
      expressions: this.outExpr,
    };
  }

  _applyHandCurls(hands, mirrorCamera) {
    const fingerSpecs = [
      ['index', 5, 6, 8],
      ['middle', 9, 10, 12],
      ['ring', 13, 14, 16],
      ['pinky', 17, 18, 20],
    ];
    for (const h of hands) {
      const pts = h.landmarks;
      if (!pts || pts.length < 21) continue;
      // MediaPipe handedness is from camera view; mirror swaps L/R naturally
      const isLeft = mirrorCamera ? h.handedness === 'Right' : h.handedness === 'Left';
      const side = isLeft ? 'left' : 'right';
      const wrist = pts[0];
      for (const [fName, mcpI, pipI, tipI] of fingerSpecs) {
        const v1 = norm3(pts[pipI].x - pts[mcpI].x, pts[pipI].y - pts[mcpI].y, pts[pipI].z - pts[mcpI].z);
        const v2 = norm3(pts[tipI].x - pts[pipI].x, pts[tipI].y - pts[pipI].y, pts[tipI].z - pts[pipI].z);
        const bend = Math.acos(Math.max(-1, Math.min(1, dot3(v1, v2)))); // 0 straight -> ~1.6 rad curled
        // Also check palm-to-finger angle
        const v0 = norm3(pts[mcpI].x - wrist.x, pts[mcpI].y - wrist.y, pts[mcpI].z - wrist.z);
        const baseBend = Math.acos(Math.max(-1, Math.min(1, dot3(v0, v1))));
        const j1 = this.jm[`${side}_hand_${fName}_1`];
        const j2 = this.jm[`${side}_hand_${fName}_2`];
        const j3 = this.jm[`${side}_hand_${fName}_3`];
        if (j1 !== undefined) this.rawRot[j1 * 3 + 1] = Math.min(1.4, baseBend * 0.9);
        if (j2 !== undefined) this.rawRot[j2 * 3 + 1] = Math.min(1.6, bend * 0.85);
        if (j3 !== undefined) this.rawRot[j3 * 3 + 1] = Math.min(1.3, bend * 0.65);
      }
    }
  }
}
