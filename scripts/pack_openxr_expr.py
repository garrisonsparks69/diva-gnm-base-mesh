#!/usr/bin/env python3
"""
Pack Google GNM Body v4 OpenXR 68-channel facial expression blendshapes
(projected via regularized least squares from gnm_openxr_head.npz ->
gnm_head.npz -> gnm_body.npz) into a compact lazy-loaded binary bundle
(public/assets/gnm_openxr_expr.bin.gz).

Also embeds the exact [68, 383] openxr2pca float32 projection matrix so
exported GNM Native JSON takes include exact 383-dim GNM expression vectors.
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
    W = np.linalg.solve(G, P @ O.T).T.astype(np.float32)  # (68, 383)

    # Project onto GNM Body's 37,105-vertex expression basis
    B_expr = b["expression_basis"].reshape(383, -1).astype(np.float64)
    body_oxr = (W.astype(np.float64) @ B_expr).reshape(68, 37105, 3).astype(np.float32)

    payload = bytearray()
    pad4(payload)
    w_offset = len(payload)
    payload.extend(np.ascontiguousarray(W).tobytes())

    shapes_meta = []
    max_q_err = 0.0
    total_nz = 0

    for k, name in enumerate(expr_names):
        basis = body_oxr[k]
        mags = np.linalg.norm(basis, axis=1)
        nz = np.where(mags > SPARSE_THRESH)[0].astype(np.uint16)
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

        shapes_meta.append(
            {
                "name": name,
                "count": int(len(nz)),
                "scale": scale,
                "idxOffset": idx_off,
                "delOffset": del_off,
            }
        )

    header = {
        "format": "gnm-openxr-expr-v1",
        "numVertices": 37105,
        "numExpressions": len(expr_names),
        "pcaDim": 383,
        "openxr2pcaOffset": w_offset,
        "expressionNames": expr_names,
        "shapes": shapes_meta,
    }
    header_bytes = json.dumps(header, separators=(",", ":")).encode("utf-8")
    header_pad = (4 - (len(header_bytes) % 4)) % 4
    header_bytes_padded = header_bytes + (b" " * header_pad)

    magic = b"GNME"
    blob = magic + struct.pack("<I", len(header_bytes_padded)) + header_bytes_padded + bytes(payload)

    OUT_GZ.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(OUT_GZ, "wb", compresslevel=9) as f:
        f.write(blob)

    print(f"Packed {len(expr_names)} OpenXR facial expressions (total_nz={total_nz})")
    print(f"Max quantization error: {max_q_err * 1000:.4f} mm")
    print(f"Uncompressed: {len(blob) / 1048576:.2f} MB -> Gzipped: {OUT_GZ.stat().st_size / 1048576:.2f} MB")


if __name__ == "__main__":
    main()
