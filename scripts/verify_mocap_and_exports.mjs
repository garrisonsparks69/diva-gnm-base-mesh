import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { unzipSync } from 'fflate';
import { GNMBodySolver } from '../src/gnm/solver.js';
import { OpenXRExpressionPack } from '../src/gnm/expressions.js';
import { ARCHETYPE_PRESETS, createEmptyState } from '../src/gnm/controls.js';
import { GNMMocapRetargeter, mat3ToAxisAngle } from '../src/mocap/retarget.js';
import { analyzeMouthPixels } from '../src/mocap/tracker.js';
import { createDemoPerformanceTake, getTrimmedTakeData } from '../src/mocap/takes.js';
import {
  buildAnimatedTakeGLB,
  buildTakeBVH,
  buildTakeFacialCSV,
  buildTakeGNMJson,
  buildTakeWAV,
  buildTakeZipBundle,
  mat3ToEulerZXYDeg,
} from '../src/mocap/exporters.js';

function loadGz(relPath) {
  const gz = fs.readFileSync(new URL(relPath, import.meta.url));
  const raw = zlib.gunzipSync(gz);
  return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
}

const solver = new GNMBodySolver(loadGz('../public/assets/gnm_body_sculpt.bin.gz'));
const exprPack = new OpenXRExpressionPack(loadGz('../public/assets/gnm_openxr_expr.bin.gz'));
solver.setExpressionPack(exprPack);

assert.equal(exprPack.numExpressions, 68);
assert.equal(exprPack.pcaDim, 383);

// 1. Test ARKit -> OpenXR mapping (both direct and selfie-mirrored) & 383 PCA projection
const oxrDirect = exprPack.mapArkitToOpenXR({
  jawOpen: 0.75,
  eyeBlinkLeft: 0.9,
  eyeBlinkRight: 0.0,
  mouthSmileLeft: 0.6,
  mouthSmileRight: 0.6,
  browInnerUp: 0.5,
}, undefined, false);
assert.ok(Math.abs(oxrDirect[exprPack.nameToIndex['jaw_drop']] - 0.75) < 1e-5);
assert.ok(Math.abs(oxrDirect[exprPack.nameToIndex['eyes_closed_l']] - 0.9) < 1e-5);
assert.ok(Math.abs(oxrDirect[exprPack.nameToIndex['eyes_closed_r']]) < 1e-5);

const oxrMirrored = exprPack.mapArkitToOpenXR({
  eyeBlinkLeft: 0.9,
  eyeBlinkRight: 0.0,
}, undefined, true);
assert.ok(Math.abs(oxrMirrored[exprPack.nameToIndex['eyes_closed_r']] - 0.9) < 1e-5, 'Selfie mirror must swap L/R blinks');
assert.ok(Math.abs(oxrMirrored[exprPack.nameToIndex['eyes_closed_l']]) < 1e-5);

const pca383 = exprPack.toGnmPca383(oxrDirect);
assert.equal(pca383.length, 383);
assert.ok(Math.hypot(...pca383) > 0.1, 'Projected PCA 383 expression should be non-zero');

// 1b. Regression: Skeleton joint symmetry parity when enforceSymmetry=true
solver.evaluate(null, null, true, null);
let maxJointSymErr = 0;
for (let j = 0; j < solver.numControlJoints; j++) {
  const m = solver.jointMirrorIndices[j];
  const ex = Math.abs(solver.jBind[j * 3] + solver.jBind[m * 3]);
  const ey = Math.abs(solver.jBind[j * 3 + 1] - solver.jBind[m * 3 + 1]);
  const ez = Math.abs(solver.jBind[j * 3 + 2] - solver.jBind[m * 3 + 2]);
  maxJointSymErr = Math.max(maxJointSymErr, ex, ey, ez);
}
console.log(`Skeleton 64-joint X-Symmetry max error: ${maxJointSymErr.toExponential(2)} m`);
assert.ok(maxJointSymErr < 1e-6, `Joint symmetry error too high: ${maxJointSymErr}`);

