/**
 * Control definitions, regional anatomical proportions, granular bone-scale
 * groups, Hyper-Unreal archetypes, A-Pose / T-Pose / Mocap Check animation,
 * and state <-> GNM Body v4 parameter mapping.
 */

const NON_THUMB_FINGERS = ['index', 'middle', 'ring', 'pinky'];
const FINGER_BONES = [
  ...NON_THUMB_FINGERS.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_left_hand_${f}_${s}`)),
  ...NON_THUMB_FINGERS.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_right_hand_${f}_${s}`)),
];
const THUMB_BONES = [
  ...[1, 2, 3, 4].map((s) => `skel_left_hand_thumb_${s}`),
  ...[1, 2, 3, 4].map((s) => `skel_right_hand_thumb_${s}`),
];

/**
 * Joint-anchored regional anatomical proportion sliders (mocap-compatible).
 * Values in Standard mode: [-1.2, +1.2]; in Unreal mode: [-2.2, +2.2].
 */
export const REGION_GROUPS = [
  {
    section: 'Head & Torso Proportions',
    items: [
      { key: 'reg_head_scale', label: 'Head Scale', code: 'joint-safe' },
      { key: 'reg_neck_thick', label: 'Neck Thickness', code: 'radial' },
      { key: 'reg_shoulder_bulk', label: 'Shoulder / Deltoid Bulk', code: 'radial' },
      { key: 'reg_chest_w', label: 'Chest Width', code: 'x-scale' },
      { key: 'reg_chest_d', label: 'Chest / Bust Depth', code: 'z-front' },
      { key: 'reg_waist_w', label: 'Waist Width', code: 'x-scale' },
      { key: 'reg_waist_d', label: 'Waist / Belly Depth', code: 'z-scale' },
      { key: 'reg_hip_w', label: 'Hip / Pelvis Width', code: 'x-scale' },
      { key: 'reg_glute_d', label: 'Glute / Rear Depth', code: 'z-rear' },
    ],
  },
  {
    section: 'Limb Girth & Extremities',
    items: [
      { key: 'reg_uarm_girth', label: 'Upper Arm Girth', code: 'radial' },
      { key: 'reg_farm_girth', label: 'Forearm Girth', code: 'radial' },
      { key: 'reg_hand_scale', label: 'Hand Size', code: 'joint-safe' },
      { key: 'reg_thigh_girth', label: 'Thigh Girth', code: 'radial' },
      { key: 'reg_shin_girth', label: 'Calf / Shin Girth', code: 'radial' },
      { key: 'reg_foot_scale', label: 'Foot Size', code: 'joint-safe' },
    ],
  },
  {
    section: 'Tongue Proportions',
    items: [
      { key: 'reg_tongue_len', label: 'Tongue Length', code: 'z-out' },
      { key: 'reg_tongue_width', label: 'Tongue Width', code: 'x-scale' },
      { key: 'reg_tongue_thick', label: 'Tongue Thickness', code: 'y-scale' },
    ],
  },
];

/**
 * Granular anatomical bone-length groups (all 61 skel_* bones).
 * Scaling bones directly shifts GNM's 64 skeleton joints so mocap pivots track.
 */
export const BONE_GROUPS = [
  {
    section: 'Spine & Neck Lengths',
    items: [
      { key: 'bone_spine_low', label: 'Lower Spine', bones: ['skel_spine_1'] },
      { key: 'bone_spine_mid', label: 'Mid Spine', bones: ['skel_spine_2'] },
      { key: 'bone_spine_up', label: 'Upper Spine', bones: ['skel_spine_3'] },
      { key: 'bone_thorax', label: 'Upper Chest Height', bones: ['skel_neck'] },
      { key: 'bone_neck', label: 'Neck Length', bones: ['skel_head'] },
      { key: 'bone_sh_height', label: 'Shoulder Height', bones: ['skel_left_shoulder', 'skel_right_shoulder'] },
      { key: 'bone_sh_width', label: 'Shoulder Span', bones: ['skel_left_arm', 'skel_right_arm'] },
    ],
  },
  {
    section: 'Arm & Hand Lengths',
    items: [
      { key: 'bone_upper_arm', label: 'Upper Arm Length', bones: ['skel_left_elbow', 'skel_right_elbow'] },
      { key: 'bone_forearm', label: 'Forearm Length', bones: ['skel_left_hand', 'skel_right_hand'] },
      { key: 'bone_fingers', label: 'Finger Length', bones: FINGER_BONES },
      { key: 'bone_thumb', label: 'Thumb Length', bones: THUMB_BONES },
    ],
  },
  {
    section: 'Hip & Leg Lengths',
    items: [
      { key: 'bone_hip_width', label: 'Hip Joint Span', bones: ['skel_left_leg', 'skel_right_leg'] },
      { key: 'bone_thigh', label: 'Thigh Length', bones: ['skel_left_knee', 'skel_right_knee'] },
      { key: 'bone_shin', label: 'Shin Length', bones: ['skel_left_foot', 'skel_right_foot'] },
      { key: 'bone_foot', label: 'Foot Length', bones: ['skel_left_toe_base', 'skel_right_toe_base'] },
    ],
  },
];

