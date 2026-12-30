import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { GNMBodySolver } from '../src/gnm/solver.js';
import { ARCHETYPE_PRESETS, buildSolverInputs, createEmptyState } from '../src/gnm/controls.js';
import { buildBlenderOBJ, buildGNMParameterJSON } from '../src/gnm/exporter.js';

const gzBuf = fs.readFileSync(new URL('../public/assets/gnm_body_sculpt.bin.gz', import.meta.url));
const rawBuf = zlib.gunzipSync(gzBuf);
const ab = rawBuf.buffer.slice(rawBuf.byteOffset, rawBuf.byteOffset + rawBuf.byteLength);

const solver = new GNMBodySolver(ab);
assert.equal(solver.numVertices, 37105);
assert.equal(solver.numQuads, 37000);
assert.equal(solver.numIdentity, 120);

// 1. Evaluate all archetypes and inspect live height & finite vertices
for (const preset of ARCHETYPE_PRESETS) {
  const st = createEmptyState();
  st.sliders = { ...preset.values };
  const { packedIdentity, rotationsBone } = buildSolverInputs(st, solver);
  const v = solver.evaluate(packedIdentity, rotationsBone, false);
  for (let i = 0; i < v.length; i++) {
    assert.ok(Number.isFinite(v[i]), `Non-finite vertex in ${preset.id}`);
  }
  const m = solver.computeMetrics();
  console.log(
    `Archetype ${preset.id.padEnd(10)}: height=${m.heightCm.toFixed(1)}cm, heads=${m.headsTall.toFixed(2)}, shoulders=${m.shoulderSpanCm.toFixed(1)}cm`
  );
}

// 2. Test T-Pose + Heroic archetype and dump vertices for Python reference comparison
const testState = {
  pose: 'tpose',
  symmetry: false,
  sliders: {
    spca_0: 1.5,
    bone_sh_width: 1.2,
    bone_thigh: 0.8,
    body_0: -0.75,
    body_1: 0.6,
    face_0: 0.9,
    hand_0: 0.5,
  },
};
const { packedIdentity, rotationsBone } = buildSolverInputs(testState, solver);
const vAPose = new Float32Array(solver.evaluate(packedIdentity, null, false));
const vTPose = new Float32Array(solver.evaluate(packedIdentity, rotationsBone, false));

// Check T-pose actually raised hands (left_hand Y should increase substantially)
const lHandV = solver.regionMasks.hand[0] * 3;
console.log(`T-Pose hand Y lift: ${(vTPose[lHandV + 1] - vAPose[lHandV + 1]).toFixed(3)} m`);
assert.ok(vTPose[lHandV + 1] - vAPose[lHandV + 1] > 0.25, 'T-Pose should raise arms');

// 3. Test X-Symmetry enforcement accuracy
const vSym = new Float32Array(solver.evaluate(packedIdentity, null, true));
let maxSymErr = 0;
for (let i = 0; i < solver.numVertices; i++) {
  const m = solver.mirrorIndices[i];
  const ex = Math.abs(vSym[i * 3] + vSym[m * 3]);
  const ey = Math.abs(vSym[i * 3 + 1] - vSym[m * 3 + 1]);
  const ez = Math.abs(vSym[i * 3 + 2] - vSym[m * 3 + 2]);
  maxSymErr = Math.max(maxSymErr, ex, ey, ez);
}
console.log(`X-Symmetry max error: ${maxSymErr.toExponential(2)} m`);
assert.ok(maxSymErr < 1e-6, 'Symmetry error too high');

// 4. Validate Full-Mesh & Skin-Only Quad OBJ exports
async function validateObj(label, opts, expectedVerts, expectedQuads) {
  solver.evaluate(packedIdentity, rotationsBone, opts.symmetry);
  const { blob, vertexCount, quadCount } = buildBlenderOBJ(solver, opts);
  assert.equal(vertexCount, expectedVerts);
  assert.equal(quadCount, expectedQuads);
  const text = await blob.text();
  const lines = text.split('\n');
  let vCount = 0, vtCount = 0, fCount = 0;
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
  const groups = new Set();

  for (const line of lines) {
    if (line.startsWith('v ')) {
      vCount++;
      const parts = line.split(' ');
      assert.equal(parts.length, 4);
      for (let k = 1; k <= 3; k++) assert.ok(Number.isFinite(Number(parts[k])));
    } else if (line.startsWith('vt ')) {
      vtCount++;
      const [, uStr, vStr] = line.split(' ');
      const u = Number(uStr), v = Number(vStr);
      minU = Math.min(minU, u); maxU = Math.max(maxU, u);
      minV = Math.min(minV, v); maxV = Math.max(maxV, v);
    } else if (line.startsWith('g ')) {
      groups.add(line.slice(2));
    } else if (line.startsWith('f ')) {
      fCount++;
      const parts = line.slice(2).split(' ');
      assert.equal(parts.length, 4, `Non-quad face found in ${label}: ${line}`);
      for (const tok of parts) {
        const [viStr, tiStr] = tok.split('/');
        const vi = Number(viStr);
        assert.ok(vi >= 1 && vi <= expectedVerts, `Vertex index OOB: ${vi}`);
        if (opts.includeUVs) {
          const ti = Number(tiStr);
          assert.ok(ti >= 1 && ti <= vtCount, `UV index OOB: ${ti}`);
        }
      }
    }
  }
  assert.equal(vCount, expectedVerts);
  assert.equal(fCount, expectedQuads);
  console.log(
    `OBJ [${label}]: ${(blob.size / 1048576).toFixed(2)} MB, v=${vCount}, vt=${vtCount}, quads=${fCount}, groups=[${[...groups].join(',')}], U=[${minU.toFixed(2)},${maxU.toFixed(2)}], V=[${minV.toFixed(2)},${maxV.toFixed(2)}]`
  );
}

await validateObj(
  'full-udim',
  { skinOnly: false, includeUVs: true, includeGroups: true, pose: 'tpose', symmetry: true },
  37105,
  37000
);
await validateObj(
  'skin-only',
  { skinOnly: true, includeUVs: true, includeGroups: true, pose: 'tpose', symmetry: true },
  31750,
  31748
);

// 5. Validate JSON parameter export
const jsonBlob = buildGNMParameterJSON(testState, solver, 'test_hero');
const jsonObj = JSON.parse(await jsonBlob.text());
assert.equal(jsonObj.gnm_identity_352.length, 352);
assert.equal(jsonObj.gnm_rotations_bone_aligned_64x3.length, 64);

// 6. Save reference check binary for Python ground-truth comparison
fs.writeFileSync('/tmp/gnm_js_check.json', JSON.stringify({
  identity_352: jsonObj.gnm_identity_352,
}));
fs.writeFileSync('/tmp/gnm_js_apose.bin', Buffer.from(vAPose.buffer));
console.log('ALL JS SOLVER & EXPORT CHECKS PASSED');