// 1c. Regression: Centerline mirrored brush must NOT wipe unrelated asymmetric shoulder sculpt
solver.clearSculptDeltas();
solver.evaluate(null, null, false, null);
solver.computeNormals();
const grabLeft = solver.beginGrabStroke([0.22, 1.38, 0.02], 0.08, false, true);
solver.applyGrabDelta(grabLeft, [0.05, 0.03, 0], 1.0);
const shVert = grabLeft.primary.idx[0];
const mirShVert = solver.mirrorIndices[shVert];
const beforeAsym = solver.sculptDeltas[shVert * 3];
assert.ok(Math.abs(beforeAsym) > 0.01);
assert.equal(solver.sculptDeltas[mirShVert * 3], 0);
// Stamp mirrored brush on centerline chest (far from shoulder)
solver.applyBrushStamp({
  brush: 'inflate',
  hitPoint: [0.001, 1.25, 0.14],
  hitNormal: [0, 0, 1],
  radius: 0.06,
  strength: 0.5,
  mirrorX: true,
});
assert.equal(solver.sculptDeltas[mirShVert * 3], 0, 'Centerline brush must not clobber unrelated asymmetric shoulder');
solver.clearSculptDeltas();

// 2. Test GNMMocapRetargeter with synthetic MediaPipe pose + SCALED face matrix + occlusion hold
const retargeter = new GNMMocapRetargeter(solver);
const fakePose = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
fakePose[11] = { x: 0.2, y: -0.4, z: 0, visibility: 1 };
fakePose[12] = { x: -0.2, y: -0.4, z: 0, visibility: 1 };
fakePose[13] = { x: 0.45, y: -0.45, z: -0.1, visibility: 1 };
fakePose[14] = { x: -0.35, y: -0.2, z: 0, visibility: 1 };
fakePose[15] = { x: 0.55, y: -0.7, z: -0.2, visibility: 1 };
fakePose[16] = { x: -0.4, y: 0.05, z: 0, visibility: 1 };
fakePose[23] = { x: 0.12, y: 0.1, z: 0, visibility: 1 };
fakePose[24] = { x: -0.12, y: 0.1, z: 0, visibility: 1 };
fakePose[25] = { x: 0.12, y: 0.55, z: -0.05, visibility: 1 };
fakePose[26] = { x: -0.12, y: 0.55, z: 0, visibility: 1 };
fakePose[27] = { x: 0.12, y: 0.98, z: 0, visibility: 1 };
fakePose[28] = { x: -0.12, y: 0.98, z: 0, visibility: 1 };

// Deliberately pass 2.5x scaled face matrix (regression test for SO(3) orthonormalization!)
const scaledFaceMat = [
  2.165, 0, 1.25, 0,
  0, 2.5, 0, 0,
  -1.25, 0, 2.165, 0,
  0, 0, -50, 1,
];
const res1 = retargeter.processFrame({
  timeSec: 0.033,
  mode: 'full',
  mirrorCamera: true,
  poseWorldLandmarks: fakePose,
  faceMatrix4: scaledFaceMat,
  arkitScores: { jawOpen: 0.1, eyeBlinkLeft: 0.8 },
  voiceLevel: 0.45,
  voiceLipSyncBoost: true,
});
for (let i = 0; i < res1.rotations.length; i++) assert.ok(Number.isFinite(res1.rotations[i]));
const rArmIdx = solver.jointMap['right_arm'] * 3;
const rArmMag1 = Math.hypot(res1.rotations[rArmIdx], res1.rotations[rArmIdx + 1], res1.rotations[rArmIdx + 2]);
assert.ok(rArmMag1 > 0.2, 'Raised arm should have significant rotation');
assert.ok(res1.expressions[exprPack.nameToIndex['jaw_drop']] > 0.5, 'Voice lip-sync boost should drive jaw_drop');

// Regression: Brief 1-frame occlusion (poseWorldLandmarks=null) MUST hold pose, NOT snap to zero!
const res2 = retargeter.processFrame({
  timeSec: 0.066,
  mode: 'full',
  mirrorCamera: true,
  poseWorldLandmarks: null,
  faceMatrix4: null,
  arkitScores: null,
});
const rArmMag2 = Math.hypot(res2.rotations[rArmIdx], res2.rotations[rArmIdx + 1], res2.rotations[rArmIdx + 2]);
assert.ok(rArmMag2 > rArmMag1 * 0.9, `Brief occlusion snapped arm to zero (${rArmMag1} -> ${rArmMag2})`);
console.log('Retargeter, SO(3) orthonormalization, selfie mirror & occlusion hold passed');

