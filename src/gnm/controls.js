/**
 * Control definitions, anatomical bone-scale groups, starting archetypes,
 * A-Pose / T-Pose rig presets, and state <-> GNM Body v4 parameter mapping.
 */

const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const ALL_HAND_BONES = [
  'skel_left_hand',
  'skel_right_hand',
  ...FINGER_NAMES.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_left_hand_${f}_${s}`)),
  ...FINGER_NAMES.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_right_hand_${f}_${s}`)),
];
const ALL_FINGER_BONES = [
  ...FINGER_NAMES.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_left_hand_${f}_${s}`)),
  ...FINGER_NAMES.flatMap((f) => [1, 2, 3, 4].map((s) => `skel_right_hand_${f}_${s}`)),
];

/**
 * Named anatomical bone groups (each scales parent -> child symmetrically L+R).
 * Slider values are in standard deviations (sigma) multiplied by each bone's
 * marginal 1-sigma std from skeletal_pca_mapping.
 */
export const BONE_GROUPS = [
  {
    section: 'Torso & Neck',
    items: [
      { key: 'bone_spine', label: 'Spine Length', bones: ['skel_spine_1', 'skel_spine_2', 'skel_spine_3'], min: -3, max: 3 },
      { key: 'bone_thorax', label: 'Upper Chest Height', bones: ['skel_neck'], min: -3, max: 3 },
      { key: 'bone_neck', label: 'Neck Length', bones: ['skel_head'], min: -3, max: 3 },
      { key: 'bone_sh_height', label: 'Shoulder Height', bones: ['skel_left_shoulder', 'skel_right_shoulder'], min: -3, max: 3 },
      { key: 'bone_sh_width', label: 'Shoulder Width', bones: ['skel_left_arm', 'skel_right_arm'], min: -3, max: 3 },
    ],
  },
  {
    section: 'Arms & Hands',
    items: [
      { key: 'bone_upper_arm', label: 'Upper Arm Length', bones: ['skel_left_elbow', 'skel_right_elbow'], min: -3, max: 3 },
      { key: 'bone_forearm', label: 'Forearm Length', bones: ['skel_left_hand', 'skel_right_hand'], min: -3, max: 3 },
      { key: 'bone_fingers', label: 'Hand & Finger Length', bones: ALL_FINGER_BONES, min: -3, max: 3 },
    ],
  },
  {
    section: 'Hips & Legs',
    items: [
      { key: 'bone_hip_width', label: 'Hip Width', bones: ['skel_left_leg', 'skel_right_leg'], min: -3, max: 3 },
      { key: 'bone_thigh', label: 'Thigh Length', bones: ['skel_left_knee', 'skel_right_knee'], min: -3, max: 3 },
      { key: 'bone_shin', label: 'Shin Length', bones: ['skel_left_foot', 'skel_right_foot'], min: -3, max: 3 },
      { key: 'bone_foot', label: 'Foot Length', bones: ['skel_left_toe_base', 'skel_right_toe_base'], min: -3, max: 3 },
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
 * Curated starting sculpt archetypes using verified GNM Body v4 parameter directions.
 */
export const ARCHETYPE_PRESETS = [
  {
    id: 'neutral',
    name: 'Neutral',
    tag: '171 cm',
    values: {},
  },
  {
    id: 'athletic',
    name: 'Broad Athletic',
    tag: '182 cm',
    values: {
      spca_0: 1.15,
      bone_sh_width: 1.4,
      bone_hip_width: -0.45,
      bone_upper_arm: 0.5,
      body_0: 0.25,
      body_1: -0.85,
      body_2: 0.6,
      body_5: 0.7,
    },
  },
  {
    id: 'tall_lean',
    name: 'Tall Lean',
    tag: '192 cm',
    values: {
      spca_0: 1.85,
      bone_thigh: 0.65,
      bone_shin: 0.65,
      bone_neck: 0.5,
      body_0: -1.45,
      body_1: -0.4,
      face_0: -0.6,
    },
  },
  {
    id: 'petite',
    name: 'Petite',
    tag: '156 cm',
    values: {
      spca_0: -1.55,
      bone_sh_width: -0.9,
      bone_hip_width: 0.35,
      body_0: -0.85,
      body_1: 0.7,
      face_0: 0.5,
    },
  },
  {
    id: 'stocky',
    name: 'Heavy Stocky',
    tag: '167 cm',
    values: {
      spca_0: -0.25,
      bone_sh_width: 1.1,
      bone_hip_width: 1.0,
      bone_thigh: -0.5,
      bone_shin: -0.4,
      body_0: 2.15,
      body_1: 0.55,
      face_0: 0.9,
    },
  },
  {
    id: 'heroic',
    name: 'Heroic 8-Head',
    tag: '196 cm',
    values: {
      spca_0: 2.0,
      bone_sh_width: 2.0,
      bone_thigh: 1.1,
      bone_shin: 1.1,
      bone_upper_arm: 0.8,
      bone_forearm: 0.6,
      bone_hip_width: -0.6,
      body_0: 0.15,
      body_1: -1.1,
      body_4: -0.6,
    },
  },
];

/**
 * Bone-aligned joint rotations (degrees) for clean sculpt poses.
 * Exact A-Pose (bind pose, 0°) and T-Pose matching GNM Body v4 specification.
 */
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
    pose: 'apose',
    symmetry: false,
    sliders: {}, // sparse map: key -> number (0 omitted)
  };
}

export function cloneState(state) {
  return {
    pose: state.pose,
    symmetry: state.symmetry,
    sliders: { ...state.sliders },
  };
}

/**
 * Convert UI slider state into:
 *  - packedIdentity: Float32Array(solver.numIdentity)
 *  - rotationsBone: Float32Array(64 * 3) (radians, bone-aligned)
 */
export function buildSolverInputs(state, solver) {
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

  // 7. Pose rotations (A-Pose or T-Pose)
  let rotationsBone = null;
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

  return { packedIdentity: packed, rotationsBone };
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
 * Sample anatomically plausible random variations for a given scope.
 */
export function randomizeState(currentState, scope = 'all', strength = 1.0, solver) {
  const next = cloneState(currentState);
  const s = next.sliders;

  const sampleGauss = (scale, limit = 2.6) =>
    roundStep(clamp(gaussianRand() * scale * strength, -limit, limit));

  if (scope === 'all' || scope === 'proportions') {
    // Clear direct bone offsets when sampling correlated skeletal PCA so proportions stay coherent
    for (const g of BONE_GROUPS) {
      for (const item of g.items) delete s[item.key];
    }
    for (let i = 0; i < SKEL_PCA_COUNT; i++) {
      // Gently decay higher PCA modes for natural silhouettes
      const decay = i === 0 ? 0.95 : i < 4 ? 0.85 : 0.65;
      s[`spca_${i}`] = sampleGauss(decay, 2.5);
    }
  }

  if (scope === 'all' || scope === 'body') {
    const n = solver ? solver.counts.body : 24;
    for (let i = 0; i < n; i++) {
      const decay = i < 4 ? 0.9 : i < 12 ? 0.75 : 0.55;
      s[`body_${i}`] = sampleGauss(decay, 2.5);
    }
  }

  if (scope === 'all' || scope === 'face') {
    const n = solver ? solver.counts.face : 24;
    for (let i = 0; i < n; i++) {
      const decay = i < 6 ? 0.95 : i < 14 ? 0.8 : 0.6;
      s[`face_${i}`] = sampleGauss(decay, 2.6);
    }
    for (let i = 0; i < 3; i++) {
      s[`eyes_${i}`] = sampleGauss(0.6, 2.0);
    }
  }

  if (scope === 'all' || scope === 'hand') {
    const n = solver ? solver.counts.hand : 8;
    for (let i = 0; i < n; i++) {
      s[`hand_${i}`] = sampleGauss(0.85, 2.4);
    }
  }

  return next;
}
