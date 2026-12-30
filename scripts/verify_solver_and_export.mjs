import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { GNMBodySolver } from '../src/gnm/solver.js';
import {
  ARCHETYPE_PRESETS,
  buildMocapFrameRotations,
  buildSolverInputs,
  createEmptyState,
} from '../src/gnm/controls.js';
import {
  base64ToFloat32,
  buildBlenderOBJ,
  buildGNMParameterJSON,
} from '../src/gnm/exporter.js';

const gzBuf = fs.readFileSync(new URL('../public/assets/gnm_body_sculpt.bin.gz', import.meta.url));
const rawBuf = zlib.gunzipSync(gzBuf);
const ab = rawBuf.buffer.slice(rawBuf.byteOffset, rawBuf.byteOffset + rawBuf.byteLength);

const solver = new GNMBodySolver(ab);
assert.equal(solver.numVertices, 37105);
assert.equal(solver.numQuads, 37000);

// 1. Evaluate all hyper-unreal & neutral archetypes
for (const preset of ARCHETYPE_PRESETS) {
  const st = createEmptyState();
  st.sliders = { ...preset.values };
  const { packedIdentity, regions, rotationsBone } = buildSolverInputs(st, solver);
  const v = solver.evaluate(packedIdentity, rotationsBone, st.symmetry, regions);
  for (let i = 0; i < v.length; i++) {
    assert.ok(Number.isFinite(v[i]), `Non-finite vertex in ${preset.id}`);
  }
  const m = solver.computeMetrics();
  assert.ok(Math.abs(m.minY) < 0.01, `Feet not ground-planted in ${preset.id}: minY=${m.minY}`);
  console.log(
    `Archetype ${preset.id.padEnd(12)}: height=${m.heightCm.toFixed(1)}cm, heads=${m.headsTall.toFixed(2)}, shoulders=${m.shoulderSpanCm.toFixed(1)}cm`
  );
}

// 2. Verify joint-safe Head Scale moves eye joints proportionally with head joint
const neutralIn = buildSolverInputs(createEmptyState(), solver);
solver.evaluate(neutralIn.packedIdentity, null, false, null);
const hIdx = solver.jointMap['head'] * 3;
const leIdx = solver.jointMap['left_eye'] * 3;
const baseEyeDist = Math.hypot(
  solver.jBind[leIdx] - solver.jBind[hIdx],
  solver.jBind[leIdx + 1] - solver.jBind[hIdx + 1],
  solver.jBind[leIdx + 2] - solver.jBind[hIdx + 2]
);
const bigHeadSt = createEmptyState();
bigHeadSt.sliders = { reg_head_scale: 1.2 };
const bigHeadIn = buildSolverInputs(bigHeadSt, solver);
solver.evaluate(bigHeadIn.packedIdentity, null, false, bigHeadIn.regions);
const bigEyeDist = Math.hypot(
  solver.jBind[leIdx] - solver.jBind[hIdx],
  solver.jBind[leIdx + 1] - solver.jBind[hIdx + 1],
  solver.jBind[leIdx + 2] - solver.jBind[hIdx + 2]
);
const ratio = bigEyeDist / baseEyeDist;
console.log(`Head scale +1.2 -> eye joint pivot scale ratio: ${ratio.toFixed(3)}x`);
assert.ok(ratio > 1.65 && ratio < 1.80, `Unexpected eye joint scale ratio: ${ratio}`);

// 2b. Verify 8-part Painted Anatomy IDs, cornea triangle split & Tongue Proportions
const partCounts = new Int32Array(8);
for (let i = 0; i < solver.numVertices; i++) partCounts[solver.vertPart[i]]++;
console.log(`Anatomy part counts [skin,sclera,iris,pupil,cornea,teeth,gums,tongue]: ${Array.from(partCounts).join(', ')}`);
assert.equal(partCounts[0], 31750);
assert.ok(partCounts[1] === 480 && partCounts[2] === 192 && partCounts[3] === 98, 'Eye interior parts mismatch');
assert.equal(partCounts[4], 772, 'Cornea exterior part mismatch');
assert.ok(partCounts[5] === 1868 && partCounts[6] === 1012, 'Teeth/gums parts mismatch');
assert.equal(partCounts[7], 933, 'Tongue part must have 933 vertices');
assert.equal(
  solver.nonCorneaTriangles.length + solver.corneaTriangles.length,
  solver.triangles.length,
  'Cornea + non-cornea triangle split must equal full triangle count'
);