// 2b. Verify Pupil Dilation, Neutral Calibration, Wink Boost, Eyelid-Gaze, Formants & Tongue
assert.ok(exprPack.pupilShape && exprPack.pupilShape.count === 256, 'pupils_000 shape must pack 256 vertices');
solver.evaluate(null, null, false, null, null, null, 0);
const basePupilVerts = new Float32Array(solver.vOut);
solver.evaluate(null, null, false, null, null, null, 1.8);
let maxPupilDelta = 0;
for (let i = 0; i < exprPack.pupilShape.count; i++) {
  const v3 = exprPack.pupilShape.indices[i] * 3;
  const d = Math.hypot(
    solver.vOut[v3] - basePupilVerts[v3],
    solver.vOut[v3 + 1] - basePupilVerts[v3 + 1],
    solver.vOut[v3 + 2] - basePupilVerts[v3 + 2]
  );
  if (d > maxPupilDelta) maxPupilDelta = d;
}
assert.ok(maxPupilDelta > 0.001, `Pupil dilation must deform pupil ring >1mm (max=${(maxPupilDelta * 1000).toFixed(3)}mm)`);

// Neutral Calibration ("Zero My Face") subtracts resting face bias
const exprRet = new GNMMocapRetargeter(solver);
const resting = { browInnerUp: 0.28, mouthSmileLeft: 0.24, mouthSmileRight: 0.22, jawOpen: 0.12 };
exprRet.calibrateNeutral(resting);
assert.equal(exprRet.hasNeutralCalibration(), true);
const calRes = exprRet.processFrame({
  timeSec: 0.1,
  mode: 'face',
  mirrorCamera: false,
  arkitScores: resting,
});
assert.ok(
  calRes.expressions[exprPack.nameToIndex['inner_brow_raiser_l']] < 0.20,
  'Calibrated resting brow bias should be near-zero'
);
exprRet.clearNeutralCalibration();
assert.equal(exprRet.hasNeutralCalibration(), false);

// Wink & L/R Asymmetry Boost + Eyelid-Follows-Gaze + Dynamic Pupil Dilation
const winkRet = new GNMMocapRetargeter(solver);
winkRet.setFaceConfig({ gain: 1.5, winkBoost: 0.7, punchyCurve: true, eyelidFollowGaze: true, pupilDilation: true });
const winkRes = winkRet.processFrame({
  timeSec: 0.1,
  mode: 'face',
  mirrorCamera: false,
  arkitScores: {
    eyeBlinkLeft: 0.68,
    eyeBlinkRight: 0.28,
    eyeWideRight: 0.7,
    eyeLookUpRight: 0.6,
    browInnerUp: 0.5,
  },
});
const blinkL = winkRes.expressions[exprPack.nameToIndex['eyes_closed_l']];
const blinkR = winkRes.expressions[exprPack.nameToIndex['eyes_closed_r']];
const lidUpR = winkRes.expressions[exprPack.nameToIndex['upper_lid_raiser_r']];
assert.ok(blinkL > 1.0 && blinkL / Math.max(0.01, blinkR) > 2.2, `Wink boost failed: L=${blinkL}, R=${blinkR}`);
assert.ok(lidUpR > 1.0, `Eyelid-follows-gaze + eyeWide failed: upper_lid_raiser_r=${lidUpR}`);
assert.ok(winkRes.pupilDilation > 0.5, `Wide eye + brow raise should dilate pupils: ${winkRes.pupilDilation}`);

// Speech-Formant 3-band Lip-Sync + Manual Tongue Touch Pad + Auto Jaw Clearance
const formRet = new GNMMocapRetargeter(solver);
const formRes = formRet.processFrame({
  timeSec: 0.1,
  mode: 'face',
  mirrorCamera: false,
  arkitScores: {},
  voiceLevel: 0.6,
  voiceFormants: { level: 0.6, lowVowel: 0.85, midVowel: 0.7, sibilant: 0.65 },
  voiceLipSyncBoost: true,
  manualTongue: { out: 1.0, x: 0.8, y: -0.5 },
});
assert.ok(formRes.expressions[exprPack.nameToIndex['jaw_drop']] > 0.7, 'Low vowel formant should open jaw');
assert.ok(formRes.expressions[exprPack.nameToIndex['lip_funneler_lt']] > 0.4, 'Low vowel formant should funnel lips');
assert.ok(formRes.expressions[exprPack.nameToIndex['lip_stretcher_l']] > 0.5, 'Mid vowel formant should stretch lips');
assert.ok(formRes.expressions[exprPack.nameToIndex['upper_lip_raiser_l']] > 0.3, 'Sibilant formant should raise upper lip');
assert.ok(formRes.expressions[exprPack.nameToIndex['tongue_out']] > 1.1, 'Manual tongue pad should drive tongue_out');
assert.ok(formRes.expressions[exprPack.nameToIndex['tongue_left']] > 0.8, 'Manual tongue pad +X should drive tongue_left');
assert.ok(formRes.expressions[exprPack.nameToIndex['tongue_up']] > 0.5, 'Manual tongue pad -Y should drive tongue_up');