export const SKEL_PCA_COUNT = 12;

export const BODY_MODE_HINTS = {
  0: 'Overall Mass',
  1: 'Torso & Hip Volume',
  2: 'Frame Taper',
  3: 'Upper / Lower Balance',
  4: 'Pelvis & Waist Depth',
  5: 'Chest & Ribcage',
};

export const SKEL_PCA_HINTS = {
  0: 'Overall Stature',
  1: 'Limb vs Torso Ratio',
  2: 'Shoulder / Hip Frame',
  3: 'Leg Proportion',
  4: 'Pelvic Breadth',
};

export const HAND_MODE_HINTS = {
  0: 'Hand Volume',
  1: 'Palm Breadth',
  2: 'Finger Taper',
};

export const EYE_MODE_HINTS = {
  0: 'Eyeball Size',
  1: 'Eye Depth',
  2: 'Cornea Curve',
};

/**
 * Curated realistic + hyper-unreal / bizarre mocap-ready starting archetypes.
 */
export const ARCHETYPE_PRESETS = [
  {
    id: 'neutral',
    name: 'Neutral',
    tag: 'Template',
    unrealRange: false,
    values: {},
  },
  {
    id: 'hyper_diva',
    name: 'Hyper Diva',
    tag: 'Stylized',
    unrealRange: true,
    values: {
      spca_0: 1.4,
      bone_thigh: 2.4,
      bone_shin: 2.6,
      bone_neck: 1.6,
      bone_sh_width: -0.6,
      bone_hip_width: 1.8,
      reg_waist_w: -1.15,
      reg_waist_d: -0.85,
      reg_chest_d: 1.05,
      reg_hip_w: 1.1,
      reg_glute_d: 1.25,
      reg_thigh_girth: 0.45,
      reg_shin_girth: -0.45,
      reg_uarm_girth: -0.45,
      reg_head_scale: -0.15,
      body_0: -0.8,
      body_1: 0.85,
    },
  },
  {
    id: 'stilt_giant',
    name: 'Stilt Giant',
    tag: 'Unreal Tall',
    unrealRange: true,
    values: {
      spca_0: 3.5,
      bone_thigh: 4.5,
      bone_shin: 5.0,
      bone_upper_arm: 4.2,
      bone_forearm: 4.5,
      bone_fingers: 4.0,
      bone_neck: 3.8,
      reg_head_scale: -0.7,
      reg_waist_w: -1.0,
      reg_uarm_girth: -0.9,
      reg_farm_girth: -0.85,
      reg_thigh_girth: -0.85,
      reg_shin_girth: -0.95,
      reg_hand_scale: 0.65,
      body_0: -1.9,
    },
  },
  {
    id: 'chibi_imp',
    name: 'Chibi Imp',
    tag: 'Bobblehead',
    unrealRange: true,
    values: {
      spca_0: -2.4,
      bone_spine_low: -2.8,
      bone_spine_mid: -2.5,
      bone_thigh: -3.5,
      bone_shin: -3.5,
      bone_upper_arm: -2.0,
      bone_forearm: -1.8,
      reg_head_scale: 1.25,
      reg_hand_scale: 0.75,
      reg_foot_scale: 0.75,
      reg_waist_d: 0.7,
      reg_waist_w: 0.55,
      body_0: 0.4,
    },
  },
  {
    id: 'hulk_titan',
    name: 'Hulk Titan',
    tag: 'Hyper Bulk',
    unrealRange: true,
    values: {
      spca_0: 2.2,
      bone_sh_width: 4.8,
      bone_upper_arm: 1.6,
      bone_forearm: 1.8,
      bone_hip_width: 1.2,
      reg_head_scale: -0.55,
      reg_neck_thick: 1.35,
      reg_shoulder_bulk: 1.55,
      reg_chest_w: 1.35,
      reg_chest_d: 1.15,
      reg_uarm_girth: 1.45,
      reg_farm_girth: 1.6,
      reg_hand_scale: 0.9,
      reg_thigh_girth: 1.25,
      reg_shin_girth: 1.1,
      reg_waist_w: -0.25,
      body_0: 1.9,
      body_1: -1.3,
    },
  },
  {
    id: 'lanky_alien',
    name: 'Lanky Alien',
    tag: 'Surreal',
    unrealRange: true,
    values: {
      spca_0: 1.8,
      bone_spine_mid: 3.5,
      bone_spine_up: 3.2,
      bone_neck: 5.2,
      bone_upper_arm: 3.6,
      bone_forearm: 4.2,
      bone_fingers: 5.5,
      bone_sh_width: -2.2,
      reg_head_scale: 0.45,
      reg_neck_thick: -1.1,
      reg_chest_w: -0.95,
      reg_waist_w: -1.15,
      reg_uarm_girth: -1.0,
      reg_farm_girth: -0.9,
      reg_thigh_girth: -0.8,
      reg_hand_scale: 0.7,
      body_0: -2.2,
      face_0: -2.2,
      face_1: 2.0,
    },
  },
];

