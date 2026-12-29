import asyncio
import json
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio" / "en"
MANIFEST_PATH = ROOT / "src" / "data" / "audioManifest.ts"

# Chosen Hero Voice: WOW English Steve-style lively British Male (en-GB-RyanNeural)
# Natural zero-distortion prosody engineered via expressive British phrasing, rising questions,
# surprised interjections, and gentle pitch/rate contours (-5Hz .. +7Hz ONLY).
VOICE_STEVE = "en-GB-RyanNeural"

# Format: key -> (text, voice, rate, pitch)
CLIPS: dict[str, tuple[str, str, str, str]] = {
    # ==================== WEEK 5: What Can I Do? ====================
    "word_kick": ("Ooh! Kick! Kick! Can you say... kick?", VOICE_STEVE, "+0%", "+5Hz"),
    "word_play": ("Yay! Play! Let's play! Can you say... play?", VOICE_STEVE, "+0%", "+5Hz"),
    "word_carry": ("Oof! Heavy! Carry! Can you say... carry?", VOICE_STEVE, "-4%", "+3Hz"),
    "word_carry_slow": ("Listen closely! Car... ry! Car... ry! Carry! Now you try!", VOICE_STEVE, "-14%", "+2Hz"),
    "word_fly": ("Whoa! Look up! Fly! Can you say... fly?", VOICE_STEVE, "+2%", "+6Hz"),
    "word_fast": ("Ooh! Ready? Fast! Fast, fast, fast!", VOICE_STEVE, "+12%", "+7Hz"),
    "word_slow": ("Shhh! Listen... slow... nice and slow!", VOICE_STEVE, "-20%", "-4Hz"),
    "word_tree": ("Ooh, look! What a lovely tree! Can you say... tree?", VOICE_STEVE, "-2%", "+4Hz"),
    "word_jump": ("Boing! Jump! Jump up high! Can you say... jump?", VOICE_STEVE, "+4%", "+6Hz"),
    "word_run": ("Go, go, go! Run! Run! Can you say... run?", VOICE_STEVE, "+10%", "+6Hz"),
    "word_walk": ("Step, step, step! Walk! Can you say... walk?", VOICE_STEVE, "-4%", "+2Hz"),
    "word_stop": ("Whoa! Stop! Freeze! Don't move!", VOICE_STEVE, "+4%", "+7Hz"),

    # Extra T/t phonics hunt words
    "word_tiger": ("Roar! Oh, look! A tiger! Tiger!", VOICE_STEVE, "-2%", "+5Hz"),
    "word_tomato": ("Mmm, yummy! A red tomato! T, t, tomato!", VOICE_STEVE, "-2%", "+5Hz"),
    "word_tall": ("Whoa! Look way up! So tall! Tall!", VOICE_STEVE, "-4%", "+5Hz"),
    "word_cat": ("Meow! Oh, look! A cute cat! Cat!", VOICE_STEVE, "-2%", "+5Hz"),
    "word_rabbit": ("Hop, hop, hop! A fluffy rabbit! Rabbit!", VOICE_STEVE, "-2%", "+5Hz"),
    "word_water": ("Splash! Oh! Water! Water!", VOICE_STEVE, "-2%", "+4Hz"),
    "word_sit": ("Plop! Sit down! Sit!", VOICE_STEVE, "-2%", "+4Hz"),
    "word_the": ("Listen... the... the!", VOICE_STEVE, "-12%", "+0Hz"),
    "word_they": ("Listen... they... they!", VOICE_STEVE, "-12%", "+0Hz"),
    "word_this": ("Listen... this... this!", VOICE_STEVE, "-12%", "+0Hz"),

    # Whack-a-card prompts & confirmations (Week 5)
    "show_kick": ("Ooh, look! Where is kick? Can you tap kick?", VOICE_STEVE, "+0%", "+5Hz"),
    "yes_kick": ("Brilliant! Kick! I can kick the ball! Come on, say it with me: Kick!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_play": ("Hello! Where is play? Can you find play?", VOICE_STEVE, "+0%", "+5Hz"),
    "yes_play": ("Well done! Play! I can play! Now your turn! Say: Play!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_carry": ("Ooh! Who is carrying a box? Show me carry!", VOICE_STEVE, "-2%", "+4Hz"),
    "yes_carry": ("Oof! Brilliant! Carry! I can carry the box! Say it with me: Carry!", VOICE_STEVE, "-2%", "+5Hz"),
    "show_fly": ("Look up in the sky! Where is fly? Tap fly!", VOICE_STEVE, "+2%", "+6Hz"),
    "yes_fly": ("Whoa! Amazing! Fly! Now you say it: Fly!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_fast": ("Quick, quick, quick! Show me fast!", VOICE_STEVE, "+10%", "+7Hz"),
    "yes_fast": ("Zoom! Brilliant! Fast! Run fast! Say: Fast!", VOICE_STEVE, "+10%", "+7Hz"),
    "show_slow": ("Shhh... where is... slow? Tap slow!", VOICE_STEVE, "-16%", "-3Hz"),
    "yes_slow": ("Ha ha! Well done! Slow! Walk nice and slow! Say: Slow!", VOICE_STEVE, "-10%", "+2Hz"),
    "show_tree": ("Ooh, look! Where is the green tree? Tap the tree!", VOICE_STEVE, "+0%", "+5Hz"),
    "yes_tree": ("Brilliant! Yes! It's a big green tree! Say: Tree!", VOICE_STEVE, "+0%", "+5Hz"),
    "show_jump": ("Boing, boing! Who can jump? Show me jump!", VOICE_STEVE, "+4%", "+6Hz"),
    "yes_jump": ("Woohoo! Jump! I can jump! Come on, say: Jump!", VOICE_STEVE, "+4%", "+6Hz"),
    "show_run": ("Go, go, go! Where is run? Show me run!", VOICE_STEVE, "+8%", "+6Hz"),
    "yes_run": ("Brilliant! Run! I can run! Say: Run!", VOICE_STEVE, "+8%", "+6Hz"),
    "show_walk": ("Step, step! Where is walk? Show me walk!", VOICE_STEVE, "-2%", "+4Hz"),
    "yes_walk": ("Lovely! Walk! I can walk! Say: Walk!", VOICE_STEVE, "+0%", "+5Hz"),

    # Magic Curtain & Rhythm Guess (Week 5)
    "whats_missing": ("Abracadabra! Peek-a-boo! Oh dear, what's missing? Can you guess?", VOICE_STEVE, "+2%", "+6Hz"),
    "rhythm_kick_play": ("Ooh! Kick, or play? Kick, or play? Ready? Tap the magic box!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_carry_fly": ("Hmm! Carry, or fly? Carry, or fly? Ready? Have a guess!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_fast_slow": ("Ooh! Fast, or slow? Fast, or slow? Tap to see!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_tree_jump": ("Tree, or jump? Tree, or jump? Come on, guess!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_carry_play": ("Carry, or play? Carry, or play? One, two, three, tap!", VOICE_STEVE, "+4%", "+6Hz"),

    # Fast / Slow / Stop Parade
    "cmd_run_fast": ("Ready? Steady? Go! Run fast! Tap, tap, tap super fast!", VOICE_STEVE, "+12%", "+7Hz"),
    "cmd_walk_slow": ("Shhh... now walk... very, very slow! Like a little snail!", VOICE_STEVE, "-18%", "-4Hz"),
    "cmd_jump_fast": ("Boing, boing! Jump fast! Come on, jump!", VOICE_STEVE, "+10%", "+7Hz"),
    "cmd_run_to_tree": ("Look! There's the tree! Run fast to the tree! Go, go, go!", VOICE_STEVE, "+10%", "+7Hz"),
    "cmd_stop": ("Whoa! Stop! Freeze! Don't move a muscle! Ha ha!", VOICE_STEVE, "+4%", "+7Hz"),
    "which_fast": ("Ooh! Which one is fast?", VOICE_STEVE, "+6%", "+6Hz"),
    "which_slow": ("Hmm... which one is slow?", VOICE_STEVE, "-14%", "-3Hz"),

    # Phonics Hunt: Letter T/t & /t/
    "letter_big_t": ("Brilliant! Big T!", VOICE_STEVE, "+2%", "+6Hz"),
    "letter_small_t": ("Pop! Small t!", VOICE_STEVE, "+2%", "+6Hz"),
    "find_big_t": ("Ooh, look at those bubbles! Can you pop all the Big T bubbles? Big T!", VOICE_STEVE, "+2%", "+5Hz"),
    "find_small_t": ("Now let's find Small t! Pop all the Small t bubbles!", VOICE_STEVE, "+2%", "+5Hz"),
    "phoneme_t": ("Listen! T says tuh! Tuh, tuh, tree! Tuh, tuh, tiger! Come on, say it with me: Tuh, tuh, tuh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phoneme_t_pure": ("Tuh! Tuh! Tuh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phonics_ask_t": ("Put on your super listening ears! Can you hear the tuh sound?", VOICE_STEVE, "-2%", "+5Hz"),
    "phonics_yes_t": ("Ding, ding, ding! Brilliant! You heard the tuh sound! Into the treasure chest!", VOICE_STEVE, "+4%", "+6Hz"),
    "phonics_no_t": ("Whoa, clever ears! No, that one doesn't make the tuh sound! Bye-bye cloud!", VOICE_STEVE, "+2%", "+5Hz"),
    "phonics_try_again": ("Oh dear! Almost! Let's listen one more time together!", VOICE_STEVE, "-2%", "+4Hz"),

    # Sentence Stage & Pup Captain (Week 5)
    "q_what_can_you_do": ("Hello! Hello! Tell me... what can you do?", VOICE_STEVE, "+0%", "+5Hz"),
    "q_can_you_jump": ("Ooh! Can you jump? Show me!", VOICE_STEVE, "+4%", "+6Hz"),
    "q_can_you_fly": ("Wait a minute! Flap, flap, flap! Can you fly?", VOICE_STEVE, "+2%", "+6Hz"),
    "q_can_you_kick": ("Look at that ball! Can you kick the ball?", VOICE_STEVE, "+2%", "+5Hz"),
    "q_can_you_carry": ("Ooh, what a big box! Can you carry the box?", VOICE_STEVE, "-2%", "+5Hz"),
    "q_can_you_play": ("Yay! Can you play with me?", VOICE_STEVE, "+2%", "+6Hz"),
    "s_i_can_jump": ("Boing! I can jump! Come on, say it loud: I can jump!", VOICE_STEVE, "+4%", "+6Hz"),
    "s_i_can_run": ("Go, go, go! I can run! Now you say: I can run!", VOICE_STEVE, "+8%", "+6Hz"),
    "s_i_can_run_fast": ("Zoom! I can run fast! Come on, say it with me: I can run fast!", VOICE_STEVE, "+10%", "+7Hz"),
    "s_i_can_walk_slow": ("Shhh... I can walk... slow! Try saying it slow: I can walk slow!", VOICE_STEVE, "-16%", "-3Hz"),
    "s_i_can_kick": ("Goal! Brilliant! I can kick the ball! Now your turn! Say: I can kick the ball!", VOICE_STEVE, "+2%", "+6Hz"),
    "s_i_can_play": ("Yippee! I can play! Come on, shout: I can play!", VOICE_STEVE, "+4%", "+6Hz"),
    "s_i_can_carry": ("Oof! Look at me! I can carry the box! Now you say: I can carry the box!", VOICE_STEVE, "-2%", "+5Hz"),
    "s_i_cant_fly": ("Flap, flap, flap! Oh dear! No, no, no! I can't fly! Ha ha ha! Say: I can't fly!", VOICE_STEVE, "+2%", "+6Hz"),
    "s_yes_i_can": ("Brilliant! Yes, I can!", VOICE_STEVE, "+4%", "+6Hz"),
    "s_no_i_cant": ("Ha ha! No, I can't!", VOICE_STEVE, "+2%", "+5Hz"),
    "s_its_a_tree": ("Look! It's a tree! What a lovely big tree!", VOICE_STEVE, "+0%", "+5Hz"),

    # ==================== WEEK 6: Animals Far Away! ====================
    "word_dog": ("Woof, woof! Oh, look! A happy dog! Can you say... dog?", VOICE_STEVE, "+2%", "+6Hz"),
    "word_penguin": ("Waddle, waddle! Look over there! A penguin! Can you say... penguin?", VOICE_STEVE, "+0%", "+5Hz"),
    "word_penguin_slow": ("Listen closely! Pen... guin! Pen... guin! Penguin! Now you try!", VOICE_STEVE, "-14%", "+3Hz"),
    "word_horse": ("Neigh! Clip-clop, clip-clop! A big horse! Can you say... horse?", VOICE_STEVE, "+2%", "+5Hz"),
    "word_bull": ("Mooo! Whoa, look at those horns! A strong bull! Can you say... bull?", VOICE_STEVE, "-2%", "+3Hz"),
    "word_climb": ("Up, up, up the tree! Climb! Can you say... climb?", VOICE_STEVE, "+4%", "+6Hz"),
    "word_sleep": ("Shhh! Quiet now... sleep! Nice and cozy... sleep!", VOICE_STEVE, "-16%", "-4Hz"),
    "word_pig": ("Oink, oink! A pink pig! Pig!", VOICE_STEVE, "+2%", "+5Hz"),
    "word_panda": ("Ooh, look! A fluffy panda! Panda!", VOICE_STEVE, "+0%", "+5Hz"),
    "word_car": ("Vroom, vroom! A shiny car! Car!", VOICE_STEVE, "+4%", "+6Hz"),
    "word_cup": ("Sip, sip! A little cup! Cup!", VOICE_STEVE, "+0%", "+5Hz"),
    "word_sun": ("Ooh, so bright! The yellow sun! Sun!", VOICE_STEVE, "+0%", "+5Hz"),

    # Whack-a-card prompts & confirmations (Week 6)
    "show_dog": ("Woof, woof! Where is the dog? Can you tap the dog?", VOICE_STEVE, "+2%", "+6Hz"),
    "yes_dog": ("Brilliant! Woof, woof! That is a dog! Come on, say: Dog!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_cat": ("Meow, meow! Where is the cat? Can you find the cat?", VOICE_STEVE, "+0%", "+5Hz"),
    "yes_cat": ("Lovely! Meow! That is a cat! Say it with me: Cat!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_penguin": ("Waddle, waddle! Where is the penguin? Tap the penguin!", VOICE_STEVE, "+0%", "+5Hz"),
    "yes_penguin": ("Woohoo! Brilliant! That is a penguin! Say: Penguin!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_horse": ("Neigh! Where is the horse? Show me the horse!", VOICE_STEVE, "+2%", "+5Hz"),
    "yes_horse": ("Clip-clop! Fantastic! That is a horse! Say: Horse!", VOICE_STEVE, "+4%", "+6Hz"),
    "show_bull": ("Mooo! Where is the bull? Can you tap the bull?", VOICE_STEVE, "-2%", "+4Hz"),
    "yes_bull": ("Whoa! Strong bull! That is a bull! Come on, say: Bull!", VOICE_STEVE, "+0%", "+5Hz"),
    "show_climb": ("Up, up, up! Who can climb the tree? Tap climb!", VOICE_STEVE, "+4%", "+6Hz"),
    "yes_climb": ("Amazing! Climb! Look at that monkey climb! Say: Climb!", VOICE_STEVE, "+4%", "+6Hz"),
    "show_sleep": ("Shhh! Who is going to sleep? Tap sleep!", VOICE_STEVE, "-14%", "-3Hz"),
    "yes_sleep": ("Aww, shhh! Well done! Sleep! Say softly: Sleep!", VOICE_STEVE, "-12%", "-2Hz"),
    "show_tiger": ("Roar! Where is the tiger? Tap the tiger!", VOICE_STEVE, "+2%", "+5Hz"),
    "yes_tiger": ("Roar! Brilliant! That is a tiger! Say: Tiger!", VOICE_STEVE, "+2%", "+6Hz"),
    "show_rabbit": ("Hop, hop! Where is the fluffy rabbit? Show me rabbit!", VOICE_STEVE, "+2%", "+6Hz"),
    "yes_rabbit": ("Boing! Well done! That is a rabbit! Say: Rabbit!", VOICE_STEVE, "+2%", "+6Hz"),

    # Week 6 Rhythm Guess Chants
    "rhythm_dog_cat": ("Ooh! Dog, or cat? Dog, or cat? Ready? Tap the magic box!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_penguin_horse": ("Hmm! Penguin, or horse? Penguin, or horse? Have a guess!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_bull_climb": ("Ooh! Bull, or climb? Bull, or climb? One, two, three, tap!", VOICE_STEVE, "+4%", "+6Hz"),
    "rhythm_sleep_dog": ("Shhh! Sleep, or dog? Sleep, or dog? Tap to see!", VOICE_STEVE, "+2%", "+5Hz"),
    "rhythm_cat_penguin": ("Cat, or penguin? Cat, or penguin? Come on, guess!", VOICE_STEVE, "+4%", "+6Hz"),

    # Week 6 Telescope Spy Game & Sentences ("What's that? -> That is a ...")
    "q_whats_that": ("Whoa! Look far away! Put on your telescope! What's that?", VOICE_STEVE, "+2%", "+6Hz"),
    "telescope_intro": ("Ooh! Look far away over the hills! Tap the glowing spot to zoom in! What's that?", VOICE_STEVE, "+2%", "+6Hz"),
    "s_that_is_a_dog": ("Woof, woof! Aha! That is a dog! Come on, shout: That is a dog!", VOICE_STEVE, "+2%", "+6Hz"),
    "s_that_is_a_cat": ("Meow! Look over there! That is a cat! Say it with me: That is a cat!", VOICE_STEVE, "+2%", "+6Hz"),
    "s_that_is_a_penguin": ("Waddle, waddle! Whoa! That is a penguin! Say loud: That is a penguin!", VOICE_STEVE, "+2%", "+6Hz"),
    "s_that_is_a_horse": ("Neigh! Clip-clop! That is a horse! Come on, shout: That is a horse!", VOICE_STEVE, "+4%", "+6Hz"),
    "s_that_is_a_bull": ("Mooo! Look! That is a bull! Now your turn: That is a bull!", VOICE_STEVE, "+0%", "+5Hz"),
    "s_i_can_climb": ("Up, up, up! I can climb! Come on, shout: I can climb!", VOICE_STEVE, "+4%", "+6Hz"),
    "s_time_to_sleep": ("Shhh! Goodnight! Time to sleep! Say softly: Time to sleep!", VOICE_STEVE, "-14%", "-3Hz"),

    # Week 6 Phonics Hunt: Letter C/c (/k/)
    "letter_big_c": ("Brilliant! Big C!", VOICE_STEVE, "+2%", "+6Hz"),
    "letter_small_c": ("Pop! Small c!", VOICE_STEVE, "+2%", "+6Hz"),
    "find_big_c": ("Ooh, look at those bubbles! Pop all the Big C bubbles! Big C!", VOICE_STEVE, "+2%", "+5Hz"),
    "find_small_c": ("Now let's find Small c! Pop all the Small c bubbles!", VOICE_STEVE, "+2%", "+5Hz"),
    "phoneme_c": ("Listen! C says kuh! Kuh, kuh, cat! Kuh, kuh, car! Come on, say: Kuh, kuh, kuh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phoneme_c_pure": ("Kuh! Kuh! Kuh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phonics_ask_c": ("Super listening ears! Can you hear the kuh sound?", VOICE_STEVE, "-2%", "+5Hz"),
    "phonics_yes_c": ("Ding, ding, ding! Brilliant! You heard the kuh sound! Into the treasure chest!", VOICE_STEVE, "+4%", "+6Hz"),
    "phonics_no_c": ("Clever ears! No, that one doesn't make the kuh sound! Bye-bye cloud!", VOICE_STEVE, "+2%", "+5Hz"),

    # Week 6 Phonics Hunt: Letter P/p (/p/)
    "letter_big_p": ("Brilliant! Big P!", VOICE_STEVE, "+2%", "+6Hz"),
    "letter_small_p": ("Pop! Small p!", VOICE_STEVE, "+2%", "+6Hz"),
    "find_big_p": ("Look at those bubbles! Pop all the Big P bubbles! Big P!", VOICE_STEVE, "+2%", "+5Hz"),
    "find_small_p": ("Now let's find Small p! Pop all the Small p bubbles!", VOICE_STEVE, "+2%", "+5Hz"),
    "phoneme_p": ("Listen! P says puh! Puh, puh, penguin! Puh, puh, panda! Come on, say: Puh, puh, puh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phoneme_p_pure": ("Puh! Puh! Puh!", VOICE_STEVE, "-4%", "+4Hz"),
    "phonics_ask_p": ("Super listening ears! Can you hear the puh sound?", VOICE_STEVE, "-2%", "+5Hz"),
    "phonics_yes_p": ("Ding, ding, ding! Brilliant! You heard the puh sound! Into the treasure chest!", VOICE_STEVE, "+4%", "+6Hz"),
    "phonics_no_p": ("Clever ears! No, that one doesn't make the puh sound! Bye-bye cloud!", VOICE_STEVE, "+2%", "+5Hz"),

    # ==================== Shared Encouragement & Hooks ====================
    "welcome": ("Hello! Hello! Welcome back, my little hero! Are you ready to play and speak English? Let's go!", VOICE_STEVE, "+2%", "+6Hz"),
    "buddy_giggle_1": ("Ha ha ha! Hey, that tickles! Come on, pick a step and let's play!", VOICE_STEVE, "+4%", "+7Hz"),
    "buddy_giggle_2": ("High paw! Brilliant! You are doing so well today!", VOICE_STEVE, "+4%", "+6Hz"),
    "buddy_giggle_3": ("Ooh! Talk into my magic microphone! Shout loud and make me grow giant!", VOICE_STEVE, "+4%", "+6Hz"),
    "cheer_1": ("Woohoo! Brilliant! What a superstar!", VOICE_STEVE, "+4%", "+7Hz"),
    "cheer_2": ("Well done! High paw! Fantastic job!", VOICE_STEVE, "+4%", "+7Hz"),
    "cheer_3": ("Amazing! You did it! I am so proud of you!", VOICE_STEVE, "+4%", "+6Hz"),
    "cheer_4": ("Ta-da! Clever boy! Pawsome work!", VOICE_STEVE, "+4%", "+7Hz"),
    "gentle_try": ("Oh dear! Almost! Don't worry, let's have another try together!", VOICE_STEVE, "-2%", "+4Hz"),
    "speak_prompt": ("Now it's your turn! Tap the magic microphone and say it loud!", VOICE_STEVE, "+2%", "+6Hz"),
    "speak_more_1": ("Whoa, I heard you! Brilliant! Can you say it one more time, even louder?", VOICE_STEVE, "+4%", "+6Hz"),
    "speak_more_2": ("Ha ha, fantastic! One last giant shout! Ready? Go!", VOICE_STEVE, "+6%", "+7Hz"),
    "speak_heard": ("Brilliant speaking! Listen to my funny voice!", VOICE_STEVE, "+4%", "+6Hz"),
    "new_sticker": ("Ta-da! Woohoo! You won a shiny new badge!", VOICE_STEVE, "+4%", "+7Hz"),
    "teacher_mode": ("Ooh! Now you are the Captain! Tap an action or shout a command for me!", VOICE_STEVE, "+2%", "+6Hz"),
}


async def synth_one(
    sem: asyncio.Semaphore,
    key: str,
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    force: bool = False,
):
    out_file = AUDIO_DIR / f"{key}.mp3"
    if not force and out_file.exists() and out_file.stat().st_size > 1000:
        return
    async with sem:
        for attempt in range(4):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await communicate.save(str(out_file))
                if out_file.exists() and out_file.stat().st_size > 1000:
                    return
            except Exception as exc:
                if attempt == 3:
                    raise RuntimeError(f"Failed to synthesize {key}: {exc}") from exc
                await asyncio.sleep(1.0)


async def main():
    force = "--force" in sys.argv
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)
    tasks = [
        synth_one(sem, k, text, voice, rate, pitch, force=force)
        for k, (text, voice, rate, pitch) in CLIPS.items()
    ]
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
    print(f"Synthesized/verified {len(CLIPS)} expressive Steve-style British Ryan audio clips ({total_bytes / 1024:.1f} KB total)")


if __name__ == "__main__":
    asyncio.run(main())
