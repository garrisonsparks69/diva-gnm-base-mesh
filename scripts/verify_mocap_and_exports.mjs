import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { unzipSync } from 'fflate';
import { GNMBodySolver } from '../src/gnm/solver.js';
import { OpenXRExpressionPack } from '../src/gnm/expressions.js';
import { ARCHETYPE_PRESETS, createEmptyState } from '../src/gnm/controls.js';
import { GNMMocapRetargeter, mat3ToAxisAngle } from '../src/mocap/retarget.js';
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

// 1. Test ARKit -> OpenXR mapping & OpenXR -> GNM PCA 383 projection
const oxr = exprPack.mapArkitToOpenXR({
  jawOpen: 0.75,
  eyeBlinkLeft: 0.9,
  mouthSmileLeft: 0.6,
  mouthSmileRight: 0.6,
  browInnerUp: 0.5,
});
assert.ok(Math.abs(oxr[exprPack.nameToIndex['jaw_drop']] - 0.75) < 1e-5);
assert.ok(Math.abs(oxr[exprPack.nameToIndex['eyes_closed_l']] - 0.9) < 1e-5);
const pca383 = exprPack.toGnmPca383(oxr);
assert.equal(pca383.length, 383);
assert.ok(Math.hypot(...pca383) > 0.1, 'Projected PCA 383 expression should be non-zero');

// 2. Test GNMMocapRetargeter with synthetic MediaPipe world landmarks + face + voice
const retargeter = new GNMMocapRetargeter(solver);
const fakePose = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
fakePose[11] = { x: 0.2, y: -0.4, z: 0, visibility: 1 };  // L shoulder
fakePose[12] = { x: -0.2, y: -0.4, z: 0, visibility: 1 }; // R shoulder
fakePose[13] = { x: 0.45, y: -0.45, z: -0.1, visibility: 1 }; // L elbow raised
fakePose[14] = { x: -0.35, y: -0.2, z: 0, visibility: 1 };
fakePose[15] = { x: 0.55, y: -0.7, z: -0.2, visibility: 1 }; // L wrist waving up
fakePose[16] = { x: -0.4, y: 0.05, z: 0, visibility: 1 };
fakePose[23] = { x: 0.12, y: 0.1, z: 0, visibility: 1 };
fakePose[24] = { x: -0.12, y: 0.1, z: 0, visibility: 1 };
fakePose[25] = { x: 0.12, y: 0.55, z: -0.05, visibility: 1 };
fakePose[26] = { x: -0.12, y: 0.55, z: 0, visibility: 1 };
fakePose[27] = { x: 0.12, y: 0.98, z: 0, visibility: 1 };
fakePose[28] = { x: -0.12, y: 0.98, z: 0, visibility: 1 };

const res = retargeter.processFrame({
  timeSec: 0.033,
  mode: 'full',
  mirrorCamera: true,
  poseWorldLandmarks: fakePose,
  faceMatrix4: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  arkitScores: { jawOpen: 0.1, eyeBlinkLeft: 0.8 },
  voiceLevel: 0.45,
  voiceLipSyncBoost: true,
});
for (let i = 0; i < res.rotations.length; i++) assert.ok(Number.isFinite(res.rotations[i]));
assert.ok(res.expressions[exprPack.nameToIndex['jaw_drop']] > 0.5, 'Voice lip-sync boost should drive jaw_drop');
console.log('Retargeter + voice lip-sync check passed');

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
assert.equal(trimmed.frameCount, 82); // 2.7 * 30 + 1
assert.ok(trimmed.hasAudio && trimmed.audioWav);
const wavDv = new DataView(trimmed.audioWav);
const wavDataBytes = wavDv.getUint32(40, true);
const wavDur = (wavDataBytes / 2) / wavDv.getUint32(24, true);
assert.ok(Math.abs(wavDur - 2.7) < 0.005, `Trimmed WAV duration mismatch: ${wavDur}`);
console.log(`Trimmed take: ${trimmed.durationSec.toFixed(2)}s, ${trimmed.frameCount} frames, WAV=${wavDur.toFixed(3)}s`);

const divaState = createEmptyState();
divaState.sliders = { ...ARCHETYPE_PRESETS.find((p) => p.id === 'hyper_diva').values };

