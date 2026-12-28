from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "art"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def build_animated_webp_from_2x2(
    src: Path,
    dest_name: str,
    frame_duration_ms: int = 240,
    size: int = 360,
    indices: list[int] | None = None,
):
    """
    Slices a borderless 2x2 4-frame cartoon sequence sheet into aligned square frames
    and encodes a hardware-accelerated looping Animated WebP (supported natively on iOS 14+,
    Android, and Windows browsers with zero React re-render cost).
    """
    im = Image.open(src).convert("RGB")
    w, h = im.size
    hw, hh = w // 2, h // 2
    px = int(hw * 0.03)
    py = int(hh * 0.03)

    boxes = [
        (px, py, hw - px, hh - py),          # 0: Top-Left
        (hw + px, py, w - px, hh - py),      # 1: Top-Right
        (px, hh + py, hw - px, h - py),      # 2: Bottom-Left
        (hw + px, hh + py, w - px, h - py),  # 3: Bottom-Right
    ]

    frames: list[Image.Image] = []
    for box in boxes:
        crop = im.crop(box)
        cw, ch = crop.size
        side = min(cw, ch)
        l = (cw - side) // 2
        t = (ch - side) // 2
        sq = crop.crop((l, t, l + side, t + side)).resize((size, size), Image.Resampling.LANCZOS)
        frames.append(sq)

    seq = [frames[i] for i in indices] if indices else frames

    out_path = OUT_DIR / f"{dest_name}.webp"
    seq[0].save(
        out_path,
        format="WEBP",
        save_all=True,
        append_images=seq[1:],
        duration=frame_duration_ms,
        loop=0,
        quality=82,
        method=4,
    )
    print(f"Saved Animated WebP: {out_path.name} ({len(seq)} frames @ {frame_duration_ms}ms, {out_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    import sys
    # Usage: python scripts/make_anim_card.py <src_jpg> <dest_name> [duration_ms] [comma_indices]
    if len(sys.argv) >= 3:
        src_p = Path(sys.argv[1])
        dest = sys.argv[2]
        dur = int(sys.argv[3]) if len(sys.argv) >= 4 else 240
        idxs = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) >= 5 and sys.argv[4] != "false" else None
        build_animated_webp_from_2x2(src_p, dest, frame_duration_ms=dur, indices=idxs)