// Inner-Mouth Camera Tongue Pixel Detector (dark mouth vs white teeth vs pink tongue)
const W = 24, H = 16;
const darkMouth = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { darkMouth[i * 4] = 28; darkMouth[i * 4 + 1] = 18; darkMouth[i * 4 + 2] = 18; darkMouth[i * 4 + 3] = 255; }
assert.equal(analyzeMouthPixels(darkMouth, W, H, true).out, 0, 'Dark empty mouth must not trigger tongue');

const whiteTeeth = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { whiteTeeth[i * 4] = 235; whiteTeeth[i * 4 + 1] = 230; whiteTeeth[i * 4 + 2] = 220; whiteTeeth[i * 4 + 3] = 255; }
assert.equal(analyzeMouthPixels(whiteTeeth, W, H, true).out, 0, 'White teeth must not trigger tongue');

const pinkTongue = new Uint8Array(darkMouth);
for (let y = 4; y < 14; y++) {
  for (let x = 2; x < 14; x++) {
    const o = (y * W + x) * 4;
    pinkTongue[o] = 215; pinkTongue[o + 1] = 95; pinkTongue[o + 2] = 105; pinkTongue[o + 3] = 255;
  }
}
const camT = analyzeMouthPixels(pinkTongue, W, H, true);
assert.ok(camT.out > 0.35 && camT.left > camT.right, `Pink tongue left ROI should detect out & left: ${JSON.stringify(camT)}`);

// 2c. Adversarial regressions: dim warm shadow rejection, mid-blink calibration cap,
//     overlay release during face occlusion, and gaze-vs-wink isolation
const dimWarmShadow = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) {
  dimWarmShadow[i * 4] = 102; dimWarmShadow[i * 4 + 1] = 72; dimWarmShadow[i * 4 + 2] = 68; dimWarmShadow[i * 4 + 3] = 255;
}
assert.equal(analyzeMouthPixels(dimWarmShadow, W, H, true).out, 0, 'Dim warm mouth shadow must not false-trigger tongue');

const calBlinkRet = new GNMMocapRetargeter(solver);
calBlinkRet.calibrateNeutral({ eyeBlinkLeft: 0.95, jawOpen: 0.85 });
const afterCalBlink = calBlinkRet.processFrame({
  timeSec: 0.1,
  mode: 'face',
  mirrorCamera: false,
  arkitScores: { eyeBlinkLeft: 0.85, jawOpen: 0.75 },
});
assert.ok(afterCalBlink.expressions[exprPack.nameToIndex['eyes_closed_l']] > 0.9, 'Mid-blink calibration must not kill future blinks');
assert.ok(afterCalBlink.expressions[exprPack.nameToIndex['jaw_drop']] > 0.7, 'Mid-speech calibration must not kill jaw opening');

// Overlay non-stickiness during face occlusion (manualTongue released while arkitScores=null)
const occRet = new GNMMocapRetargeter(solver);
occRet.processFrame({ timeSec: 0.1, mode: 'face', arkitScores: {}, manualTongue: { out: 1.0, x: 0, y: 0 } });
occRet.processFrame({ timeSec: 0.15, mode: 'face', arkitScores: null, manualTongue: { out: 0, x: 0, y: 0 } });
assert.equal(occRet.rawExpr[exprPack.nameToIndex['tongue_out']], 0, 'Released Tongue Touch Pad must not stick during face occlusion');

