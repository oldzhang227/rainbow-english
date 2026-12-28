import asyncio
import json
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio" / "en"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.ts"

# Expressive child-friendly voices
VOICE_KID = "en-US-AnaNeural"
VOICE_STORY = "en-US-JennyNeural"
VOICE_FUN = "en-US-GuyNeural"

# Format: key -> (text, voice, rate, pitch)
CLIPS: dict[str, tuple[str, str, str, str]] = {
    # Core Week 5 vocabulary — expressive, playful, memorable!
    "word_kick": ("Boing! Kick! Kick!", VOICE_KID, "+4%", "+14Hz"),
    "word_play": ("Yay! Play! Play, play, play!", VOICE_KID, "+5%", "+16Hz"),
    "word_carry": ("Oof! Carry! Carry the heavy box!", VOICE_KID, "-4%", "+10Hz"),
    "word_carry_slow": ("Car... ry! Car... ry! Carry!", VOICE_STORY, "-20%", "+8Hz"),
    "word_fly": ("Whoosh! Flap, flap, flap! Fly!", VOICE_KID, "+4%", "+16Hz"),
    "word_fast": ("Zoom! Zoom! Fast! Super fast!", VOICE_KID, "+14%", "+18Hz"),
    "word_slow": ("Slooooow... so... sloooow!", VOICE_FUN, "-28%", "-12Hz"),
    "word_tree": ("Ooh! Look! A big green tree! Tree!", VOICE_KID, "+0%", "+12Hz"),
    "word_jump": ("Boing! Boing! Jump!", VOICE_KID, "+6%", "+18Hz"),
    "word_run": ("Go, go, go! Run! Run!", VOICE_KID, "+12%", "+16Hz"),
    "word_walk": ("Step, step, step! Walk!", VOICE_KID, "-4%", "+10Hz"),
    "word_stop": ("Whoa! STOP! Freeze!", VOICE_KID, "+2%", "+18Hz"),

    # Extra T/t phonics hunt words (targets + distractors)
    "word_tiger": ("Roar! Tuh, tuh, tiger!", VOICE_KID, "-2%", "+12Hz"),
    "word_tomato": ("Yum! Tuh, tuh, tomato!", VOICE_KID, "-4%", "+14Hz"),
    "word_tall": ("Whoa! So tall! Tall!", VOICE_KID, "-6%", "+14Hz"),
    "word_cat": ("Meow! Cat! Cat!", VOICE_KID, "-2%", "+16Hz"),
    "word_rabbit": ("Hop, hop! Rabbit! Rabbit!", VOICE_KID, "-4%", "+16Hz"),
    "word_water": ("Splash! Water! Water!", VOICE_KID, "-4%", "+12Hz"),
    "word_sit": ("Plop! Sit! Sit down!", VOICE_KID, "+0%", "+12Hz"),
    "word_the": ("The... the!", VOICE_STORY, "-12%", "+4Hz"),
    "word_they": ("They... they!", VOICE_STORY, "-12%", "+4Hz"),
    "word_this": ("This... this!", VOICE_STORY, "-12%", "+4Hz"),

    # Whack-a-card prompts & super-enthusiastic confirmations
    "show_kick": ("Ooh! Where is kick? Tap kick!", VOICE_KID, "+2%", "+14Hz"),
    "yes_kick": ("BONK! Haha! Kick! I can kick the ball! Say it with me: Kick!", VOICE_KID, "+4%", "+16Hz"),
    "show_play": ("Find play! Where is play?", VOICE_KID, "+2%", "+15Hz"),
    "yes_play": ("Yippee! Play! I can play! Say it with me: Play!", VOICE_KID, "+4%", "+16Hz"),
    "show_carry": ("Ooh! Show me carry! Carry!", VOICE_KID, "+0%", "+14Hz"),
    "yes_carry": ("Oof! Yes! Carry! I can carry the box! Now you say: Carry!", VOICE_KID, "+2%", "+14Hz"),
    "show_fly": ("Wheee! Where is fly? Show me fly!", VOICE_KID, "+4%", "+16Hz"),
    "yes_fly": ("Flap, flap, flap! Yes! Fly! Say: Fly!", VOICE_KID, "+4%", "+16Hz"),
    "show_fast": ("Zoom, zoom! Show me fast!", VOICE_KID, "+10%", "+18Hz"),
    "yes_fast": ("WHOOSH! Fast! Run fast! Say: Fast!", VOICE_KID, "+12%", "+18Hz"),
    "show_slow": ("Sloooow... show me... slow!", VOICE_FUN, "-22%", "-10Hz"),
    "yes_slow": ("Haha! Yes! Sloooow! Walk slow! Say: Slow!", VOICE_KID, "-12%", "+8Hz"),
    "show_tree": ("Look! Where is the tree? Tap the tree!", VOICE_KID, "+2%", "+14Hz"),
    "yes_tree": ("Yay! It's a big tree! Say: Tree!", VOICE_KID, "+2%", "+14Hz"),
    "show_jump": ("Boing, boing! Show me jump!", VOICE_KID, "+6%", "+18Hz"),
    "yes_jump": ("BOING! Yes! Jump! I can jump! Say: Jump!", VOICE_KID, "+6%", "+18Hz"),
    "show_run": ("Go, go, go! Show me run!", VOICE_KID, "+10%", "+16Hz"),
    "yes_run": ("Zoom! Yes! Run! I can run!", VOICE_KID, "+10%", "+16Hz"),
    "show_walk": ("Step, step! Show me walk!", VOICE_KID, "+0%", "+12Hz"),
    "yes_walk": ("Yay! Walk! I can walk!", VOICE_KID, "+2%", "+14Hz"),

    # Magic Curtain & Rhythm Guess (bouncy musical chant!)
    "whats_missing": ("Abracadabra! Peek-a-boo! Oh no, what's missing?!", VOICE_KID, "+4%", "+16Hz"),
    "rhythm_kick_play": ("Kick or play? Kick or play? One, two, three, guess away!", VOICE_KID, "+6%", "+16Hz"),
    "rhythm_carry_fly": ("Carry or fly? Carry or fly? One, two, three, guess away!", VOICE_KID, "+6%", "+16Hz"),
    "rhythm_fast_slow": ("Fast or slow? Fast or slow? Tap the magic box to know!", VOICE_KID, "+6%", "+16Hz"),
    "rhythm_tree_jump": ("Tree or jump? Tree or jump? Tap, tap, tap!", VOICE_KID, "+6%", "+16Hz"),
    "rhythm_carry_play": ("Carry or play? Carry or play? One, two, three, guess away!", VOICE_KID, "+6%", "+16Hz"),

    # Fast / Slow / Stop Parade — maximum comic contrast!
    "cmd_run_fast": ("Zoom, zoom, zoom! Run FAST! Tap, tap, tap fast!", VOICE_KID, "+14%", "+18Hz"),
    "cmd_walk_slow": ("Shhh... walk... sloooow... tiptoe like a sleepy snail!", VOICE_FUN, "-24%", "-10Hz"),
    "cmd_jump_fast": ("Boing, boing, boing! Jump FAST!", VOICE_KID, "+12%", "+18Hz"),
    "cmd_run_to_tree": ("Go, go, go! Run FAST to the tree!", VOICE_KID, "+14%", "+18Hz"),
    "cmd_stop": ("WHOA!! STOP!! Freeze like a funny statue!!", VOICE_KID, "+4%", "+20Hz"),
    "which_fast": ("Zoom! Which one is fast?", VOICE_KID, "+8%", "+16Hz"),
    "which_slow": ("Sloooow... which one is slow?", VOICE_FUN, "-20%", "-10Hz"),

    # Phonics Hunt: Letter T/t & /t/ — bouncy rhythmic phonics!
    "letter_big_t": ("Ta-da! Big T!", VOICE_KID, "+4%", "+16Hz"),
    "letter_small_t": ("Pop! Small t!", VOICE_KID, "+4%", "+18Hz"),
    "find_big_t": ("Ooh! Pop all the Big T bubbles! Big T!", VOICE_KID, "+4%", "+16Hz"),
    "find_small_t": ("Hehe! Pop all the Small t bubbles! Small t!", VOICE_KID, "+4%", "+18Hz"),
    "phoneme_t": ("T says tuh! Tuh, tuh, tuh! Like tick-tock, tree, and tiger! Say tuh!", VOICE_STORY, "-2%", "+12Hz"),
    "phoneme_t_pure": ("Tuh! Tuh! Tuh!", VOICE_STORY, "-4%", "+12Hz"),
    "phonics_ask_t": ("Put on your super ears! Does it have the tuh sound?", VOICE_KID, "+2%", "+14Hz"),
    "phonics_yes_t": ("DING DING DING! Treasure!! You heard the tuh sound! Say it loud!", VOICE_KID, "+6%", "+18Hz"),
    "phonics_no_t": ("Whoa, super ears! Whoosh! That one is NOT the tuh sound!", VOICE_KID, "+4%", "+16Hz"),
    "phonics_try_again": ("Oopsie-daisy! Let's listen with our super ears one more time!", VOICE_KID, "+2%", "+14Hz"),

    # Sentence Stage & Little Teacher — dramatic acting!
    "q_what_can_you_do": ("Hey super star! What can you do?", VOICE_KID, "+4%", "+16Hz"),
    "q_can_you_jump": ("Boing, boing! Can you jump?", VOICE_KID, "+6%", "+18Hz"),
    "q_can_you_fly": ("Flap, flap, flap! Wait a minute... can you fly?", VOICE_KID, "+4%", "+16Hz"),
    "q_can_you_kick": ("Goal! Can you kick the ball?", VOICE_KID, "+4%", "+16Hz"),
    "q_can_you_carry": ("Ooh, heavy box! Can you carry the box?", VOICE_KID, "+2%", "+14Hz"),
    "q_can_you_play": ("Yay! Can you play with me?", VOICE_KID, "+6%", "+16Hz"),
    "s_i_can_jump": ("Boing! I can jump! Jump, jump, jump!", VOICE_KID, "+6%", "+18Hz"),
    "s_i_can_run": ("Zoom! I can run! Watch me go!", VOICE_KID, "+12%", "+18Hz"),
    "s_i_can_run_fast": ("WHOOSH! I can run FAST!", VOICE_KID, "+14%", "+18Hz"),
    "s_i_can_walk_slow": ("Sloooow... I can walk... slow!", VOICE_FUN, "-22%", "-10Hz"),
    "s_i_can_kick": ("BOOM! Goal! I can kick the ball!", VOICE_KID, "+6%", "+18Hz"),
    "s_i_can_play": ("Yippee! I can play! Let's play!", VOICE_KID, "+6%", "+18Hz"),
    "s_i_can_carry": ("Oof! Look! I can carry the box!", VOICE_KID, "+2%", "+14Hz"),
    "s_i_cant_fly": ("Flap, flap... uh-oh! Haha! Nooo, I can't fly!", VOICE_KID, "+4%", "+18Hz"),
    "s_yes_i_can": ("Woohoo! Yes, I can!", VOICE_KID, "+6%", "+18Hz"),
    "s_no_i_cant": ("Haha! No, I can't!", VOICE_KID, "+4%", "+16Hz"),
    "s_its_a_tree": ("Ta-da! It's a tree! This is a big tree!", VOICE_KID, "+4%", "+14Hz"),

    # Warm Encouragement, Repeat-After-Me Hooks & Rescue Pup Squad Giggles!
    "welcome": ("Arf, arf! Woof, woof! Hello Pup Hero! Welcome to Rescue Pup English! Ready for action? Let's play!", VOICE_KID, "+5%", "+16Hz"),
    "buddy_giggle_1": ("Arf, arf! Hehehe! That tickles my tummy! Tap a rescue mission!", VOICE_KID, "+8%", "+20Hz"),
    "buddy_giggle_2": ("Woof, woof! High paw! You are the BEST Pup Hero!", VOICE_KID, "+6%", "+18Hz"),
    "buddy_giggle_3": ("Arf! Talk to me! I can copy your funny voice! Woof!", VOICE_KID, "+6%", "+18Hz"),
    "cheer_1": ("WOOHOO!! Arf, arf! Mission complete! Super Pup!", VOICE_KID, "+8%", "+18Hz"),
    "cheer_2": ("AWESOME!! High paw! Woof, woof!", VOICE_KID, "+8%", "+18Hz"),
    "cheer_3": ("YIPPEE!! No job is too big, no pup is too small!", VOICE_KID, "+6%", "+18Hz"),
    "cheer_4": ("TA-DA!! Pawsome job! You are SO smart!", VOICE_KID, "+6%", "+18Hz"),
    "gentle_try": ("Arf, almost! Don't worry, Pup Hero, let's try together!", VOICE_KID, "+2%", "+14Hz"),
    "speak_prompt": ("Now YOUR turn, Pup Hero! Tap the magic mic and shout it loud!", VOICE_KID, "+6%", "+16Hz"),
    "speak_more_1": ("WOOF! I heard you!! Say it ONE MORE TIME, louder!", VOICE_KID, "+8%", "+18Hz"),
    "speak_more_2": ("ARF ARF! SO PAWSOME!! One last MEGA shout!!", VOICE_KID, "+10%", "+20Hz"),
    "speak_heard": ("WOOHOO!! Pawsome speaking! Listen to my funny pup voice!", VOICE_KID, "+8%", "+18Hz"),
    "new_sticker": ("TA-DA!! Woof, woof! You won a brand new Rescue Pup badge!", VOICE_KID, "+8%", "+18Hz"),
    "teacher_mode": ("Arf! Now YOU are the Pup Captain! Tap an action or shout a rescue command for me!", VOICE_KID, "+5%", "+16Hz"),
}