export const POSE_MODES = {
  apose: {
    label: 'A-Pose',
    rotationsDeg: [],
  },
  tpose: {
    label: 'T-Pose',
    rotationsDeg: [
      ['left_shoulder', 0, -0.15 * 46],
      ['left_arm', 0, -0.85 * 46],
      ['right_shoulder', 0, -0.15 * 46],
      ['right_arm', 0, -0.85 * 46],
    ],
  },
};

export function createEmptyState() {
  return {
    pose: 'apose', // 'apose' | 'tpose' | 'mocap'
    symmetry: true, // Default ON for clean symmetrical rough-outs & Blender X-Mirror
    unrealRange: true, // Unlocked hyper-unreal range by default per user goal
    sliders: {},
  };
}

export function cloneState(state) {
  return {
    pose: state.pose,
    symmetry: state.symmetry,
    unrealRange: state.unrealRange,
    sliders: { ...state.sliders },
  };
}

export function getSliderBounds(type, unrealRange) {
  if (type === 'region') {
    return unrealRange ? { min: -2.2, max: 2.2 } : { min: -1.2, max: 1.2 };
  }
  if (type === 'bone') {
    return unrealRange ? { min: -7.5, max: 7.5 } : { min: -3.0, max: 3.0 };
  }
  // PCA (body / face / hand / eyes / spca)
  return unrealRange ? { min: -6.0, max: 6.0 } : { min: -3.0, max: 3.0 };
}

/**
 * Convert UI state into:
 *  - packedIdentity: Float32Array(solver.numIdentity)
 *  - regions: plain map of active reg_* values (or null if none)
 *  - rotationsBone: Float32Array(64 * 3) (radians, bone-aligned)
 */
