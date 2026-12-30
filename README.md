# Diva GNM Base Mesh

Mobile-first full-body 3D character creator, touch sculptor, and browser motion capture + voice studio powered by [Google GNM Body v4](https://github.com/google/GNM) (Apache 2.0).

**Live App:** https://garrisonsparks69.github.io/diva-gnm-base-mesh/

## Features

- **Painted Anatomy Viewport (`Anat`) & Tongue Proportions:** Sculptural vertex-colored skin, bright sclera, sage-hazel iris, jet-black pupil with glossy cornea overlay, ivory teeth, rose gums, and coral-pink tongue — plus direct **Tongue Length / Width / Thickness** sliders and **Open Mouth & Tongue Preview** in the Head tab.
- **Hyper-Unreal, Mocap-Compatible Proportions:** 120 GNM identity modes (`61` granular bone lengths + `61×61` skeletal PCA + `24` body + `24` face + `8` hand + `3` eye) plus `18` joint-anchored regional anatomical controls (including Tongue Proportions) with **Unreal Range** (`±7.5σ` / `±2.2×`) and 6 stylized/bizarre archetypes.
- **Mobile Touch 3D Sculpting & Symmetry:** Nomad-style touch controls (1 finger sculpts mesh, 1 finger on background or 2 fingers orbits/zooms), **Grab**, **Inflate**, **Clay**, and **Smooth** brushes in bind space, **Live X-Mirror**, one-tap **Symmetrize (Avg / L→R / R→L)**, and **Protect Eyes & Mouth Interior** for GNM facial mocap safety.
- **Hyper-Expressive Face & Voice Capture:** Lazy-loaded **MediaPipe Vision** (Pose + Face ARKit 52 + optional Hands) driving GNM's 64-joint skeleton, **68 peak-recovered OpenXR blendshapes**, and **native GNM pupil dilation (`pupils_000`)** (`2.18 MB` gzipped) with **Zero My Face** neutral calibration, **Expressiveness (`0.5×–3.0×`)** & **Punchy S-Curve**, per-region gains (**Brows / Eyes / Mouth / Jaw / Tongue**), **Wink & Asymmetry Boost**, **12 Hz Blink Snap**, **Eyelid-Follows-Gaze**, **3-band WebAudio FFT Speech-Formant Lip-Sync**, **Camera Inner-Mouth Tongue Detector**, and an interactive on-screen **Tongue Touch Pad**.
- **Take Manager (IndexedDB):** Slate & auto-incrementing take numbers, `0s / 3s / 5s` countdown, timeline scrubbing with frame-synced audio playback, **Trim In / Out**, rename, `★` favorites, `#tags`, director notes, duplicate, and filter/search.
- **Multi-Software Exports:**
  - **Base Mesh:** All-quad Wavefront `.obj` (`37,000` canonical GNM quads or `31,748` Skin-only quads) with UDIM UVs (`1001–1007`) + GNM `.json` preset.
  - **Mocap Takes:** Complete **Studio `.ZIP` Bundle** (or individual files): animated rigged **`.glb`** (custom sculpted character + 64-joint skinning + UDIM `TEXCOORD_0` + sparse OpenXR facial morph targets for Blender/Unreal/Unity/Godot), **`.bvh`** (Blender/Maya/MotionBuilder), frame-synced trimmed **`.wav`** voice, **GNM Native `.json`** (`64×3` rotations + `68` OpenXR + `383` GNM PCA), **`.csv`** facial blendshapes, and `import_take_blender.py` (Blender 3/4/5 compatible).

## License & Attribution

Powered by Google's [GNM (Generative aNthropometric Model)](https://github.com/google/GNM) v4 weights (`google/gnm-v4`), licensed under the Apache License 2.0.
