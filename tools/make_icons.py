"""Generate app icons: a silver quarter on a dark rounded field.

Rendered at 8x and downsampled for clean antialiased edges.
Run: python3 tools/make_icons.py
"""
from PIL import Image, ImageDraw, ImageFont
import math
import os

SS = 8  # supersample factor
BG = (13, 17, 23, 255)          # #0d1117 — matches the app's dark theme
OUT = os.path.join(os.path.dirname(__file__), "..", "icons")


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(len(a)))


def draw_coin(size):
    px = size * SS
    img = Image.new("RGBA", (px, px), BG)
    d = ImageDraw.Draw(img)

    cx = cy = px / 2
    r = px * 0.40

    # Metallic body: concentric rings shading from a highlight offset up-left.
    hx, hy = cx - r * 0.34, cy - r * 0.36
    light = (255, 255, 255)
    mid = (200, 206, 214)
    dark = (108, 117, 128)
    steps = 260
    for i in range(steps, 0, -1):
        t = i / steps
        rad = r * t
        # distance from the highlight point to this ring, normalized
        dist = math.hypot(cx - hx, cy - hy) + rad
        f = min(1.0, dist / (r * 2.0))
        color = lerp(light, mid, min(1.0, f * 1.6)) if f < 0.55 else lerp(mid, dark, (f - 0.55) / 0.45)
        d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=color + (255,))

    # Milled edge
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(96, 105, 116, 255), width=int(px * 0.008))
    # Inner rim
    ir = r * 0.88
    d.ellipse([cx - ir, cy - ir, cx + ir, cy + ir], outline=(255, 255, 255, 110), width=max(1, int(px * 0.005)))
    ir2 = r * 0.84
    d.ellipse([cx - ir2, cy - ir2, cx + ir2, cy + ir2], outline=(104, 113, 124, 130), width=max(1, int(px * 0.005)))

    # Engraved "25c" mark, set in a real typeface so it stays crisp.
    ink = (94, 103, 115, 240)
    label = "25\u00a2"
    font = None
    for candidate in ("/System/Library/Fonts/SFNS.ttf",
                      "/System/Library/Fonts/HelveticaNeue.ttc",
                      "/System/Library/Fonts/Helvetica.ttc"):
        try:
            font = ImageFont.truetype(candidate, int(r * 0.86))
            break
        except OSError:
            continue
    if font is None:
        raise SystemExit("no usable system font found")

    box = d.textbbox((0, 0), label, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    d.text((cx - tw / 2 - box[0], cy - th / 2 - box[1]), label, font=font, fill=ink)

    return img.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    for size in (180, 192, 512):
        path = os.path.join(OUT, f"icon-{size}.png")
        draw_coin(size).save(path, "PNG", optimize=True)
        print("wrote", os.path.relpath(path), os.path.getsize(path), "bytes")


if __name__ == "__main__":
    main()
