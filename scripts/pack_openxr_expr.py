#!/usr/bin/env python3
"""
Pack Google GNM Body v4 OpenXR 68-channel facial expression blendshapes
(with per-channel peak attenuation recovery so brows, blinks, sneers, and
cheek puffs match raw gnm_openxr_head.npz displacement amplitude) plus GNM's
pupils_000 dilation shape and exact [68, 383] openxr2pca matrix into
public/assets/gnm_openxr_expr.bin.gz.
"""

from __future__ import annotations

import gzip
import json
import struct
from pathlib import Path
import numpy as np

RAW_DIR = Path("/home/antigravity/gnm-sculpt-creator/raw")
OUT_GZ = Path("/home/antigravity/gnm-sculpt-creator/public/assets/gnm_openxr_expr.bin.gz")
SPARSE_THRESH = 5e-5  # 0.05 mm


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
    h_pca = np.load(RAW_DIR / "gnm_head.npz", allow_pickle=False)
    h_oxr = np.load(RAW_DIR / "gnm_openxr_head.npz", allow_pickle=False)
    b = np.load(RAW_DIR / "gnm_body.npz", allow_pickle=False)

    expr_names = [str(x) for x in h_oxr["expression_names"]]
    assert len(expr_names) == 68

    # Regularized least squares: OpenXR (68) -> GNM PCA (383)
    P = h_pca["expression_basis"].reshape(383, -1).astype(np.float64)
    O = h_oxr["expression_basis"].reshape(68, -1).astype(np.float64)
    G = P @ P.T + 1e-4 * np.eye(383)
    W = np.linalg.solve(G, P @ O.T).T  # (68, 383)

    # Recover per-channel peak displacement lost during PCA projection (clamped [1.0, 1.85])
    recon = (W @ P).reshape(68, -1, 3)
    O3 = O.reshape(68, -1, 3)
    recovery_gains = np.ones(68, dtype=np.float64)
    for k in range(68):
        raw_max = float(np.linalg.norm(O3[k], axis=1).max())
        rec_max = float(np.linalg.norm(recon[k], axis=1).max())
        if rec_max > 1e-5 and raw_max > rec_max:
            recovery_gains[k] = min(1.85, max(1.0, raw_max / rec_max))

    W_boosted = (W * recovery_gains[:, None]).astype(np.float32)

    # Project onto GNM Body's 37,105-vertex expression basis
    B_expr = b["expression_basis"].reshape(383, -1).astype(np.float64)
    body_oxr = (W_boosted.astype(np.float64) @ B_expr).reshape(68, 37105, 3).astype(np.float32)

    payload = bytearray()
    pad4(payload)
    w_offset = len(payload)
    payload.extend(np.ascontiguousarray(W_boosted).tobytes())

    shapes_meta = []
    max_q_err = 0.0
    total_nz = 0

    def pack_sparse_shape(name: str, basis: np.ndarray, thresh: float = SPARSE_THRESH) -> dict:
        nonlocal max_q_err, total_nz
        mags = np.linalg.norm(basis, axis=1)
        nz = np.where(mags > thresh)[0].astype(np.uint16)
        sub = basis[nz]
        q, scale = quantize_int16(sub)
        if sub.size:
            err = float(np.max(np.abs(q.astype(np.float32) * scale - sub)))
            max_q_err = max(max_q_err, err)
        total_nz += len(nz)

        pad4(payload)
        idx_off = len(payload)
        payload.extend(np.ascontiguousarray(nz).tobytes())
        pad4(payload)
        del_off = len(payload)
        payload.extend(np.ascontiguousarray(q).tobytes())
        return {
            "name": name,
            "count": int(len(nz)),
            "scale": scale,
            "idxOffset": idx_off,
            "delOffset": del_off,
        }

    for k, name in enumerate(expr_names):
        shapes_meta.append(pack_sparse_shape(name, body_oxr[k]))

    # Also pack GNM Body's dedicated pupil dilation expression (pupils_000)
    body_expr_names = [str(x) for x in b["expression_names"]]
    pupil_idx = body_expr_names.index("pupils_000")
    pupil_meta = pack_sparse_shape("pupils_000", b["expression_basis"][pupil_idx].astype(np.float32), thresh=1e-5)

    header = {
        "format": "gnm-openxr-expr-v2",
        "numVertices": 37105,
        "numExpressions": len(expr_names),
        "pcaDim": 383,
        "openxr2pcaOffset": w_offset,
        "expressionNames": expr_names,
        "shapes": shapes_meta,
        "pupilShape": pupil_meta,
    }
    header_bytes = json.dumps(header, separators=(",", ":")).encode("utf-8")
    header_pad = (4 - (len(header_bytes) % 4)) % 4
    header_bytes_padded = header_bytes + (b" " * header_pad)

    magic = b"GNME"
    blob = magic + struct.pack("<I", len(header_bytes_padded)) + header_bytes_padded + bytes(payload)

    OUT_GZ.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(OUT_GZ, "wb", compresslevel=9) as f:
        f.write(blob)

    print(f"Packed 68 peak-recovered OpenXR expressions + pupils_000 (total_nz={total_nz})")
    for nm in ("outer_brow_raiser_l", "inner_brow_raiser_l", "eyes_closed_l", "cheek_puff_l", "tongue_out"):
        i = expr_names.index(nm)
        print(f"  {nm:22s}: gain={recovery_gains[i]:.2f}x, max_mm={shapes_meta[i]['scale']*32767*1000:.2f}")
    print(f"Max quantization error: {max_q_err * 1000:.4f} mm")
    print(f"Uncompressed: {len(blob) / 1048576:.2f} MB -> Gzipped: {OUT_GZ.stat().st_size / 1048576:.2f} MB")


if __name__ == "__main__":
    main()
