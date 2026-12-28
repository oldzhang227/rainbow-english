import asyncio
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "samples"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Steve (WOW English) theatrical British phrasing!
STEVE_LINE_A = "Hello! Hello! Look! Kick! I can kick the ball! Come on, say it with me! Kick! ... Brilliant! Well done!"
STEVE_LINE_B = "Wait a minute! Can you fly? Flap, flap, flap! Oh no! No, I can't fly! Ha ha! Now you try! Say: I can't fly!"

VOICES = [
    ("steve_ryan", ["en-GB-RyanNeural", "en-GB-ThomasNeural"], "-2%", "+2Hz", STEVE_LINE_A, STEVE_LINE_B),
    ("steve_william", ["en-AU-WilliamMultilingualNeural", "en-AU-WilliamNeural"], "-2%", "+2Hz", STEVE_LINE_A, STEVE_LINE_B),
    ("steve_oliver", ["en-GB-OliverNeural", "en-IE-ConnorNeural"], "-2%", "+2Hz", STEVE_LINE_A, STEVE_LINE_B),
]


async def synth_with_fallback(sem: asyncio.Semaphore, key: str, voices: list[str], rate: str, pitch: str, text: str):
    out = OUT_DIR / f"{key}.mp3"
    async with sem:
        for voice in voices:
            for _ in range(2):
                try:
                    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                    await comm.save(str(out))
                    if out.exists() and out.stat().st_size > 1000:
                        print(f"OK {key} -> {voice} ({out.stat().st_size / 1024:.1f} KB)")
                        return
                except Exception as exc:
                    print(f"Retry {key} ({voice}): {exc}")
                    await asyncio.sleep(0.8)
        raise RuntimeError(f"Failed for {key}")


async def main():
    sem = asyncio.Semaphore(3)
    tasks = []
    for vid, voices, rate, pitch, line_a, line_b in VOICES:
        tasks.append(synth_with_fallback(sem, f"{vid}_a", voices, rate, pitch, line_a))
        tasks.append(synth_with_fallback(sem, f"{vid}_b", voices, rate, pitch, line_b))
    await asyncio.gather(*tasks)
    print("Steve-style British uncle samples ready!")


if __name__ == "__main__":
    asyncio.run(main())