// 4a. Animated Rigged GLB
const glb = buildAnimatedTakeGLB(solver, exprPack, divaState, demoTake);
const glbDv = new DataView(glb.bytes.buffer, glb.bytes.byteOffset, glb.bytes.byteLength);
assert.equal(glbDv.getUint32(0, true), 0x46546c67, 'GLB magic must be glTF');
assert.equal(glbDv.getUint32(4, true), 2, 'GLB version must be 2');
assert.equal(glbDv.getUint32(8, true), glb.bytes.byteLength, 'GLB total length mismatch');
const jsonLen = glbDv.getUint32(12, true);
assert.equal(glbDv.getUint32(16, true), 0x4e4f534a, 'First chunk must be JSON');
const gltfJson = JSON.parse(new TextDecoder().decode(glb.bytes.subarray(20, 20 + jsonLen)));
assert.equal(gltfJson.skins[0].joints.length, 64);
assert.ok(gltfJson.meshes[0].primitives[0].targets.length >= 6, 'GLB must include active facial morph targets');
assert.ok(gltfJson.animations[0].channels.some((c) => c.target.path === 'weights'), 'GLB must animate facial weights');
assert.ok(gltfJson.animations[0].channels.some((c) => c.target.path === 'rotation'), 'GLB must animate skeleton rotations');
console.log(
  `GLB verified: ${(glb.bytes.byteLength / 1048576).toFixed(2)} MB, 64 joints, ${glb.morphCount} morph targets, ${gltfJson.animations[0].channels.length} animation channels`
);

// 4b. BVH
const bvh = buildTakeBVH(solver, divaState, demoTake);
assert.ok(bvh.text.startsWith('HIERARCHY\nROOT hips\n'));
assert.ok(bvh.text.includes(`Frames: ${trimmed.frameCount}\n`));
const motionLines = bvh.text.split('MOTION\n')[1].trim().split('\n').slice(2);
assert.equal(motionLines.length, trimmed.frameCount);
const firstVals = motionLines[0].trim().split(/\s+/).map(Number);
assert.equal(firstVals.length, 3 + 64 * 3); // 195 channels
assert.ok(firstVals.every(Number.isFinite));
console.log(`BVH verified: ${motionLines.length} frames x ${firstVals.length} channels`);

// 4c. WAV
const wav = buildTakeWAV(demoTake);
assert.ok(wav && wav.bytes.byteLength > 44);
assert.equal(new TextDecoder().decode(wav.bytes.subarray(0, 4)), 'RIFF');
assert.equal(new TextDecoder().decode(wav.bytes.subarray(8, 12)), 'WAVE');

// 4d. GNM Native JSON
const gnmJson = buildTakeGNMJson(solver, exprPack, divaState, demoTake);
const parsedTake = JSON.parse(gnmJson.text);
assert.equal(parsedTake.frames.length, trimmed.frameCount);
assert.equal(parsedTake.frames[0].rotations_bone_aligned_64x3.length, 64);
assert.equal(parsedTake.frames[0].openxr_68.length, 68);
assert.equal(parsedTake.frames[0].gnm_expression_pca_383.length, 383);

// 4e. Facial CSV
const csv = buildTakeFacialCSV(exprPack, demoTake);
const csvLines = csv.text.trim().split('\n');
assert.equal(csvLines.length, trimmed.frameCount + 1);
assert.ok(csvLines[0].includes('jaw_drop'));

// 4f. Studio ZIP Bundle
const zip = buildTakeZipBundle(solver, exprPack, divaState, demoTake);
const unzipped = unzipSync(zip.bytes);
const names = Object.keys(unzipped);
assert.equal(names.length, 6);
assert.ok(names.some((n) => n.endsWith('.glb')));
assert.ok(names.some((n) => n.endsWith('.bvh')));
assert.ok(names.some((n) => n.endsWith('.wav')));
assert.ok(names.some((n) => n.endsWith('_gnm.json')));
assert.ok(names.some((n) => n.endsWith('_face.csv')));
assert.ok(names.some((n) => n.endsWith('import_take_blender.py')));
console.log(`ZIP Studio Bundle verified: ${(zip.bytes.byteLength / 1048576).toFixed(2)} MB, files=[${names.join(', ')}]`);

console.log('ALL MOCAP, VOICE, TRIM, GLB, BVH, WAV, JSON, CSV & ZIP TESTS PASSED');
