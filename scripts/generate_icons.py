from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def draw_paw_shield_icon(size: int) -> Image.Image:
    s = size * 2
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Rescue Patrol Blue-Red Hero Shield Background
    radius = int(s * 0.22)
    draw.rounded_rectangle([0, 0, s, s], radius=radius, fill=(37, 99, 235, 255))

    # Red heroic top arc & gold trim
    draw.pieslice([-int(s * 0.1), -int(s * 0.2), int(s * 1.1), int(s * 0.65)], start=0, end=180, fill=(239, 68, 68, 255))

    # Golden shield polygon
    shield = [
        (s * 0.50, s * 0.12),
        (s * 0.84, s * 0.24),
        (s * 0.78, s * 0.66),
        (s * 0.50, s * 0.88),
        (s * 0.22, s * 0.66),
        (s * 0.16, s * 0.24),
    ]
    draw.polygon(shield, fill=(250, 204, 21, 255), outline=(255, 255, 255, 255), width=max(6, int(s * 0.025)))

    inner = [
        (s * 0.50, s * 0.18),
        (s * 0.78, s * 0.28),
        (s * 0.73, s * 0.63),
        (s * 0.50, s * 0.82),
        (s * 0.27, s * 0.63),
        (s * 0.22, s * 0.28),
    ]
    draw.polygon(inner, fill=(29, 78, 216, 255))

    # Crisp White Rescue Paw Print inside Shield!
    # Main pad
    cx, cy = int(s * 0.50), int(s * 0.58)
    prx, pry = int(s * 0.13), int(s * 0.105)
    draw.ellipse([cx - prx, cy - pry, cx + prx, cy + pry], fill=(255, 255, 255, 255))
    # 4 toe beans
    toes = [
        (0.35, 0.44, 0.055),
        (0.45, 0.37, 0.058),
        (0.55, 0.37, 0.058),
        (0.65, 0.44, 0.055),
    ]
    for tx, ty, tr in toes:
        x, y, r = int(s * tx), int(s * ty), int(s * tr)
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main():
    for filename, sz in [("apple-touch-icon.png", 180), ("icon-192.png", 192), ("icon-512.png", 512)]:
        im = draw_paw_shield_icon(sz)
        im.save(OUT_DIR / filename, format="PNG")
        print(f"Generated Rescue Paw icon: {filename} ({sz}x{sz})")


if __name__ == "__main__":
    main()
