# Diva GNM Base Mesh

Mobile-first full-body 3D character creator, touch sculptor, and browser motion capture + voice studio powered by [Google GNM Body v4](https://github.com/google/GNM) (Apache 2.0).

**Live App:** https://garrisonsparks69.github.io/diva-gnm-base-mesh/

## Features

- **Hyper-Unreal, Mocap-Compatible Proportions:** 120 GNM identity modes (`61` granular bone lengths + `61×61` skeletal PCA + `24` body + `24` face + `8` hand + `3` eye) plus `15` joint-anchored regional anatomical controls (Head Scale, Neck Thickness, Shoulder Bulk, Chest/Waist/Hip/Glute, Limb Girths, Hand/Foot Scale) with **Unreal Range** (`±7.5σ` / `±2.2×`) and 6 stylized/bizarre archetypes.
- **Mobile Touch 3D Sculpting & Symmetry:** Nomad-style touch controls (1 finger sculpts mesh, 1 finger on background or 2 fingers orbits/zooms), **Grab**, **Inflate**, **Clay**, and **Smooth** brushes in bind space, **Live X-Mirror**, one-tap **Symmetrize (Avg / L→R / R→L)**, and **Protect Eyes & Mouth Interior** for GNM facial mocap safety.
- **In-Browser Motion Capture + Voice:** Lazy-loaded **MediaPipe Vision** (Pose + Face ARKit 52 + optional Hands) retargeted with adaptive 1-Euro smoothing onto GNM's 64-joint bone-aligned skeleton and **68 OpenXR facial blendshapes** (`2.04 MB` gzipped), plus **WebAudio 16-bit PCM `.wav` voice recording** with live VU meter and optional voice lip-sync jaw boost.
- **Take Manager (IndexedDB):** Slate & auto-incrementing take numbers, `0s / 3s / 5s` countdown, timeline scrubbing with frame-synced audio playback, **Trim In / Out**, rename, `★` favorites, `#tags`, director notes, duplicate, and filter/search.
- **Multi-Software Exports:**
  - **Base Mesh:** All-quad Wavefront `.obj` (`37,000` canonical GNM quads or `31,748` Skin-only quads) with UDIM UVs (`1001–1007`) + GNM `.json` preset.
  - **Mocap Takes:** Complete **Studio `.ZIP` Bundle** (or individual files): animated rigged **`.glb`** (custom sculpted character + 64-joint skinning + animated OpenXR facial morph targets for Blender/Unreal/Unity/Godot), **`.bvh`** (Blender/Maya/MotionBuilder), frame-synced trimmed **`.wav`** voice, **GNM Native `.json`** (`64×3` rotations + `68` OpenXR + `383` GNM PCA), **`.csv`** facial blendshapes, and `import_take_blender.py` (auto-imports `.glb` + drops synced `.wav` onto Blender's timeline).

## License & Attribution

Powered by Google's [GNM (Generative aNthropometric Model)](https://github.com/google/GNM) v4 weights (`google/gnm-v4`), licensed under the Apache License 2.0.