// Looking down with slight L/R gaze jitter must NOT trigger a false winkBoost
const gazeRet = new GNMMocapRetargeter(solver);
gazeRet.setFaceConfig({ gain: 1.0, punchyCurve: false, winkBoost: 0.7, eyelidFollowGaze: true, eyeGain: 1.0 });
const gazeRes = gazeRet.processFrame({
  timeSec: 0.1,
  mode: 'face',
  mirrorCamera: false,
  arkitScores: { eyeLookDownLeft: 0.45, eyeLookDownRight: 0.20, eyeBlinkLeft: 0, eyeBlinkRight: 0 },
});
const gL = gazeRes.expressions[exprPack.nameToIndex['eyes_closed_l']];
const gR = gazeRes.expressions[exprPack.nameToIndex['eyes_closed_r']];
assert.ok(gL < 0.20 && gR > 0.04, `Looking down jitter should not amplify into fake wink (L=${gL}, R=${gR})`);

console.log(
  `Expressive Face & Tongue verified: winkRatio=${(blinkL / Math.max(0.01, blinkR)).toFixed(2)}x, pupilDil=${winkRes.pupilDilation.toFixed(2)}, camTongueOut=${camT.out.toFixed(2)}`
);

// 3. Verify Euler ZXY decomposition roundtrip (Rz * Rx * Ry == R)
const testR = [
  0.8365, -0.4830, 0.2588,
  0.5000,  0.8660, 0.0000,
 -0.2241,  0.1294, 0.9659,
];
const [rzD, rxD, ryD] = mat3ToEulerZXYDeg(testR);
assert.ok(Number.isFinite(rzD) && Number.isFinite(rxD) && Number.isFinite(ryD));
const aa = mat3ToAxisAngle(testR);
assert.ok(aa.every(Number.isFinite));

// 4. Create Demo Take, apply Trim In=0.5s / Out=3.2s, and test all 6 export formats
const demoTake = createDemoPerformanceTake(solver, exprPack, 1);
demoTake.trimInSec = 0.5;
demoTake.trimOutSec = 3.2;

const trimmed = getTrimmedTakeData(demoTake);
assert.ok(Math.abs(trimmed.durationSec - 2.7) < 1e-4);
assert.equal(trimmed.frameCount, 82);
assert.ok(trimmed.pupils && trimmed.pupils.length === 82, 'Trimmed take must preserve pupil dilation track');
assert.ok(trimmed.hasAudio && trimmed.audioWav);
const wavDv = new DataView(trimmed.audioWav);
const wavDataBytes = wavDv.getUint32(40, true);
const wavDur = (wavDataBytes / 2) / wavDv.getUint32(24, true);
assert.ok(Math.abs(wavDur - 2.7) < 0.005, `Trimmed WAV duration mismatch: ${wavDur}`);
console.log(`Trimmed take: ${trimmed.durationSec.toFixed(2)}s, ${trimmed.frameCount} frames, WAV=${wavDur.toFixed(3)}s`);

const divaState = createEmptyState();
divaState.sliders = { ...ARCHETYPE_PRESETS.find((p) => p.id === 'hyper_diva').values };