async def synth_one(sem: asyncio.Semaphore, key: str, text: str, voice: str, rate: str, pitch: str):
    out_file = AUDIO_DIR / f"{key}.mp3"
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await communicate.save(str(out_file))
                return
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Failed to synthesize {key}: {exc}") from exc
                await asyncio.sleep(1.0)


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(6)
    tasks = [synth_one(sem, k, text, voice, rate, pitch) for k, (text, voice, rate, pitch) in CLIPS.items()]
    await asyncio.gather(*tasks)

    manifest_entries = {
        k: {"text": text, "url": f"./audio/en/{k}.mp3"}
        for k, (text, _, _, _) in CLIPS.items()
    }
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    ts_content = (
        "// Auto-generated by scripts/generate_audio.py\n"
        "export interface AudioClipMeta {\n"
        "  text: string;\n"
        "  url: string;\n"
        "}\n\n"
        f"export const AUDIO_MANIFEST: Record<string, AudioClipMeta> = {json.dumps(manifest_entries, indent=2, ensure_ascii=False)};\n\n"
        "export type AudioKey = keyof typeof AUDIO_MANIFEST;\n"
    )
    MANIFEST_PATH.write_text(ts_content, encoding="utf-8")

    total_bytes = sum(f.stat().st_size for f in AUDIO_DIR.glob("*.mp3"))
    print(f"Regenerated {len(CLIPS)} expressive cartoon audio clips ({total_bytes / 1024:.1f} KB total)")


if __name__ == "__main__":
    asyncio.run(main())
