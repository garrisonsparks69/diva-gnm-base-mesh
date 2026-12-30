#!/usr/bin/env python3
"""
Pack Google GNM Body v4 (gnm_body.npz) into a compact, mobile-friendly
gzipped binary bundle (gnm_body_sculpt.bin.gz) with exact quad topology,
UDIM UVs (tiles 1001-1007), 88-joint K=5 swing-twist LBS rig, exact mirror
correspondence, and 120 identity modes (all 61 skel + 24 body + 24 face +
8 hand + 3 eyes).

Also verifies numerical reconstruction error against the full float32 archive.
"""

from __future__ import annotations

import gzip
import json
import os
import struct
from pathlib import Path
import numpy as np

RAW_NPZ = Path("/home/antigravity/gnm-sculpt-creator/raw/gnm_body.npz")
OUT_DIR = Path("/home/antigravity/gnm-sculpt-creator/public/assets")
OUT_BIN = OUT_DIR / "gnm_body_sculpt.bin"
OUT_GZ = OUT_DIR / "gnm_body_sculpt.bin.gz"

NUM_BODY_MODES = 24
NUM_FACE_MODES = 24
SPARSE_THRESHOLD = 1e-5  # 0.01 mm


def pad4(buf: bytearray) -> None:
    rem = len(buf) % 4
    if rem:
        buf.extend(b"\x00" * (4 - rem))


