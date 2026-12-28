from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def draw_icon(size: int) -> Image.Image:
    # Render at 2x for smooth antialiasing
    s = size * 2
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Warm sunny rounded background
    margin = int(s * 0.0)
    radius = int(s * 0.22)
    draw.rounded_rectangle([margin, margin, s - margin, s - margin], radius=radius, fill=(255, 214, 112, 255))

    # Inner softer glow circle
    draw.ellipse([int(s * 0.08), int(s * 0.06), int(s * 0.92), int(s * 0.90)], fill=(255, 236, 173, 255))

    # Rainbow arcs
    cx, cy = s // 2, int(s * 0.64)
    colors = [
        (255, 107, 107, 255),
        (255, 184, 77, 255),
        (107, 203, 119, 255),
        (77, 150, 255, 255),
    ]
    radii = [int(s * 0.34), int(s * 0.27), int(s * 0.20), int(s * 0.13)]
    width = max(4, int(s * 0.065))
    for r, col in zip(radii, colors):
        bbox = [cx - r, cy - r, cx + r, cy + r]
        draw.arc(bbox, start=180, end=360, fill=col, width=width)

    # Fluffy white clouds
    cloud_circles = [
        (0.22, 0.66, 0.09), (0.30, 0.64, 0.075), (0.16, 0.68, 0.065),
        (0.78, 0.66, 0.09), (0.70, 0.64, 0.075), (0.84, 0.68, 0.065),
    ]
    for fx, fy, fr in cloud_circles:
        x, y, r = int(s * fx), int(s * fy), int(s * fr)
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))

    # Cute smiling buddy face
    bx, by, br = s // 2, int(s * 0.70), int(s * 0.14)
    draw.ellipse([bx - br, by - br, bx + br, by + br], fill=(255, 255, 255, 255), outline=(255, 140, 66, 255), width=max(4, int(s * 0.018)))

    # Eyes
    er = max(3, int(s * 0.018))
    draw.ellipse([bx - int(br * 0.36) - er, by - int(br * 0.16) - er, bx - int(br * 0.36) + er, by - int(br * 0.16) + er], fill=(45, 42, 50, 255))
    draw.ellipse([bx + int(br * 0.36) - er, by - int(br * 0.16) - er, bx + int(br * 0.36) + er, by - int(br * 0.16) + er], fill=(45, 42, 50, 255))

    # Blush cheeks
    crx, cry = int(br * 0.17), int(br * 0.11)
    draw.ellipse([bx - int(br * 0.56) - crx, by + int(br * 0.08) - cry, bx - int(br * 0.56) + crx, by + int(br * 0.08) + cry], fill=(255, 158, 181, 210))
    draw.ellipse([bx + int(br * 0.56) - crx, by + int(br * 0.08) - cry, bx + int(br * 0.56) + crx, by + int(br * 0.08) + cry], fill=(255, 158, 181, 210))

    # Smile arc
    sr = int(br * 0.38)
    draw.arc([bx - sr, by - int(sr * 0.3), bx + sr, by + int(sr * 1.1)], start=20, end=160, fill=(45, 42, 50, 255), width=max(3, int(s * 0.014)))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main():
    targets = [
        ("apple-touch-icon.png", 180),
        ("icon-192.png", 192),
        ("icon-512.png", 512),
    ]
    for filename, sz in targets:
        im = draw_icon(sz)
        im.save(OUT_DIR / filename, format="PNG")
        print(f"Generated {filename} ({sz}x{sz})")


if __name__ == "__main__":
    main()