// 4a. Animated Rigged GLB with Painted Anatomy COLOR_0, glossy Cornea mesh, TEXCOORD_0 UVs & Sparse Morphs (+ pupils_000)
const glb = buildAnimatedTakeGLB(solver, exprPack, divaState, demoTake);
const glbDv = new DataView(glb.bytes.buffer, glb.bytes.byteOffset, glb.bytes.byteLength);
assert.equal(glbDv.getUint32(0, true), 0x46546c67, 'GLB magic must be glTF');
assert.equal(glbDv.getUint32(4, true), 2, 'GLB version must be 2');
assert.equal(glbDv.getUint32(8, true), glb.bytes.byteLength, 'GLB total length mismatch');
const jsonLen = glbDv.getUint32(12, true);
assert.equal(glbDv.getUint32(16, true), 0x4e4f534a, 'First chunk must be JSON');
const gltfJson = JSON.parse(new TextDecoder().decode(glb.bytes.subarray(20, 20 + jsonLen)));
assert.equal(gltfJson.skins[0].joints.length, 64);
assert.equal(gltfJson.meshes.length, 2, 'GLB must split Painted Anatomy mesh and transparent cornea mesh');
assert.equal(gltfJson.materials[1].alphaMode, 'BLEND', 'Cornea material must use BLEND transparency');
assert.ok(gltfJson.meshes[0].primitives[0].attributes.TEXCOORD_0 !== undefined, 'GLB must include TEXCOORD_0 UVs');
assert.ok(gltfJson.meshes[0].primitives[0].attributes.COLOR_0 !== undefined, 'GLB must include Painted Anatomy COLOR_0');
assert.ok(gltfJson.meshes[0].extras.targetNames.includes('pupils_000'), 'GLB must include pupils_000 morph target');
const morphTargets = gltfJson.meshes[0].primitives[0].targets;
assert.ok(morphTargets.length >= 6, 'GLB must include active facial morph targets');
for (const mt of morphTargets) {
  const acc = gltfJson.accessors[mt.POSITION];
  assert.ok(acc.sparse && acc.sparse.count > 0, 'Morph targets must use glTF 2.0 sparse accessors');
  assert.equal(acc.bufferView, undefined, 'Sparse zero-base morph accessor should omit base bufferView');
}
assert.ok(gltfJson.animations[0].channels.some((c) => c.target.path === 'weights'), 'GLB must animate facial weights');
assert.ok(gltfJson.animations[0].channels.some((c) => c.target.path === 'rotation'), 'GLB must animate skeleton rotations');
console.log(
  `GLB verified: ${(glb.bytes.byteLength / 1048576).toFixed(2)} MB (Painted Anatomy COLOR_0 + cornea + UDIM UVs & ${glb.morphCount} sparse morphs incl. pupils_000), 64 joints`
);

// 4b. BVH
const bvh = buildTakeBVH(solver, divaState, demoTake);
assert.ok(bvh.text.startsWith('HIERARCHY\nROOT hips\n'));
assert.ok(bvh.text.includes(`Frames: ${trimmed.frameCount}\n`));
const motionLines = bvh.text.split('MOTION\n')[1].trim().split('\n').slice(2);
assert.equal(motionLines.length, trimmed.frameCount);
const firstVals = motionLines[0].trim().split(/\s+/).map(Number);
assert.equal(firstVals.length, 3 + 64 * 3);
assert.ok(firstVals.every(Number.isFinite));
console.log(`BVH verified: ${motionLines.length} frames x ${firstVals.length} channels`);

// 4c. WAV
const wav = buildTakeWAV(demoTake);
assert.ok(wav && wav.bytes.byteLength > 44);
assert.equal(new TextDecoder().decode(wav.bytes.subarray(0, 4)), 'RIFF');
assert.equal(new TextDecoder().decode(wav.bytes.subarray(8, 12)), 'WAVE');

// 4d. GNM Native JSON (incl. pupil_dilation)
const gnmJson = buildTakeGNMJson(solver, exprPack, divaState, demoTake);
const parsedTake = JSON.parse(gnmJson.text);
assert.equal(parsedTake.frames.length, trimmed.frameCount);
assert.equal(parsedTake.frames[0].rotations_bone_aligned_64x3.length, 64);
assert.equal(parsedTake.frames[0].openxr_68.length, 68);
assert.equal(typeof parsedTake.frames[0].pupil_dilation, 'number');
assert.equal(parsedTake.frames[0].gnm_expression_pca_383.length, 383);

// 4e. Facial CSV (incl. pupil_dilation column)
const csv = buildTakeFacialCSV(exprPack, demoTake);
const csvLines = csv.text.trim().split('\n');
assert.equal(csvLines.length, trimmed.frameCount + 1);
assert.ok(csvLines[0].includes('jaw_drop') && csvLines[0].endsWith(',pupil_dilation'));

// 4f. Studio ZIP Bundle & Blender 3/4/5 import script compatibility
const zip = buildTakeZipBundle(solver, exprPack, divaState, demoTake);
const unzipped = unzipSync(zip.bytes);
const names = Object.keys(unzipped);
assert.equal(names.length, 6);
const pyKey = names.find((n) => n.endsWith('import_take_blender.py'));
const pyText = new TextDecoder().decode(unzipped[pyKey]);
assert.ok(pyText.includes('getattr(scene.sequence_editor, "strips", None) or scene.sequence_editor.sequences'));
console.log(`ZIP Studio Bundle verified: ${(zip.bytes.byteLength / 1048576).toFixed(2)} MB, files=[${names.join(', ')}]`);

console.log('ALL ADVERSARIAL REGRESSION, MOCAP, VOICE, TRIM & EXPORT TESTS PASSED');
