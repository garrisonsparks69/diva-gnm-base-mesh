# Diva GNM Base Mesh

Mobile-first full-body 3D character base sculpt creator powered by [Google GNM Body v4](https://github.com/google/GNM) (Apache 2.0), designed for roughing out character proportions and silhouettes on your phone and exporting clean all-quad `.obj` meshes directly into Blender.

## Features

- **Real-time GNM Body v4 in Mobile Browser:** Compact 8.41 MB gzipped binary pack (`120` identity modes: all `61` anatomical bone-scale modes + `61×61` skeletal PCA mapping, top `24` residual body modes, top `24` head/face modes, all `8` hand modes, and all `3` eyeball modes) with sub-`0.004 mm` numerical parity to `gnm_body.npz`.
- **Blender-Ready Clean-Quad Export:**
  - All-quad Wavefront `.obj` export (`37,000` full-mesh quads or `31,748` **Skin Shell Only** quads for clean Voxel Remesh / Multires).
  - Exact Mari/OpenUSD **UDIM UVs (1001–1007)** and part groups (`skin`, `left_eye_interior`, `left_eye_exterior`, `right_eye_interior`, `right_eye_exterior`, `teeth_and_gums`, `tongue`).
  - **Enforce X-Symmetry** using GNM's exact `mirror_indices` correspondence so Blender Sculpt X-Mirror works immediately across `X = 0`.
  - **A-Pose / T-Pose** toggle via GNM's 88-joint swing-twist deformation rig.
  - Native mobile **Share `.OBJ`** (AirDrop / Drive / Files) + **GNM `.JSON`** parameter export (full 352-dim identity vector compatible with `gnm_numpy.GNM`).
- **Sculpting Viewport:** Procedural studio MatCaps (**Sculpt Clay**, **Blender Gray**, **Chalk**, **Silhouette**) + true **quad-edge wireframe** overlay.

## Development

```bash
npm install
npm run dev
```

To rebuild the mobile binary weights from Google's official `gnm_body.npz` (`huggingface.co/google/gnm-v4`):

```bash
python3 -m venv .venv
.venv/bin/pip install numpy
mkdir -p raw
curl -L -o raw/gnm_body.npz https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_body.npz
npm run pack
```

## License & Attribution

Powered by Google's [GNM (Generative aNthropometric Model)](https://github.com/google/GNM) v4 weights (`google/gnm-v4`), licensed under the Apache License 2.0.
