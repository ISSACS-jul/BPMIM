#!/usr/bin/env python3
"""Elimina el fondo gris de las esquinas de src-tauri/icons/icon.png
dejando transparencia real y regenera los PNG e ICO de Tauri."""

from collections import deque
from pathlib import Path
import sys

try:
    from PIL import Image
except ImportError:
    print("Falta Pillow. Instálalo con: pip install pillow")
    sys.exit(1)


def color_dist_sq(c1, c2):
    return (c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2


def remove_corner_background(img: Image.Image, tolerance: int = 38) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    # Si las esquinas ya son transparentes, no hacemos nada
    if all(pixels[x, y][3] == 0 for x, y in corners):
        print("Las esquinas de icon.png ya son transparentes.")
        return rgba

    # Color de referencia tomado de la esquina superior izquierda
    bg_ref = pixels[0, 0][:3]
    tol_sq = tolerance * tolerance
    visited = bytearray(w * h)
    queue = deque()

    for cx, cy in corners:
        if pixels[cx, cy][3] > 0 and color_dist_sq(pixels[cx, cy][:3], bg_ref) <= tol_sq:
            idx = cy * w + cx
            visited[idx] = 1
            queue.append((cx, cy))

    while queue:
        x, y = queue.popleft()
        r, g, b, _ = pixels[x, y]
        pixels[x, y] = (r, g, b, 0)

        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    pr, pg, pb, pa = pixels[nx, ny]
                    if pa > 0 and color_dist_sq((pr, pg, pb), bg_ref) <= tol_sq:
                        visited[idx] = 1
                        queue.append((nx, ny))

    return rgba


def main():
    icons_dir = Path("src-tauri/icons")
    src_icon = icons_dir / "icon.png"
    if not src_icon.exists():
        print(f"No se encontró {src_icon}")
        sys.exit(1)

    orig = Image.open(src_icon)
    cleaned = remove_corner_background(orig)

    # Guardar icon.png y todos los tamaños requeridos por Tauri (Linux y Windows)
    cleaned.save(icons_dir / "icon.png", format="PNG")
    for filename, size in [
        ("32x32.png", (32, 32)),
        ("128x128.png", (128, 128)),
        ("128x128@2x.png", (256, 256)),
    ]:
        resized = cleaned.resize(size, Image.Resampling.LANCZOS)
        resized.save(icons_dir / filename, format="PNG")

    cleaned.save(
        icons_dir / "icon.ico",
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print("Iconos actualizados con fondo transparente en src-tauri/icons/ (PNG RGBA + ICO).")


if __name__ == "__main__":
    main()