export function buildSolverInputs(state, solver, mocapTimeSec = 0) {
  const packed = new Float32Array(solver.numIdentity);
  const sliders = state.sliders || {};

  // 1. Correlated skeletal PCA modes (spca_0 .. spca_11) -> 61 skel_* modes
  const zPca = new Float32Array(61);
  let hasPca = false;
  for (let i = 0; i < SKEL_PCA_COUNT; i++) {
    const v = sliders[`spca_${i}`] || 0;
    if (v !== 0) {
      zPca[i] = v;
      hasPca = true;
    }
  }
  if (hasPca) {
    solver.addSkeletalPca(zPca, packed);
  }

  // 2. Direct anatomical bone-scale offsets (additive onto the same 61 skel_* modes)
  // Support legacy bone_spine key from older saved presets seamlessly
  const legacySpine = sliders['bone_spine'] || 0;
  if (legacySpine !== 0) {
    for (const b of ['skel_spine_1', 'skel_spine_2', 'skel_spine_3']) {
      const idx = solver.identityNameToPackedIdx[b];
      if (idx !== undefined) packed[idx] += legacySpine * solver.skeletalStds[idx];
    }
  }

  for (const group of BONE_GROUPS) {
    for (const item of group.items) {
      const v = sliders[item.key] || 0;
      if (v === 0) continue;
      for (const boneName of item.bones) {
        const idx = solver.identityNameToPackedIdx[boneName];
        if (idx !== undefined) {
          packed[idx] += v * solver.skeletalStds[idx];
        }
      }
    }
  }

  // Clamp individual per-bone axial scale deltas safely above -0.82 so bones never invert
  for (let i = 0; i < solver.counts.skel; i++) {
    if (packed[i] < -0.82) packed[i] = -0.82;
  }

  // 3. Residual Body modes (body_0 .. body_23)
  const bodyOffset = solver.counts.skel;
  for (let i = 0; i < solver.counts.body; i++) {
    const v = sliders[`body_${i}`] || 0;
    if (v !== 0) packed[bodyOffset + i] = v;
  }

  // 4. Head / Face residual modes (face_0 .. face_23)
  const faceOffset = bodyOffset + solver.counts.body;
  for (let i = 0; i < solver.counts.face; i++) {
    const v = sliders[`face_${i}`] || 0;
    if (v !== 0) packed[faceOffset + i] = v;
  }

  // 5. Hand modes (hand_0 .. hand_7)
  const handOffset = faceOffset + solver.counts.face;
  for (let i = 0; i < solver.counts.hand; i++) {
    const v = sliders[`hand_${i}`] || 0;
    if (v !== 0) packed[handOffset + i] = v;
  }

  // 6. Eyeball modes (eyes_0 .. eyes_2)
  const eyesOffset = handOffset + solver.counts.hand;
  for (let i = 0; i < solver.counts.eyes; i++) {
    const v = sliders[`eyes_${i}`] || 0;
    if (v !== 0) packed[eyesOffset + i] = v;
  }

  // 7. Regional anatomical proportion morphs
  let regions = null;
  for (const g of REGION_GROUPS) {
    for (const item of g.items) {
      const v = sliders[item.key];
      if (v) {
        if (!regions) regions = {};
        regions[item.key] = v;
      }
    }
  }

  // 8. Pose rotations (A-Pose, T-Pose, or Live Mocap Check animation)
  let rotationsBone = null;
  if (state.pose === 'mocap') {
    rotationsBone = buildMocapFrameRotations(mocapTimeSec, solver);
  } else {
    const poseSpec = POSE_MODES[state.pose] || POSE_MODES.apose;
    if (poseSpec.rotationsDeg.length > 0) {
      rotationsBone = new Float32Array(solver.numControlJoints * 3);
      const deg2rad = Math.PI / 180;
      for (const [jName, axis, deg] of poseSpec.rotationsDeg) {
        const jIdx = solver.jointMap[jName];
        if (jIdx !== undefined) {
          rotationsBone[jIdx * 3 + axis] = deg * deg2rad;
        }
      }
    }
  }

  return { packedIdentity: packed, regions, rotationsBone };
}

/**
 * Procedural full-body GNM mocap articulation test cycle (arms, elbows,
 * forearm swing-twist, torso twist/bend, head yaw/pitch, hip/knee stride,
 * finger curl) to verify bizarre sculpts deform cleanly under GNM mocap.
 */