// Measure neutral vs elongated/widened tongue
solver.evaluate(neutralIn.packedIdentity, null, false, null);
const tongueSpan = () => {
  let minZ = Infinity, maxZ = -Infinity, minX = Infinity, maxX = -Infinity;
  for (let i = 0; i < solver.tongueIndices.length; i++) {
    const v3 = solver.tongueIndices[i] * 3;
    const x = solver.vOut[v3], z = solver.vOut[v3 + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { len: maxZ - minZ, wid: maxX - minX, minZ };
};
const tBase = tongueSpan();
const longTongueSt = createEmptyState();
longTongueSt.sliders = { reg_tongue_len: 1.5, reg_tongue_width: 0.8, reg_tongue_thick: 0.6 };
const longTongueIn = buildSolverInputs(longTongueSt, solver);
solver.evaluate(longTongueIn.packedIdentity, null, false, longTongueIn.regions);
const tLong = tongueSpan();
console.log(
  `Tongue proportions: len ${(tBase.len * 100).toFixed(1)}cm -> ${(tLong.len * 100).toFixed(1)}cm, wid ${(tBase.wid * 100).toFixed(1)}cm -> ${(tLong.wid * 100).toFixed(1)}cm`
);
assert.ok(tLong.len > tBase.len * 1.9, 'Tongue Length slider should stretch tongue forward');
assert.ok(tLong.wid > tBase.wid * 1.3, 'Tongue Width slider should widen tongue');
assert.ok(Math.abs(tLong.minZ - tBase.minZ) < 1e-4, 'Tongue root minZ should remain anchored in throat');

// 3. Test all 4 sculpt brushes (Grab, Inflate, Clay, Smooth) + Mocap Eye/Mouth protection
solver.clearSculptDeltas();
solver.evaluate(neutralIn.packedIdentity, null, false, null);
solver.computeNormals();

// Asymmetric Grab on left shoulder (+X side) with mirrorX=false
const hitShoulder = [0.22, 1.38, 0.02];
const grab = solver.beginGrabStroke(hitShoulder, 0.12, false, true);
assert.ok(grab.primary.idx.length > 50, 'Grab should capture shoulder vertices');
solver.applyGrabDelta(grab, [0.06, 0.04, 0.02], 1.0);
assert.ok(solver.hasSculptDeltas(), 'Grab should create sculpt deltas');

// Inflate & Clay with mirrorX=true on face near eye to test protectEyesMouth=true
const hitCheek = [0.04, 1.54, 0.11];
const hitNorm = [0.3, 0.0, 0.95];
solver.applyBrushStamp({
  brush: 'inflate',
  hitPoint: hitCheek,
  hitNormal: hitNorm,
  radius: 0.08,
  strength: 0.8,
  invert: false,
  mirrorX: true,
  protectEyesMouth: true,
});
solver.applyBrushStamp({
  brush: 'clay',
  hitPoint: hitCheek,
  hitNormal: hitNorm,
  radius: 0.06,
  strength: 0.6,
  invert: true,
  mirrorX: true,
  protectEyesMouth: true,
});

// Verify zero displacement on internal eyes/teeth/tongue (vertPart !== 0)
let maxProtectedDelta = 0;
for (let i = 0; i < solver.numVertices; i++) {
  if (solver.vertPart[i] !== 0) {
    const i3 = i * 3;
    maxProtectedDelta = Math.max(
      maxProtectedDelta,
      Math.abs(solver.sculptDeltas[i3]),
      Math.abs(solver.sculptDeltas[i3 + 1]),
      Math.abs(solver.sculptDeltas[i3 + 2])
    );
  }
}
console.log(`Protected eyes/mouth max sculpt delta: ${maxProtectedDelta.toExponential(2)} m`);
assert.equal(maxProtectedDelta, 0, 'Protected internal eye/mouth vertices must remain untouched');

// Verify Smooth brush reduces sculpt energy locally
solver.evaluate(neutralIn.packedIdentity, null, false, null);
const beforeSmoothNorm = Math.hypot(...solver.sculptDeltas);
solver.applyBrushStamp({
  brush: 'smooth',
  hitPoint: hitShoulder,
  hitNormal: [1, 0, 0],
  radius: 0.14,
  strength: 0.9,
  mirrorX: false,
  protectEyesMouth: true,
});
const afterSmoothNorm = Math.hypot(...solver.sculptDeltas);
console.log(`Smooth brush L2 norm: ${beforeSmoothNorm.toFixed(4)} -> ${afterSmoothNorm.toFixed(4)}`);
assert.ok(afterSmoothNorm < beforeSmoothNorm, 'Smooth brush should relax sculpted spike');

// 4. Verify Symmetrize modes (l2r, r2l, avg) achieve exact 0.00e+0 symmetry on sculpt deltas
for (const mode of ['l2r', 'r2l', 'avg']) {
  solver.symmetrizeSculptDeltas(mode);
  let maxErr = 0;
  for (let i = 0; i < solver.numVertices; i++) {
    const m = solver.mirrorIndices[i];
    const ex = Math.abs(solver.sculptDeltas[i * 3] + solver.sculptDeltas[m * 3]);
    const ey = Math.abs(solver.sculptDeltas[i * 3 + 1] - solver.sculptDeltas[m * 3 + 1]);
    const ez = Math.abs(solver.sculptDeltas[i * 3 + 2] - solver.sculptDeltas[m * 3 + 2]);
    maxErr = Math.max(maxErr, ex, ey, ez);
  }
  console.log(`Symmetrize [${mode}] max error: ${maxErr.toExponential(2)} m`);
  assert.ok(maxErr < 1e-6, `Symmetrize ${mode} failed: ${maxErr}`);
}

// 5. Verify live Mocap check animation runs on sculpted Hyper Diva without NaN
const divaSt = createEmptyState();
divaSt.pose = 'mocap';
divaSt.sliders = { ...ARCHETYPE_PRESETS.find((p) => p.id === 'hyper_diva').values };
const mocapIn = buildSolverInputs(divaSt, solver, 1.35);
const vMocap = solver.evaluate(mocapIn.packedIdentity, mocapIn.rotationsBone, false, mocapIn.regions);
for (let i = 0; i < vMocap.length; i++) assert.ok(Number.isFinite(vMocap[i]));

// 6. Verify Canonical 37,105-vertex OBJ export & Sculpt JSON round-trip
divaSt.pose = 'apose';
const exportIn = buildSolverInputs(divaSt, solver);
solver.evaluate(exportIn.packedIdentity, null, true, exportIn.regions);
const { blob: objBlob, vertexCount, quadCount } = buildBlenderOBJ(solver, {
  skinOnly: false,
  includeUVs: true,
  includeGroups: true,
  pose: 'apose',
  symmetry: true,
});
assert.equal(vertexCount, 37105);
assert.equal(quadCount, 37000);
// Confirm vertex #1 in OBJ matches solver.vOut[0..2] (exact canonical GNM order!)
const objText = await objBlob.text();
const firstVLine = objText.split('\n').find((l) => l.startsWith('v '));
const [, x0, y0, z0] = firstVLine.split(' ').map(Number);
assert.ok(Math.abs(x0 - solver.vOut[0]) < 1e-5);
assert.ok(Math.abs(y0 - solver.vOut[1]) < 1e-5);
assert.ok(Math.abs(z0 - solver.vOut[2]) < 1e-5);

const jsonBlob = buildGNMParameterJSON(divaSt, solver, 'diva_test');
const parsed = JSON.parse(await jsonBlob.text());
assert.equal(parsed.gnm_identity_352.length, 352);
assert.equal(parsed.gnm_bind_joints_64x3.length, 64);
assert.ok(parsed.app_state.sculpt_deltas_f32_b64, 'JSON must include sculpt deltas');
const decodedDeltas = base64ToFloat32(parsed.app_state.sculpt_deltas_f32_b64);
assert.equal(decodedDeltas.length, 37105 * 3);
assert.equal(decodedDeltas[0], solver.sculptDeltas[0]);

console.log('ALL PROPORTIONS, SCULPTING, SYMMETRY, MOCAP & EXPORT TESTS PASSED');
