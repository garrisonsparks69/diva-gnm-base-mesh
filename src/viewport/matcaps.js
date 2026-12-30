/**
 * Procedural 512x512 studio MatCap textures for 3D sculpting inspection.
 * Analytical multi-light spherical shading gives ZBrush/Blender Workbench
 * form readability with zero external texture downloads.
 */

import * as THREE from 'three';

function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function norm3(x, y, z) {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

function buildMatcapTexture(profile) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const keyDir = norm3(-0.42, 0.56, 0.71);
  const fillDir = norm3(0.68, -0.18, 0.52);
  const rimDir = norm3(0.18, 0.45, -0.87);
  const halfKey = norm3(keyDir[0], keyDir[1], keyDir[2] + 1.0);

  const [br, bg, bb] = profile.base;
  const [sr, sg, sb] = profile.shadow;
  const [kr, kg, kb] = profile.keyColor;
  const [fr, fg, fb] = profile.fillColor;
  const [rr, rg, rb] = profile.rimColor;
  const specPow = profile.specPow;
  const specStr = profile.specStr;
  const rimStr = profile.rimStr;

  for (let py = 0; py < size; py++) {
    const ny = 1.0 - (2.0 * (py + 0.5)) / size;
    for (let px = 0; px < size; px++) {
      const nx = (2.0 * (px + 0.5)) / size - 1.0;
      const r2 = nx * nx + ny * ny;
      let x = nx, y = ny, z;
      if (r2 >= 1.0) {
        const inv = 1.0 / Math.sqrt(r2);
        x *= inv;
        y *= inv;
        z = 0.0;
      } else {
        z = Math.sqrt(1.0 - r2);
      }

      // Soft wrap diffuse for sculptural clay feel
      const ndlKey = clamp01((x * keyDir[0] + y * keyDir[1] + z * keyDir[2] + 0.22) / 1.22);
      const keyShade = Math.pow(ndlKey, 1.15);

      const ndlFill = clamp01((x * fillDir[0] + y * fillDir[1] + z * fillDir[2] + 0.35) / 1.35);
      const hemi = clamp01(y * 0.5 + 0.5);

      // Subtle cavity/ambient falloff near grazing edges + fresnel rim
      const ndv = clamp01(z);
      const fresnel = Math.pow(1.0 - ndv, 2.8);
      const rimMask = clamp01(x * rimDir[0] + y * rimDir[1] + z * rimDir[2] + 0.65);
      const rim = fresnel * rimMask * rimStr;

      // Broad satin clay specular
      const ndh = clamp01(x * halfKey[0] + y * halfKey[1] + z * halfKey[2]);
      const spec = Math.pow(ndh, specPow) * specStr;

      let r = sr * (1 - keyShade) + br * keyShade * kr + fr * ndlFill * 0.24 + rr * rim + spec;
      let g = sg * (1 - keyShade) + bg * keyShade * kg + fg * ndlFill * 0.24 + rg * rim + spec;
      let b = sb * (1 - keyShade) + bb * keyShade * kb + fb * ndlFill * 0.24 + rb * rim + spec;

      // Subtle vertical studio bounce
      const bounce = (0.92 + 0.08 * hemi);
      r *= bounce;
      g *= bounce;
      b *= bounce;

      // Soft filmic rolloff + gamma
      r = Math.pow(clamp01(r / (0.85 + r * 0.35)), 1 / 2.2);
      g = Math.pow(clamp01(g / (0.85 + g * 0.35)), 1 / 2.2);
      b = Math.pow(clamp01(b / (0.85 + b * 0.35)), 1 / 2.2);

      const off = (py * size + px) * 4;
      data[off] = Math.round(r * 255);
      data[off + 1] = Math.round(g * 255);
      data[off + 2] = Math.round(b * 255);
      data[off + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSculptMatcaps() {
  return {
    clay: buildMatcapTexture({
      base: [0.64, 0.37, 0.28],
      shadow: [0.16, 0.08, 0.06],
      keyColor: [1.14, 1.04, 0.96],
      fillColor: [0.42, 0.48, 0.56],
      rimColor: [0.95, 0.68, 0.52],
      specPow: 24,
      specStr: 0.16,
      rimStr: 0.34,
    }),
    gray: buildMatcapTexture({
      base: [0.56, 0.56, 0.58],
      shadow: [0.11, 0.115, 0.13],
      keyColor: [1.12, 1.10, 1.06],
      fillColor: [0.36, 0.40, 0.46],
      rimColor: [0.85, 0.88, 0.92],
      specPow: 28,
      specStr: 0.20,
      rimStr: 0.38,
    }),
    chalk: buildMatcapTexture({
      base: [0.80, 0.78, 0.74],
      shadow: [0.19, 0.19, 0.21],
      keyColor: [1.08, 1.06, 1.02],
      fillColor: [0.48, 0.52, 0.58],
      rimColor: [0.95, 0.94, 0.90],
      specPow: 18,
      specStr: 0.11,
      rimStr: 0.25,
    }),
    // Pure dark-base glass catchlight for additive cornea reflection over Painted Anatomy pupils
    cornea: buildMatcapTexture({
      base: [0.0, 0.0, 0.0],
      shadow: [0.0, 0.0, 0.0],
      keyColor: [0.0, 0.0, 0.0],
      fillColor: [0.0, 0.0, 0.0],
      rimColor: [0.22, 0.28, 0.36],
      specPow: 110,
      specStr: 1.35,
      rimStr: 0.22,
    }),
  };
}
