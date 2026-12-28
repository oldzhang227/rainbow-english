import asyncio
import json
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio" / "en"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.ts"

# Multi-character expressive voices for maximum cartoon contrast!
VOICE_KID = "en-US-AnaNeural"       # Hyper-energetic cheerful cartoon kid/pup hero
VOICE_STORY = "en-US-JennyNeural"   # Crisp, super-clear rhythmic phonics & teacher callout
VOICE_GOOFY = "en-US-GuyNeural"     # Hilarious deep slow-motion / giant bear contrast

# Format: key -> (text, voice, rate, pitch)
CLIPS: dict[str, tuple[str, str, str, str]] = {
    # Core Week 5 vocabulary — ULTRA expressive, rhythmic, repeat-after-me!
    "word_kick": ("BOOM! KICK! ... KICK! Say it loud: KICK!", VOICE_KID, "+8%", "+22Hz"),
    "word_play": ("YIPPEE! PLAY! PLAY, PLAY, PLAY! Come on, say PLAY!", VOICE_KID, "+8%", "+22Hz"),
    "word_carry": ("OOF! WHOA, SO HEAVY! CAR-RY! CAR-RY! Say it: CARRY!", VOICE_KID, "+0%", "+16Hz"),
    "word_carry_slow": ("Car... ry! ... Car... ry! ... CARRY! Your turn!", VOICE_STORY, "-18%", "+12Hz"),
    "word_fly": ("WHOOOOSH! FLAP, FLAP, FLAP! FLY!! Say FLY!", VOICE_KID, "+8%", "+24Hz"),
    "word_fast": ("ZOOOOM! VROOOOM! FAST! FAST! SUPER FAST!!", VOICE_KID, "+22%", "+26Hz"),
    "word_slow": ("SLOOOOOOW... MOOOOO-TION... SO... SLOOOOOOW!", VOICE_GOOFY, "-34%", "-18Hz"),
    "word_tree": ("WHOA! LOOK UP! A GIANT GREEN TREE! TREE! Say TREE!", VOICE_KID, "+4%", "+20Hz"),
    "word_jump": ("BOING! BOING! BOING! JUMP!! Ready? Shout JUMP!", VOICE_KID, "+10%", "+24Hz"),
    "word_run": ("GO, GO, GO, GO, GO!! RUN! RUN! RUN!!", VOICE_KID, "+20%", "+24Hz"),
    "word_walk": ("Stomp, stomp, step, step! WALK! Say WALK!", VOICE_KID, "-2%", "+16Hz"),
    "word_stop": ("WHOAAA!! SCREEECH!! STOP!! FREEZE LIKE ICE!!", VOICE_KID, "+8%", "+26Hz"),

    # Extra T/t phonics hunt words (super dramatic animal/object sounds!)
    "word_tiger": ("ROAAAAR!! Tuh, tuh, TIGER!! Say TIGER!", VOICE_KID, "+2%", "+18Hz"),
    "word_tomato": ("YUMMY! Tuh, tuh, TOMATO!! Say TOMATO!", VOICE_KID, "+2%", "+20Hz"),
    "word_tall": ("WHOAAA! WAY UP HIGH! SO TALL!! TALL!", VOICE_KID, "-4%", "+22Hz"),
    "word_cat": ("MEOOOW!! CAT! CAT! Say CAT!", VOICE_KID, "+4%", "+22Hz"),
    "word_rabbit": ("HOP, HOP, BOING! RABBIT! RABBIT!", VOICE_KID, "+4%", "+22Hz"),
    "word_water": ("SPLAAASH!! WATER! WATER!", VOICE_KID, "+2%", "+18Hz"),
    "word_sit": ("PLOP!! SIT! SIT DOWN!", VOICE_KID, "+4%", "+18Hz"),
    "word_the": ("The... the!", VOICE_STORY, "-14%", "+6Hz"),
    "word_they": ("They... they!", VOICE_STORY, "-14%", "+6Hz"),
    "word_this": ("This... this!", VOICE_STORY, "-14%", "+6Hz"),

    # Whack-a-card prompts & MEGA-excited repeat-after-me confirmations!
    "show_kick": ("OOH! Where is KICK?! Tap KICK, quick!", VOICE_KID, "+6%", "+20Hz"),
    "yes_kick": ("BONK! BOOM!! KICK!! Now YOU shout it! One, two, three... KICK!", VOICE_KID, "+8%", "+22Hz"),
    "show_play": ("AHA! Find PLAY!! Where is PLAY?!", VOICE_KID, "+6%", "+22Hz"),
    "yes_play": ("YIPPEE!! PLAY!! Let's PLAY! Now YOU shout: PLAY!", VOICE_KID, "+8%", "+22Hz"),
    "show_carry": ("OOF! Show me CARRY!! Who can CARRY?!", VOICE_KID, "+4%", "+20Hz"),
    "yes_carry": ("BONK! OOF! YES!! CARRY! I can carry the box! Shout: CARRY!", VOICE_KID, "+6%", "+20Hz"),
    "show_fly": ("WHEEE! Up in the sky! Show me FLY!!", VOICE_KID, "+8%", "+24Hz"),
    "yes_fly": ("FLAP, FLAP, FLAP!! YES, FLY!! Now YOU say: FLY!", VOICE_KID, "+8%", "+24Hz"),
    "show_fast": ("ZOOOOM! Quick, quick! Show me FAST!!", VOICE_KID, "+18%", "+26Hz"),
    "yes_fast": ("VROOOOM!! SUPER FAST!! Now YOU shout: FAST!", VOICE_KID, "+18%", "+26Hz"),
    "show_slow": ("Slooooow... where is... slooooow?!", VOICE_GOOFY, "-30%", "-16Hz"),
    "yes_slow": ("HAHAHA! YES!! SLOOOOOW!! Now say it slow: SLOOOOW!", VOICE_KID, "-16%", "+10Hz"),
    "show_tree": ("LOOK! Where is the GIANT TREE?! Tap the TREE!", VOICE_KID, "+6%", "+20Hz"),
    "yes_tree": ("TA-DA!! IT'S A TREE!! Now YOU shout: TREE!", VOICE_KID, "+6%", "+20Hz"),
    "show_jump": ("BOING, BOING!! Show me JUMP!!", VOICE_KID, "+10%", "+24Hz"),
    "yes_jump": ("BOING!! YES, JUMP!! I can jump! Shout: JUMP!", VOICE_KID, "+10%", "+24Hz"),
    "show_run": ("GO, GO, GO!! Show me RUN!!", VOICE_KID, "+18%", "+24Hz"),
    "yes_run": ("ZOOOOM!! YES, RUN!! Shout: RUN!", VOICE_KID, "+16%", "+24Hz"),
    "show_walk": ("Step, step, step! Show me WALK!", VOICE_KID, "+2%", "+18Hz"),
    "yes_walk": ("YAY!! WALK!! Now YOU say: WALK!", VOICE_KID, "+6%", "+20Hz"),

    # Magic Curtain & Rhythm Guess — super bouncy chant!
    "whats_missing": ("ABRACADABRA!! PEEK-A-BOO!! Oh nooo, what's missing?!", VOICE_KID, "+8%", "+24Hz"),
    "rhythm_kick_play": ("KICK or PLAY?! KICK or PLAY?! One, two, three, GUESS AWAY!!", VOICE_KID, "+10%", "+22Hz"),
    "rhythm_carry_fly": ("CARRY or FLY?! CARRY or FLY?! One, two, three, GUESS AWAY!!", VOICE_KID, "+10%", "+22Hz"),
    "rhythm_fast_slow": ("FAST or SLOW?! FAST or SLOW?! Tap the magic box to KNOW!!", VOICE_KID, "+10%", "+22Hz"),
    "rhythm_tree_jump": ("TREE or JUMP?! TREE or JUMP?! Tap, tap, tap!!", VOICE_KID, "+10%", "+22Hz"),
    "rhythm_carry_play": ("CARRY or PLAY?! CARRY or PLAY?! One, two, three, GUESS AWAY!!", VOICE_KID, "+10%", "+22Hz"),

    # Fast / Slow / Stop Parade — EXTREME comedic contrast!
    "cmd_run_fast": ("VROOOOM! ZOOOOM! RUN FAST!! Tap, tap, tap SUPER FAST!!", VOICE_KID, "+22%", "+26Hz"),
    "cmd_walk_slow": ("Shhhhh... waaaalk... sloooooow... like a sleepy little snail!", VOICE_GOOFY, "-32%", "-16Hz"),
    "cmd_jump_fast": ("BOING, BOING, BOING!! JUMP SUPER FAST!!", VOICE_KID, "+18%", "+24Hz"),
    "cmd_run_to_tree": ("GO, GO, GO!! RUN SUPER FAST TO THE TREE!!", VOICE_KID, "+20%", "+26Hz"),
    "cmd_stop": ("WHOAAA!! SCREEECH!! STOP!! FREEZE LIKE A FUNNY STATUE!!", VOICE_KID, "+8%", "+26Hz"),
    "which_fast": ("ZOOOM! Which one is FAST?!", VOICE_KID, "+14%", "+22Hz"),
    "which_slow": ("Slooooow... which one is sloooow?!", VOICE_GOOFY, "-26%", "-14Hz"),

    # Phonics Hunt: Letter T/t & /t/ — catchy drumbeat chant!
    "letter_big_t": ("TA-DA!! GIANT BIG T!!", VOICE_KID, "+8%", "+22Hz"),
    "letter_small_t": ("POP!! CUTE SMALL t!!", VOICE_KID, "+8%", "+24Hz"),
    "find_big_t": ("WHOA! Pop all the BIG T bubbles!! BIG T!!", VOICE_KID, "+8%", "+22Hz"),
    "find_small_t": ("HEHE! Pop all the SMALL t bubbles!! SMALL t!!", VOICE_KID, "+8%", "+24Hz"),
    "phoneme_t": ("T says TUH! Tuh, tuh, tuh! Tuh, tuh, TREE! Tuh, tuh, TIGER! Now YOU say: Tuh! Tuh! Tuh!", VOICE_STORY, "+0%", "+16Hz"),
    "phoneme_t_pure": ("Tuh! Tuh! Tuh!!", VOICE_STORY, "+0%", "+16Hz"),
    "phonics_ask_t": ("Put on your SUPER PUP EARS! Does it make the TUH sound?!", VOICE_KID, "+6%", "+20Hz"),
    "phonics_yes_t": ("DING DING DING!! JACKPOT TREASURE!! You heard TUH!! Now shout it loud!!", VOICE_KID, "+10%", "+24Hz"),
    "phonics_no_t": ("WHOA, SUPER EARS!! WHOOOSH!! Bye-bye cloud! Not the TUH sound!", VOICE_KID, "+8%", "+22Hz"),
    "phonics_try_again": ("OOPSIE-DAISY!! Let's wiggle our super ears and listen again!", VOICE_KID, "+6%", "+20Hz"),

    # Sentence Stage & Pup Captain — BIG dramatic cartoon acting + repeat callouts!
    "q_what_can_you_do": ("HEY SUPER HERO!! WHAT CAN YOU DO?!", VOICE_KID, "+8%", "+22Hz"),
    "q_can_you_jump": ("BOING, BOING!! CAN YOU JUMP?!", VOICE_KID, "+10%", "+24Hz"),
    "q_can_you_fly": ("FLAP, FLAP, FLAP!! Wait a second... CAN YOU FLY?!", VOICE_KID, "+8%", "+24Hz"),
    "q_can_you_kick": ("GOOOAL!! CAN YOU KICK THE BALL?!", VOICE_KID, "+8%", "+22Hz"),
    "q_can_you_carry": ("OOF! Heavy box!! CAN YOU CARRY THE BOX?!", VOICE_KID, "+4%", "+20Hz"),
    "q_can_you_play": ("YIPPEE!! CAN YOU PLAY WITH ME?!", VOICE_KID, "+10%", "+24Hz"),
    "s_i_can_jump": ("BOING!! BOING!! I CAN JUMP!! Your turn! Shout: I CAN JUMP!", VOICE_KID, "+10%", "+24Hz"),
    "s_i_can_run": ("ZOOOM!! I CAN RUN!! Shout it: I CAN RUN!", VOICE_KID, "+16%", "+24Hz"),
    "s_i_can_run_fast": ("VROOOOM!! I CAN RUN FAST!! Shout it fast: I CAN RUN FAST!", VOICE_KID, "+18%", "+26Hz"),
    "s_i_can_walk_slow": ("Slooooow... I can waaaalk... sloooow! Try it slow with me!", VOICE_GOOFY, "-26%", "-14Hz"),
    "s_i_can_kick": ("BOOM!! GOOOAL!! I CAN KICK THE BALL!! Now YOU shout: I CAN KICK THE BALL!", VOICE_KID, "+8%", "+22Hz"),
    "s_i_can_play": ("YIPPEE!! I CAN PLAY!! Shout it loud: I CAN PLAY!", VOICE_KID, "+10%", "+24Hz"),
    "s_i_can_carry": ("OOF! LOOK AT ME!! I CAN CARRY THE BOX!! Your turn: I CAN CARRY THE BOX!", VOICE_KID, "+4%", "+20Hz"),
    "s_i_cant_fly": ("FLAP, FLAP, FLAP... WHOA-OA-OA... BONK!! HAHAHA! NOOO, I CAN'T FLY!! Say: NOOO, I CAN'T FLY!", VOICE_KID, "+8%", "+24Hz"),
    "s_yes_i_can": ("WOOHOO!! YES, I CAN!!", VOICE_KID, "+10%", "+24Hz"),
    "s_no_i_cant": ("HAHAHA!! NO, I CAN'T!!", VOICE_KID, "+8%", "+22Hz"),
    "s_its_a_tree": ("TA-DA!! IT'S A GIANT TREE!!", VOICE_KID, "+8%", "+20Hz"),

    # MEGA Hype Encouragement & Grow-Giant Repeat Hooks!
    "welcome": ("ARF, ARF! WOOF, WOOF!! HELLO SUPER HERO!! Ready for BIG English adventures?! Let's SHOUT and PLAY!!", VOICE_KID, "+8%", "+22Hz"),
    "buddy_giggle_1": ("HEHEHEHE!! ARF ARF!! THAT TICKLES MY TUMMY!! Tap a game and SHOUT WITH ME!!", VOICE_KID, "+12%", "+26Hz"),
    "buddy_giggle_2": ("BOING!! HIGH PAW!! WOOF WOOF!! You are the BEST ENGLISH HERO EVER!!", VOICE_KID, "+10%", "+24Hz"),
    "buddy_giggle_3": ("WHOA!! SHOUT INTO MY MAGIC MIC!! Make me GROW GIANT and copy your funny voice!!", VOICE_KID, "+10%", "+24Hz"),
    "cheer_1": ("WOOHOO!! BOOM!! MISSION COMPLETE!! SUPER DUPER STAR!!", VOICE_KID, "+12%", "+24Hz"),
    "cheer_2": ("AWESOME!! HIGH PAW!! WOOF, WOOF, WOOHOO!!", VOICE_KID, "+12%", "+24Hz"),
    "cheer_3": ("YIPPEE!! YOU BLEW THE ROOF OFF!! NO JOB IS TOO BIG, NO PUP IS TOO SMALL!!", VOICE_KID, "+10%", "+24Hz"),
    "cheer_4": ("TA-DA!! PAWSOME JOB!! YOU ARE A MEGA SUPER STAR!!", VOICE_KID, "+10%", "+24Hz"),
    "gentle_try": ("Hehe, OOPSIE! Almost! Come on Hero, let's try together!!", VOICE_KID, "+6%", "+20Hz"),
    "speak_prompt": ("NOW YOUR TURN!! Tap the MAGIC MIC and SHOUT IT LOUD so I GROW GIANT!!", VOICE_KID, "+10%", "+24Hz"),
    "speak_more_1": ("WHOAAA!! I HEARD YOU!! SHOUT IT ONE MORE TIME, LOUDER LIKE A TIGER!!", VOICE_KID, "+12%", "+26Hz"),
    "speak_more_2": ("HAHAHA!! SO PAWSOME!! ONE LAST MEGA GIANT SHOUT!! READY?! GO!!", VOICE_KID, "+14%", "+26Hz"),
    "speak_heard": ("WOOHOO!! MEGA VOICE POWER!! Listen to my funny voice!!", VOICE_KID, "+10%", "+24Hz"),
    "new_sticker": ("TA-DA!! DING DING DING!! YOU WON A BRAND NEW HERO BADGE!!", VOICE_KID, "+10%", "+24Hz"),
    "teacher_mode": ("WHOA!! NOW YOU ARE THE CAPTAIN!! Tap an action or SHOUT a command to make me jump and kick!!", VOICE_KID, "+8%", "+22Hz"),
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
    print(f"Synthesized {len(CLIPS)} ULTRA-EXPRESSIVE cartoon audio clips ({total_bytes / 1024:.1f} KB total)")


if __name__ == "__main__":
    asyncio.run(main())
