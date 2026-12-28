import { AUDIO_MANIFEST } from '../data/audioManifest';
import { getCustomAudio } from './storage';

export type SfxName =
  | 'bonk'
  | 'pop'
  | 'cheer'
  | 'gentle'
  | 'magic'
  | 'freeze'
  | 'star'
  | 'tap'
  | 'boing'
  | 'whoosh'
  | 'giggle'
  | 'coin'
  | 'balloon_pop'
  | 'fanfare'
  | 'slide_up'
  | 'slide_down_bonk'
  | 'turbo_rev'
  | 'screech';

export type VoiceEffectMode = 'chipmunk' | 'bear' | 'robot' | 'normal';

interface AudioSessionLike {
  type?: string;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private currentEl: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private playToken = 0;
  private volume = 1.0;
  private unlocked = false;

  public setVolume(vol: number) {
    this.volume = Math.max(0.1, Math.min(1.0, vol));
  }

  private getContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Must be called inside a user gesture (e.g. "Let's Play!" tap) to unlock
   * Web Audio & HTML5 audio playback cleanly on iOS Safari / Standalone PWA.
   */
  public async unlock(): Promise<void> {
    if (this.unlocked) return;
    try {
      const nav = navigator as Navigator & { audioSession?: AudioSessionLike };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
      const ctx = this.getContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      }
      this.unlocked = true;
    } catch {
      // Ignore if environment does not support Web Audio
    }
  }

  public stop(): void {
    this.playToken++;
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch {
        // ignore
      }
      this.currentSource = null;
    }
    if (this.currentEl) {
      this.currentEl.pause();
      this.currentEl.currentTime = 0;
      this.currentEl = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Plays an audio clip by key:
   * 1. Parent custom recording (IndexedDB)
   * 2. Pre-generated offline neural MP3 (public/audio/en/*.mp3)
   * 3. Browser SpeechSynthesis (en-US) fallback
   */
  public async play(key: string, options?: { rate?: number; fallbackText?: string }): Promise<void> {
    await this.unlock();
    this.stop();
    const token = ++this.playToken;
    const rate = options?.rate ?? 1.0;

    const customBlob = await getCustomAudio(key);
    if (token !== this.playToken) return;
    if (customBlob) {
      const url = URL.createObjectURL(customBlob);
      this.currentObjectUrl = url;
      const ok = await this.playUrl(url, rate, token);
      if (ok) return;
    }

    const meta = AUDIO_MANIFEST[key];
    if (meta?.url) {
      const ok = await this.playUrl(meta.url, rate, token);
      if (ok) return;
    }

    const text = options?.fallbackText ?? meta?.text;
    if (text && token === this.playToken) {
      await this.speakFallback(text, rate, token);
    }
  }

  /**
   * Plays back the child's own recorded voice with TRUE Talking-Tom pitch-shifting!
   * Uses Web Audio AudioBufferSourceNode so 'chipmunk' (1.42x) sounds hilariously squeaky
   * and 'bear' (0.78x) sounds goofy and deep!
   */
  public async playBlobWithEffect(blob: Blob, effect: VoiceEffectMode = 'chipmunk'): Promise<void> {
    await this.unlock();
    this.stop();
    const token = ++this.playToken;

    const ctx = this.getContext();
    if (ctx && effect !== 'normal') {
      try {
        const arrayBuf = await blob.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (token !== this.playToken) return;

        await new Promise<void>((resolve) => {
          const masterGain = ctx.createGain();
          masterGain.gain.value = Math.min(1.3, this.volume * 1.15);
          masterGain.connect(ctx.destination);

          const src = ctx.createBufferSource();
          src.buffer = audioBuf;
          src.playbackRate.value = effect === 'chipmunk' ? 1.42 : effect === 'bear' ? 0.78 : 1.12;
          this.currentSource = src;

          if (effect === 'robot') {
            // Playful dual-tap echo
            const delay = ctx.createDelay(0.5);
            delay.delayTime.value = 0.14;
            const fb = ctx.createGain();
            fb.gain.value = 0.35;
            src.connect(masterGain);
            src.connect(delay);
            delay.connect(fb);
            fb.connect(delay);
            delay.connect(masterGain);
          } else {
            src.connect(masterGain);
          }

          src.onended = () => {
            if (this.currentSource === src) this.currentSource = null;
            resolve();
          };
          src.start(0);
        });
        return;
      } catch {
        // Fallback to standard HTMLAudio playback below (e.g., if codec decode unsupported)
      }
    }

    const url = URL.createObjectURL(blob);
    this.currentObjectUrl = url;
    const rate = effect === 'chipmunk' ? 1.3 : effect === 'bear' ? 0.82 : 1.0;
    await this.playUrl(url, rate, token);
  }

  public async playBlob(blob: Blob, rate = 1.0): Promise<void> {
    await this.playBlobWithEffect(blob, rate > 1.08 ? 'chipmunk' : 'normal');
  }

  public async playSequence(keys: string[], gapMs = 200): Promise<void> {
    const seqToken = this.playToken + 1;
    for (let i = 0; i < keys.length; i++) {
      await this.play(keys[i]);
      if (this.playToken > seqToken + i + 2) return;
      if (i < keys.length - 1 && gapMs > 0) {
        await new Promise((r) => setTimeout(r, gapMs));
      }
    }
  }

  public async playRandomCheer(): Promise<void> {
    const cheers = ['cheer_1', 'cheer_2', 'cheer_3', 'cheer_4'];
    const pick = cheers[Math.floor(Math.random() * cheers.length)];
    await this.play(pick);
  }

  private playUrl(url: string, rate: number, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      const el = new Audio(url);
      el.preload = 'auto';
      el.volume = this.volume;
      el.playbackRate = rate;
      el.setAttribute('playsinline', 'true');
      this.currentEl = el;

      const finish = (ok: boolean) => {
        if (this.currentEl === el) {
          this.currentEl = null;
        }
        resolve(ok);
      };

      el.onended = () => finish(true);
      el.onerror = () => finish(false);

      const p = el.play();
      if (p) {
        p.catch(() => finish(false));
      }

      if (token !== this.playToken) {
        el.pause();
        finish(false);
      }
    });
  }

  private speakFallback(text: string, rate: number, token: number): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = Math.max(0.7, Math.min(1.2, rate * 0.96));
      utter.pitch = 1.25;
      utter.volume = this.volume;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      if (token === this.playToken) {
        window.speechSynthesis.speak(utter);
      } else {
        resolve();
      }
    });
  }

  /**
   * Expressive, tactile cartoon SFX synthesized zero-latency via Web Audio API.
   */
  public playSfx(name: SfxName): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const tone = (
        freqStart: number,
        freqEnd: number,
        dur: number,
        type: OscillatorType = 'sine',
        delay = 0,
        gainPeak = 0.24,
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now + delay);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.linearRampToValueAtTime(gainPeak * this.volume, now + delay + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      switch (name) {
        case 'tap':
          tone(540, 720, 0.07, 'sine', 0, 0.16);
          break;
        case 'boing':
          // Big rubber cartoon spring BOING-BOING!
          tone(180, 760, 0.16, 'sine', 0, 0.34);
          tone(760, 260, 0.11, 'sine', 0.12, 0.26);
          tone(260, 920, 0.16, 'triangle', 0.21, 0.28);
          break;
        case 'slide_up':
          // Classic cartoon slide whistle UP on giant jumps!
          tone(280, 1480, 0.32, 'sine', 0, 0.28);
          tone(1480, 1680, 0.09, 'triangle', 0.28, 0.22);
          break;
        case 'slide_down_bonk':
          // Hilarious cartoon fall whistle + comic BONK for "I can't fly!"
          tone(1100, 200, 0.36, 'sine', 0, 0.26);
          tone(240, 90, 0.14, 'triangle', 0.34, 0.34);
          tone(520, 380, 0.1, 'sine', 0.42, 0.2);
          break;
        case 'turbo_rev':
          // Race-car turbo revving up for FAST!
          tone(140, 440, 0.18, 'sawtooth', 0, 0.16);
          tone(320, 880, 0.22, 'sawtooth', 0.14, 0.18);
          break;
        case 'screech':
          // Tire screech + icy freeze chime for STOP!
          tone(1600, 920, 0.2, 'sawtooth', 0, 0.15);
          tone(1280, 1840, 0.14, 'sine', 0.16, 0.18);
          break;
        case 'bonk':
          tone(380, 150, 0.11, 'triangle', 0, 0.32);
          tone(480, 920, 0.16, 'sine', 0.06, 0.24);
          break;
        case 'pop':
          tone(420, 960, 0.09, 'sine', 0, 0.25);
          break;
        case 'balloon_pop':
          tone(180, 1100, 0.08, 'sawtooth', 0, 0.22);
          tone(880, 1480, 0.16, 'triangle', 0.06, 0.26);
          break;
        case 'whoosh':
          tone(900, 220, 0.24, 'sine', 0, 0.18);
          break;
        case 'giggle':
          tone(680, 880, 0.08, 'sine', 0, 0.2);
          tone(760, 980, 0.08, 'sine', 0.09, 0.2);
          tone(860, 1180, 0.11, 'sine', 0.18, 0.22);
          break;
        case 'coin':
          tone(988, 988, 0.08, 'square', 0, 0.12);
          tone(1319, 1319, 0.22, 'triangle', 0.08, 0.22);
          break;
        case 'star':
          tone(660, 880, 0.11, 'triangle', 0, 0.22);
          tone(880, 1320, 0.18, 'triangle', 0.08, 0.24);
          break;
        case 'fanfare':
        case 'cheer':
          tone(523, 523, 0.1, 'triangle', 0, 0.22);
          tone(659, 659, 0.1, 'triangle', 0.08, 0.22);
          tone(784, 784, 0.11, 'triangle', 0.16, 0.24);
          tone(1046, 1175, 0.28, 'sine', 0.25, 0.26);
          break;
        case 'magic':
          tone(440, 660, 0.11, 'sine', 0, 0.18);
          tone(660, 990, 0.12, 'sine', 0.07, 0.18);
          tone(990, 1480, 0.18, 'sine', 0.14, 0.2);
          break;
        case 'freeze':
          tone(820, 260, 0.2, 'sawtooth', 0, 0.14);
          tone(1200, 1200, 0.12, 'sine', 0.12, 0.14);
          break;
        case 'gentle':
          tone(340, 280, 0.12, 'sine', 0, 0.15);
          tone(280, 330, 0.14, 'sine', 0.11, 0.14);
          break;
      }
    } catch {
      // Ignore SFX errors
    }
  }
}

export const audioEngine = new AudioEngine();