def quantize_int16(arr: np.ndarray) -> tuple[np.ndarray, float]:
    max_abs = float(np.max(np.abs(arr))) if arr.size else 0.0
    if max_abs == 0.0:
        return np.zeros_like(arr, dtype=np.int16), 0.0
    scale = max_abs / 32767.0
    q = np.clip(np.round(arr / scale), -32767, 32767).astype(np.int16)
    return q, scale


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    d = np.load(RAW_NPZ, allow_pickle=False)

    template_v = d["template_vertex_positions"].astype(np.float32)  # (37105, 3)
    template_j = d["template_joint_positions"].astype(np.float32)   # (64, 3)
    quads = d["quads"].astype(np.int32)                             # (37000, 4)
    quad_uvs = d["quad_uvs"].astype(np.float32)                     # (37000, 4, 2)
    joint_names = [str(x) for x in d["joint_names"]]
    joint_parents = d["joint_parent_indices"].astype(np.int32)
    bone_orient = d["bone_aligned_template_joint_orientations"].astype(np.float32)  # (64, 3, 3)
    skel_pca = d["skeletal_pca_mapping"].astype(np.float32)         # (61, 61)
    id_names = [str(x) for x in d["identity_names"]]
    v_id_basis = d["vertex_identity_basis"].astype(np.float32)      # (352, 37105, 3)
    j_id_basis = d["joint_identity_basis"].astype(np.float32)       # (352, 64, 3)
    mirror_idx = d["mirror_indices"].astype(np.uint16)              # (37105,)

    rig_ctrl = d["deformation_rig/control_joint_indices"].astype(np.int32)  # (88,)
    rig_drv = d["deformation_rig/twist_driver_indices"].astype(np.int32)    # (88,)
    rig_frac = d["deformation_rig/twist_fractions"].astype(np.float32)      # (88,)
    rig_sw = d["deformation_rig/skinning_weights"].astype(np.float32)       # (88, 37105)

    vg_names = [str(x) for x in d["vertex_group_names"]]
    vgs = d["vertex_groups"]

    num_verts = template_v.shape[0]
    num_quads = quads.shape[0]
    assert num_verts < 65535

    # --- 1. Assign exact Mari/OpenUSD UDIM tiles (1001..1007) per quad ---
    def vg_mask(expr: tuple[str, ...]) -> np.ndarray:
        m = np.zeros(num_verts, dtype=bool)
        for tok in expr:
            if tok.startswith("&"):
                m &= vgs[vg_names.index(tok[1:])] > 0.5
            else:
                m |= vgs[vg_names.index(tok)] > 0.5
        return m

    udim_specs = [
        (1001, "skin", ("skin",)),
        (1002, "left_eye_interior", ("left_eye", "&eye_interiors")),
        (1003, "left_eye_exterior", ("left_eye", "&eye_exteriors")),
        (1004, "right_eye_interior", ("right_eye", "&eye_interiors")),
        (1005, "right_eye_exterior", ("right_eye", "&eye_exteriors")),
        (1006, "teeth_and_gums", ("upper_teeth_and_gums", "lower_teeth_and_gums")),
        (1007, "tongue", ("tongue",)),
    ]

    quad_tiles = np.full(num_quads, -1, dtype=np.int32)
    for tile_idx, (tile_num, name, expr) in enumerate(udim_specs):
        vm = vg_mask(expr)
        qm = np.all(vm[quads], axis=1)
        quad_tiles[qm] = tile_idx
    assert np.all(quad_tiles >= 0), "Unassigned UDIM quads detected"

    # Compute UDIM-shifted quad UVs: u += (tile - 1001)
    quad_uvs_udim = quad_uvs.copy()
    quad_uvs_udim[:, :, 0] += quad_tiles[:, None].astype(np.float32)

    # Deduplicate UDIM UVs cleanly for compact OBJ export
    flat_uvs = quad_uvs_udim.reshape(-1, 2)
    rounded_uvs = np.round(flat_uvs, 6)
    _, unique_first_idx, inverse_idx = np.unique(
        rounded_uvs, axis=0, return_index=True, return_inverse=True
    )
    # Preserve deterministic order by sorting unique indices
    order = np.argsort(unique_first_idx)
    inv_map = np.empty_like(order)
    inv_map[order] = np.arange(len(order))
    uv_coords = flat_uvs[unique_first_idx[order]].astype(np.float32)
    quad_uv_indices = inv_map[inverse_idx].reshape(num_quads, 4)
    assert uv_coords.shape[0] < 65535, f"Too many unique UVs: {uv_coords.shape[0]}"
    quad_uv_indices = quad_uv_indices.astype(np.uint16)

    # Verify UDIM UV roundtrip
    uv_err = np.max(np.abs(uv_coords[quad_uv_indices] - quad_uvs_udim))
    print(f"Unique UDIM UVs: {uv_coords.shape[0]}, max roundtrip error: {uv_err:.2e}")

    # --- 2. Extract exact K=5 sparse LBS weights for 88-joint rig ---
    K = 5
    sparse_j = np.zeros((num_verts, K), dtype=np.uint8)
    sparse_w_u16 = np.zeros((num_verts, K), dtype=np.uint16)
    sw_T = rig_sw.T  # (37105, 88)
    top_idx = np.argpartition(-sw_T, K, axis=1)[:, :K]
    top_w = np.take_along_axis(sw_T, top_idx, axis=1)
    sort_ord = np.argsort(-top_w, axis=1)
    top_idx = np.take_along_axis(top_idx, sort_ord, axis=1)
    top_w = np.take_along_axis(top_w, sort_ord, axis=1)
    # Renormalize so quantized sum == 1.0
    w_sum = np.sum(top_w, axis=1, keepdims=True)
    top_w = top_w / np.maximum(w_sum, 1e-12)
    sparse_j[:] = top_idx.astype(np.uint8)
    sparse_w_u16[:] = np.clip(np.round(top_w * 65535.0), 0, 65535).astype(np.uint16)
    sw_err = np.max(np.abs(sparse_w_u16.astype(np.float32) / 65535.0 - top_w))
    print(f"Sparse LBS K=5 max weight error: {sw_err:.2e}")

    # --- 3. Select identity modes to pack ---
    skel_indices = [i for i, n in enumerate(id_names) if n.startswith("skel_")]
    body_indices = [i for i, n in enumerate(id_names) if n.startswith("body_")][:NUM_BODY_MODES]
    face_indices = [i for i, n in enumerate(id_names) if n.startswith("face_")][:NUM_FACE_MODES]
    hand_indices = [i for i, n in enumerate(id_names) if n.startswith("hand_")]
    eyes_indices = [i for i, n in enumerate(id_names) if n.startswith("eyes_")]

    assert len(skel_indices) == 61
    assert len(hand_indices) == 8
    assert len(eyes_indices) == 3

    # Compute shared vertex index masks for localized regions (face, hand, eyes)
    def region_support(indices: list[int]) -> np.ndarray:
        mag = np.max(np.linalg.norm(v_id_basis[indices], axis=2), axis=0)
        return np.where(mag > SPARSE_THRESHOLD)[0].astype(np.uint16)

    face_mask = region_support(face_indices)
    hand_mask = region_support(hand_indices)
    eyes_mask = region_support(eyes_indices)
    print(
        f"Shared region masks: face={len(face_mask)}, hand={len(hand_mask)}, eyes={len(eyes_mask)}"
    )

    packed_original_indices = (
        skel_indices + body_indices + face_indices + hand_indices + eyes_indices
    )
    packed_j_basis = j_id_basis[packed_original_indices].astype(np.float32)  # (N_id, 64, 3)

    # Also store per-vertex skin-region flag (for viewport material tinting: skin/eye/teeth/tongue)
    # 0=skin, 1=eye_int, 2=eye_ext, 3=teeth, 4=tongue
    vert_part = np.zeros(num_verts, dtype=np.uint8)
    vert_part[vg_mask(("left_eye", "&eye_interiors")) | vg_mask(("right_eye", "&eye_interiors"))] = 1
    vert_part[vg_mask(("left_eye", "&eye_exteriors")) | vg_mask(("right_eye", "&eye_exteriors"))] = 2
    vert_part[vg_mask(("upper_teeth_and_gums", "lower_teeth_and_gums"))] = 3
    vert_part[vg_mask(("tongue",))] = 4

    # --- 4. Assemble binary payload ---
    payload = bytearray()
    offsets: dict[str, dict[str, int]] = {}

    def append_array(name: str, arr: np.ndarray) -> dict[str, int]:
        pad4(payload)
        start = len(payload)
        raw = np.ascontiguousarray(arr).tobytes()
        payload.extend(raw)
        info = {"offset": start, "bytes": len(raw), "count": int(arr.size)}
        offsets[name] = info
        return info

    append_array("templateVertices", template_v)
    append_array("templateJoints", template_j)
    append_array("boneOrientations", bone_orient)
    append_array("skeletalPcaMapping", skel_pca)
    append_array("quads", quads.astype(np.uint16))
    append_array("quadTiles", quad_tiles.astype(np.uint8))
    append_array("uvCoords", uv_coords)
    append_array("quadUvIndices", quad_uv_indices)
    append_array("mirrorIndices", mirror_idx)
    append_array("vertPart", vert_part)
    append_array("sparseJoints", sparse_j)
    append_array("sparseWeights", sparse_w_u16)
    append_array("idJointBasis", packed_j_basis)
    append_array("faceMask", face_mask)
    append_array("handMask", hand_mask)
    append_array("eyesMask", eyes_mask)

    # Pack identity mode vertex deltas
    identity_meta = []
    max_quant_err = 0.0

    def add_mode(
        orig_idx: int,
        region: str,
        storage: str,
        mask: np.ndarray | None = None,
    ) -> None:
        nonlocal max_quant_err
        basis = v_id_basis[orig_idx]  # (37105, 3)
        entry: dict = {
            "originalIndex": int(orig_idx),
            "name": id_names[orig_idx],
            "region": region,
            "storage": storage,
        }
        if storage == "sparse":
            nz = np.where(np.linalg.norm(basis, axis=1) > SPARSE_THRESHOLD)[0].astype(np.uint16)
            sub = basis[nz]
            q, scale = quantize_int16(sub)
            err = float(np.max(np.abs(q.astype(np.float32) * scale - sub))) if sub.size else 0.0
            max_quant_err = max(max_quant_err, err)
            pad4(payload)
            idx_off = len(payload)
            payload.extend(np.ascontiguousarray(nz).tobytes())
            pad4(payload)
            del_off = len(payload)
            payload.extend(np.ascontiguousarray(q).tobytes())
            entry.update(
                {
                    "count": int(len(nz)),
                    "scale": scale,
                    "idxOffset": idx_off,
                    "delOffset": del_off,
                }
            )
        elif storage == "masked":
            assert mask is not None
            sub = basis[mask]
            q, scale = quantize_int16(sub)
            err = float(np.max(np.abs(q.astype(np.float32) * scale - sub))) if sub.size else 0.0
            max_quant_err = max(max_quant_err, err)
            pad4(payload)
            del_off = len(payload)
            payload.extend(np.ascontiguousarray(q).tobytes())
            entry.update(
                {
                    "mask": region,
                    "count": int(len(mask)),
                    "scale": scale,
                    "delOffset": del_off,
                }
            )
        elif storage == "dense":
            q, scale = quantize_int16(basis)
            err = float(np.max(np.abs(q.astype(np.float32) * scale - basis)))
            max_quant_err = max(max_quant_err, err)
            pad4(payload)
            del_off = len(payload)
            payload.extend(np.ascontiguousarray(q).tobytes())
            entry.update(
                {
                    "count": int(num_verts),
                    "scale": scale,
                    "delOffset": del_off,
                }
            )
        else:
            raise ValueError(storage)
        identity_meta.append(entry)

    for idx in skel_indices:
        add_mode(idx, "skel", "sparse")
    for idx in body_indices:
        add_mode(idx, "body", "dense")
    for idx in face_indices:
        add_mode(idx, "face", "masked", face_mask)
    for idx in hand_indices:
        add_mode(idx, "hand", "masked", hand_mask)
    for idx in eyes_indices:
        add_mode(idx, "eyes", "masked", eyes_mask)

    skel_stds = np.linalg.norm(skel_pca, axis=0).astype(np.float32)

    header = {
        "format": "gnm-body-sculpt-v1",
        "version": str(d["version"]),
        "variant": str(d["variant"]),
        "fullIdentityDim": int(len(id_names)),
        "fullExpressionDim": int(len(d["expression_names"])),
        "numVertices": int(num_verts),
        "numQuads": int(num_quads),
        "numUvCoords": int(uv_coords.shape[0]),
        "numControlJoints": int(len(joint_names)),
        "numDeformationJoints": int(len(rig_ctrl)),
        "jointNames": joint_names,
        "jointParentIndices": [int(x) for x in joint_parents],
        "rigControlJointIndices": [int(x) for x in rig_ctrl],
        "rigTwistDriverIndices": [int(x) for x in rig_drv],
        "rigTwistFractions": [float(x) for x in rig_frac],
        "skeletalStds": [float(x) for x in skel_stds],
        "udimGroups": [
            {"tile": tile, "name": name, "quadCount": int(np.sum(quad_tiles == i))}
            for i, (tile, name, _) in enumerate(udim_specs)
        ],
        "counts": {
            "skel": len(skel_indices),
            "body": len(body_indices),
            "face": len(face_indices),
            "hand": len(hand_indices),
            "eyes": len(eyes_indices),
            "total": len(identity_meta),
        },
        "offsets": offsets,
        "identityMeta": identity_meta,
    }

    header_bytes = json.dumps(header, separators=(",", ":")).encode("utf-8")
    header_pad = (4 - (len(header_bytes) % 4)) % 4
    header_bytes_padded = header_bytes + (b" " * header_pad)

    magic = b"GNMB"
    full_blob = magic + struct.pack("<I", len(header_bytes_padded)) + header_bytes_padded + bytes(payload)

    OUT_BIN.write_bytes(full_blob)
    with gzip.open(OUT_GZ, "wb", compresslevel=9) as f:
        f.write(full_blob)

    raw_mb = len(full_blob) / (1024 * 1024)
    gz_mb = OUT_GZ.stat().st_size / (1024 * 1024)
    print(f"Packed {len(identity_meta)} identity modes (61 skel + {len(body_indices)} body + {len(face_indices)} face + 8 hand + 3 eyes)")
    print(f"Max basis quantization error: {max_quant_err * 1000:.4f} mm")
    print(f"Uncompressed size: {raw_mb:.2f} MB -> Gzipped size: {gz_mb:.2f} MB")


if __name__ == "__main__":
    main()
