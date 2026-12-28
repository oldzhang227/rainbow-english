from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "art"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def remove_white_bg_floodfill(im: Image.Image, threshold: int = 242) -> Image.Image:
    """
    Flood-fills from all 4 image edges to remove the solid white backdrop
    WITHOUT erasing white fur (like Fire Pup's Dalmatian fur) inside the character!
    """
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    bg = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def is_near_white(r: int, g: int, b: int) -> bool:
        return r >= threshold and g >= threshold and b >= threshold

    # Seed all border pixels
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_near_white(r, g, b):
                visited[y][x] = True
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_near_white(r, g, b):
                    visited[y][x] = True
                    bg[y][x] = True
                    q.append((x, y))

    # BFS flood fill across connected near-white backdrop
    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                visited[ny][nx] = True
                r, g, b, _ = px[nx, ny]
                if is_near_white(r, g, b):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    # Build clean alpha mask with subtle edge anti-aliasing
    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                apx[x, y] = 0
            else:
                # Feather 1-pixel fringe bordering transparent background
                r, g, b, _ = px[x, y]
                if r > 225 and g > 225 and b > 225:
                    neighbors_bg = sum(
                        1
                        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                        if 0 <= nx < w and 0 <= ny < h and bg[ny][nx]
                    )
                    if neighbors_bg >= 2:
                        apx[x, y] = 90

    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.6))
    rgba.putalpha(alpha)

    # Crop tightly around character with 4% breathing padding, centered in square canvas
    bbox = rgba.getbbox()
    if bbox:
        cropped = rgba.crop(bbox)
        cw, ch = cropped.size
        side = int(max(cw, ch) * 1.08)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(cropped, ((side - cw) // 2, (side - ch) // 2), cropped)
        return canvas
    return rgba


def process_hero(src: Path, dest_name: str):
    im = Image.open(src)
    cutout = remove_white_bg_floodfill(im, threshold=240)
    cutout = cutout.resize((512, 512), Image.Resampling.LANCZOS)
    out = OUT_DIR / f"{dest_name}.webp"
    cutout.save(out, format="WEBP", quality=88, method=6)
    print(f"Hero cutout saved: {out.name} ({out.stat().st_size / 1024:.1f} KB)")


def process_card(src: Path, dest_name: str):
    im = Image.open(src).convert("RGB")
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    im = im.crop((left, top, left + side, top + side))
    im = im.resize((384, 384), Image.Resampling.LANCZOS)
    out = OUT_DIR / f"{dest_name}.webp"
    im.save(out, format="WEBP", quality=84, method=6)
    print(f"Card saved: {out.name} ({out.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    import sys
    # Usage: python scripts/process_art.py hero <src> <dest_name> | card <src> <dest_name>
    if len(sys.argv) == 4:
        mode, src_str, dest = sys.argv[1], sys.argv[2], sys.argv[3]
        if mode == "hero":
            process_hero(Path(src_str), dest)
        elif mode == "card":
            process_card(Path(src_str), dest)