export function buildMocapFrameRotations(t, solver) {
  const rot = new Float32Array(solver.numControlJoints * 3);
  const jm = solver.jointMap;
  const deg2rad = Math.PI / 180;
  const add = (name, axis, deg) => {
    const idx = jm[name];
    if (idx !== undefined) rot[idx * 3 + axis] += deg * deg2rad;
  };

  const w1 = Math.sin(t * 2.1);
  const w2 = Math.cos(t * 2.1);
  const slow = Math.sin(t * 1.05);

  // Spine & Head look-around
  add('spine_1', 2, w1 * 7);
  add('spine_2', 2, w1 * 8);
  add('spine_3', 2, w1 * 6);
  add('spine_2', 1, slow * 5);
  add('neck', 2, -w1 * 12);
  add('head', 2, -w1 * 16);
  add('head', 1, Math.sin(t * 1.6) * 8);

  // Arms: alternating swing + raise + elbow flex + forearm swing-twist
  const lLift = 12 + slow * 32;
  const rLift = 12 - slow * 32;
  add('left_shoulder', 0, -0.15 * lLift);
  add('left_arm', 0, -0.85 * lLift);
  add('left_arm', 1, w1 * 28);
  add('left_elbow', 1, 24 + (0.5 + 0.5 * w1) * 58);
  add('left_hand', 2, w2 * 42);

  add('right_shoulder', 0, -0.15 * rLift);
  add('right_arm', 0, -0.85 * rLift);
  add('right_arm', 1, -w1 * 28);
  add('right_elbow', 1, 24 + (0.5 - 0.5 * w1) * 58);
  add('right_hand', 2, -w2 * 42);

  // Finger curl test
  const curlL = 12 + (0.5 + 0.5 * w1) * 38;
  const curlR = 12 + (0.5 - 0.5 * w1) * 38;
  for (const f of NON_THUMB_FINGERS) {
    for (const s of [1, 2, 3]) {
      add(`left_hand_${f}_${s}`, 1, curlL);
      add(`right_hand_${f}_${s}`, 1, curlR);
    }
  }

  // Stride / knee bend test
  add('left_leg', 1, -(-w1 * 20));
  add('left_knee', 1, Math.max(0, -w2) * 34 + 6);
  add('right_leg', 1, -(w1 * 20));
  add('right_knee', 1, Math.max(0, w2) * 34 + 6);

  return rot;
}

function gaussianRand() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function roundStep(v, step = 0.05) {
  return Math.round(v / step) * step;
}

/**
 * Sample plausible or hyper-unreal bizarre character variations.
 */
export function randomizeState(currentState, scope = 'all', strength = 1.0, solver) {
  const next = cloneState(currentState);
  const s = next.sliders;
  const isBizarre = scope === 'bizarre';
  if (isBizarre) next.unrealRange = true;

  const mult = isBizarre ? strength * 2.1 : strength;
  const boneLim = next.unrealRange ? 6.5 : 2.6;
  const pcaLim = next.unrealRange ? 5.2 : 2.6;
  const regLim = next.unrealRange ? 1.85 : 1.0;

  const sampleGauss = (scale, limit) =>
    roundStep(clamp(gaussianRand() * scale * mult, -limit, limit));

  if (scope === 'all' || scope === 'proportions' || isBizarre) {
    for (const g of BONE_GROUPS) {
      for (const item of g.items) {
        if (isBizarre) {
          s[item.key] = sampleGauss(1.45, boneLim);
        } else {
          delete s[item.key];
        }
      }
    }
    for (let i = 0; i < SKEL_PCA_COUNT; i++) {
      const decay = i === 0 ? 0.95 : i < 4 ? 0.8 : 0.55;
      s[`spca_${i}`] = sampleGauss(decay, pcaLim);
    }
    for (const g of REGION_GROUPS) {
      for (const item of g.items) {
        if (item.key.startsWith('reg_tongue_')) {
          if (isBizarre) {
            s[item.key] = sampleGauss(0.32, 0.9);
          } else {
            delete s[item.key];
          }
          continue;
        }
        if (isBizarre) {
          s[item.key] = sampleGauss(0.55, regLim);
        } else if (scope === 'proportions') {
          s[item.key] = sampleGauss(0.28, 0.85);
        } else {
          delete s[item.key];
        }
      }
    }
  }

  if (scope === 'all' || scope === 'body' || isBizarre) {
    const n = solver ? solver.counts.body : 24;
    for (let i = 0; i < n; i++) {
      const decay = i < 4 ? 0.9 : i < 12 ? 0.7 : 0.45;
      s[`body_${i}`] = sampleGauss(decay, pcaLim);
    }
  }

  if (scope === 'all' || scope === 'face' || isBizarre) {
    const n = solver ? solver.counts.face : 24;
    for (let i = 0; i < n; i++) {
      const decay = i < 6 ? 0.95 : i < 14 ? 0.75 : 0.5;
      s[`face_${i}`] = sampleGauss(decay, pcaLim);
    }
    for (let i = 0; i < 3; i++) {
      s[`eyes_${i}`] = sampleGauss(0.55, 2.5);
    }
  }

  if (scope === 'all' || scope === 'hand' || isBizarre) {
    const n = solver ? solver.counts.hand : 8;
    for (let i = 0; i < n; i++) {
      s[`hand_${i}`] = sampleGauss(0.8, pcaLim);
    }
  }

  return next;
}
