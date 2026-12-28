import asyncio
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "samples"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICES = [
    ("ava", ["en-US-AvaMultilingualNeural", "en-US-AvaNeural"], "-2%", "+0Hz"),
    ("emma", ["en-US-EmmaMultilingualNeural", "en-US-EmmaNeural"], "-2%", "+0Hz"),
    ("ana", ["en-US-AnaNeural"], "-4%", "+0Hz"),
    ("hollie", ["en-GB-LibbyNeural", "en-GB-SoniaNeural", "en-GB-HollieNeural"], "-3%", "+0Hz"),
    ("andrew", ["en-US-AndrewMultilingualNeural", "en-US-AndrewNeural"], "-2%", "+0Hz"),
    ("roger", ["en-US-RogerNeural", "en-US-BrianMultilingualNeural"], "-2%", "+0Hz"),
]

LINE_A = "Woohoo! Kick! I can kick the ball! Now it's your turn! Say: kick!"
LINE_B = "Hey super hero! What can you do? Can you jump? Yay! I can jump!"


async def synth_with_fallback(sem: asyncio.Semaphore, key: str, voices: list[str], rate: str, pitch: str, text: str):
    out = OUT_DIR / f"{key}.mp3"
    async with sem:
        for voice in voices:
            for attempt in range(2):
                try:
                    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                    await comm.save(str(out))
                    if out.exists() and out.stat().st_size > 1000:
                        print(f"OK {key} -> {voice} ({out.stat().st_size / 1024:.1f} KB)")
                        return
                except Exception as exc:
                    print(f"Retry {key} ({voice}): {exc}")
                    await asyncio.sleep(0.8)
        raise RuntimeError(f"All fallback voices failed for {key}")


async def main():
    sem = asyncio.Semaphore(3)
    tasks = []
    for vid, voices, rate, pitch in VOICES:
        tasks.append(synth_with_fallback(sem, f"{vid}_a", voices, rate, pitch, LINE_A))
        tasks.append(synth_with_fallback(sem, f"{vid}_b", voices, rate, pitch, LINE_B))
    await asyncio.gather(*tasks)
    total = sum(f.stat().st_size for f in OUT_DIR.glob("*.mp3"))
    print(f"Generated {len(tasks)} voice audition samples ({total / 1024:.1f} KB total)")


if __name__ == "__main__":
    asyncio.run(main())
