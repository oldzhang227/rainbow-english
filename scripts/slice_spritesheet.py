from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def remove_white_bg(im: Image.Image, threshold: int = 238) -> Image.Image:
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    bg = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def is_bg(r: int, g: int, b: int) -> bool:
        return r >= threshold and g >= threshold and b >= threshold

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                visited[y][x] = True
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg(r, g, b):
                    visited[y][x] = True
                    bg[y][x] = True
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                visited[ny][nx] = True
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                apx[x, y] = 0
            else:
                r, g, b, _ = px[x, y]
                if r > 220 and g > 220 and b > 220:
                    neighbors_bg = sum(
                        1
                        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                        if 0 <= nx < w and 0 <= ny < h and bg[ny][nx]
                    )
                    if neighbors_bg >= 2:
                        apx[x, y] = 85

    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.5))
    rgba.putalpha(alpha)
    return rgba


def normalize_frame(frame: Image.Image, frame_size: int = 384, bottom_pad: int = 16) -> Image.Image:
    """
    Crops tight around character alpha bbox, scales uniformly to fit inside frame_size,
    and anchors feet cleanly to the bottom-center so animation frames never jitter!
    """
    bbox = frame.getbbox()
    if not bbox:
        return Image.new("RGBA", (frame_size, frame_size), (0, 0, 0, 0))
    cropped = frame.crop(bbox)
    cw, ch = cropped.size
    max_inner = frame_size - bottom_pad * 2
    scale = min(max_inner / max(1, cw), max_inner / max(1, ch))
    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (frame_size, frame_size), (0, 0, 0, 0))
    paste_x = (frame_size - nw) // 2
    paste_y = frame_size - bottom_pad - nh
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas


def slice_2x2_to_frames(src: Path, prefix: str, frame_names: list[str], frame_size: int = 384):
    im = Image.open(src).convert("RGB")
    w, h = im.size
    hw, hh = w // 2, h // 2
    # Slight 2% inner trim to remove any faint edge artifacts between quadrants
    pad_x, pad_y = int(hw * 0.02), int(hh * 0.02)
    boxes = [
        (pad_x, pad_y, hw - pad_x, hh - pad_y),          # Top-left
        (hw + pad_x, pad_y, w - pad_x, hh - pad_y),      # Top-right
        (pad_x, hh + pad_y, hw - pad_x, h - pad_y),      # Bottom-left
        (hw + pad_x, hh + pad_y, w - pad_x, h - pad_y),  # Bottom-right
    ]

    for box, name in zip(boxes, frame_names):
        quad = im.crop(box)
        cutout = remove_white_bg(quad)
        norm = normalize_frame(cutout, frame_size=frame_size)
        out_path = OUT_DIR / f"{prefix}_{name}.webp"
        norm.save(out_path, format="WEBP", quality=88, method=6)
        print(f"Saved sprite frame: {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    import sys
    # Usage: python scripts/slice_spritesheet.py <src_jpg> <prefix> <name1,name2,name3,name4>
    if len(sys.argv) == 4:
        slice_2x2_to_frames(Path(sys.argv[1]), sys.argv[2], sys.argv[3].split(","))
