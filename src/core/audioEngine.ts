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

const MAX_CLIP_WAIT_MS = 15000;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private currentEl: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private pendingCancel: (() => void) | null = null;
  private playToken = 0;
  private sequenceToken = 0;
  private volume = 1.0;
  private unlocked = false;

  public setVolume(vol: number): void {
    this.volume = Math.max(0.1, Math.min(1.0, vol));
  }

  private setAudioSessionType(sessionType: 'play-and-record' | 'playback'): void {
    try {
      const nav = navigator as Navigator & { audioSession?: AudioSessionLike };
      if (nav.audioSession) {
        nav.audioSession.type = sessionType;
      }
    } catch {
      // Ignore browsers that reject unknown audioSession types
    }
  }

  /**
   * Returns (and creates/resumes if needed) the shared Web AudioContext.
   * Safe to call synchronously inside a user gesture handler.
   */
  public getSharedContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Must be called inside a user gesture (e.g. "Let's Play!" tap) to unlock
   * Web Audio & HTML5 audio playback cleanly on iOS Safari / Standalone PWA.
   * Uses 'play-and-record' so iOS 17+ NEVER blocks getUserMedia microphone capture!
   */
  public async unlock(): Promise<void> {
    this.setAudioSessionType('play-and-record');
    const ctx = this.getSharedContext();
    if (this.unlocked && (!ctx || ctx.state === 'running')) return;
    try {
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

  /**
   * Call SYNCHRONOUSLY inside a mic button tap handler BEFORE awaiting getUserMedia().
   * Stops any active playback, switches iOS audioSession to 'play-and-record',
   * and unlocks/resumes the shared AudioContext while still inside the user gesture stack.
   */
  public prepareForRecording(): AudioContext | null {
    this.stop();
    this.setAudioSessionType('play-and-record');
    const ctx = this.getSharedContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  }

  /**
   * Immediately halts any playing audio, speech, or pending sequence AND resolves
   * any awaiting play()/playSequence()/playBlobWithEffect() Promises so UI state never hangs!
   */
  public stop(): void {
    this.sequenceToken++;
    this.stopCurrentPlayback();
  }

  private stopCurrentPlayback(): void {
    this.playToken++;
    if (this.pendingCancel) {
      const cancel = this.pendingCancel;
      this.pendingCancel = null;
      cancel();
    }
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
      } catch {
        // ignore
      }
      this.currentSource = null;
    }
    if (this.currentEl) {
      try {
        this.currentEl.onended = null;
        this.currentEl.onerror = null;
        this.currentEl.pause();
        this.currentEl.currentTime = 0;
      } catch {
        // ignore
      }
      this.currentEl = null;
    }
    if (this.currentObjectUrl) {
      try {
        URL.revokeObjectURL(this.currentObjectUrl);
      } catch {
        // ignore
      }
      this.currentObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  /**
   * Plays an audio clip by key. Resolves to `true` if completed naturally,
   * or `false` if interrupted by `stop()` or another play call.
   * 1. Parent custom recording (IndexedDB)
   * 2. Pre-generated offline neural MP3 (public/audio/en/*.mp3)
   * 3. Browser SpeechSynthesis (en-US) fallback
   */
  public async play(
    key: string,
    options?: { rate?: number; fallbackText?: string },
  ): Promise<boolean> {
    this.sequenceToken++;
    return this.playSingle(key, options);
  }

  private async playSingle(
    key: string,
    options?: { rate?: number; fallbackText?: string },
  ): Promise<boolean> {
    this.stopCurrentPlayback();
    const token = ++this.playToken;
    const rate = options?.rate ?? 1.0;

    await this.unlock();
    if (token !== this.playToken) return false;

    let customBlob: Blob | null = null;
    try {
      customBlob = await getCustomAudio(key);
    } catch {
      customBlob = null;
    }
    if (token !== this.playToken) return false;

    if (customBlob) {
      const url = URL.createObjectURL(customBlob);
      this.currentObjectUrl = url;
      const result = await this.playUrl(url, rate, token);
      if (result === 'completed') return true;
      if (result === 'cancelled') return false;
    }

    const meta = AUDIO_MANIFEST[key];
    if (meta?.url) {
      const result = await this.playUrl(meta.url, rate, token);
      if (result === 'completed') return true;
      if (result === 'cancelled') return false;
    }

    const text = options?.fallbackText ?? meta?.text;
    if (text && token === this.playToken) {
      return this.speakFallback(text, rate, token);
    }
    return false;
  }

  /**
   * Plays back the child's own recorded voice with TRUE Talking-Tom pitch-shifting!
   * Uses Web Audio AudioBufferSourceNode so 'chipmunk' (1.42x) sounds hilariously squeaky
   * and 'bear' (0.78x) sounds goofy and deep!
   */
  public async playBlobWithEffect(
    blob: Blob,
    effect: VoiceEffectMode = 'chipmunk',
  ): Promise<boolean> {
    this.sequenceToken++;
    this.stopCurrentPlayback();
    const token = ++this.playToken;

    await this.unlock();
    if (token !== this.playToken) return false;

    const ctx = this.getSharedContext();
    if (ctx && effect !== 'normal' && typeof blob.arrayBuffer === 'function') {
      try {
        const arrayBuf = await blob.arrayBuffer();
        if (token !== this.playToken) return false;
        const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (token !== this.playToken) return false;

        const completed = await new Promise<boolean>((resolve) => {
          let settled = false;
          let safetyTimer: ReturnType<typeof setTimeout> | null = null;
          const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            if (safetyTimer) clearTimeout(safetyTimer);
            if (this.pendingCancel === cancelFn) this.pendingCancel = null;
            if (this.currentSource === src) this.currentSource = null;
            resolve(ok);
          };
          const cancelFn = () => finish(false);
          this.pendingCancel = cancelFn;

          const masterGain = ctx.createGain();
          masterGain.gain.value = Math.min(1.3, this.volume * 1.15);
          masterGain.connect(ctx.destination);

          const src = ctx.createBufferSource();
          src.buffer = audioBuf;
          const playbackRate = effect === 'chipmunk' ? 1.42 : effect === 'bear' ? 0.78 : 1.12;
          src.playbackRate.value = playbackRate;
          this.currentSource = src;

          if (effect === 'robot') {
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

          src.onended = () => finish(true);
          const expectedMs = Math.ceil(((audioBuf.duration || 4) / playbackRate) * 1000) + 1200;
          safetyTimer = setTimeout(() => finish(true), Math.min(MAX_CLIP_WAIT_MS, expectedMs));
          src.start(0);
        });
        return completed;
      } catch {
        if (token !== this.playToken) return false;
        // Fallback to standard HTMLAudio playback below (e.g., if codec decode unsupported)
      }
    }

    const url = URL.createObjectURL(blob);
    this.currentObjectUrl = url;
    const rate = effect === 'chipmunk' ? 1.3 : effect === 'bear' ? 0.82 : 1.0;
    const res = await this.playUrl(url, rate, token);
    return res === 'completed';
  }

  public async playBlob(blob: Blob, rate = 1.0): Promise<boolean> {
    return this.playBlobWithEffect(blob, rate > 1.08 ? 'chipmunk' : 'normal');
  }

  /**
   * Plays an ordered sequence of audio keys, aborting immediately if `stop()`
   * or another `play()` / `playSequence()` call interrupts it.
   */
  public async playSequence(keys: string[], gapMs = 200): Promise<boolean> {
    const mySeq = ++this.sequenceToken;
    for (let i = 0; i < keys.length; i++) {
      if (mySeq !== this.sequenceToken) return false;
      const ok = await this.playSingle(keys[i]);
      if (!ok || mySeq !== this.sequenceToken) return false;
      if (i < keys.length - 1 && gapMs > 0) {
        const waited = await this.waitAbortable(gapMs, mySeq);
        if (!waited || mySeq !== this.sequenceToken) return false;
      }
    }
    return mySeq === this.sequenceToken;
  }

  private waitAbortable(ms: number, mySeq: number): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (this.pendingCancel === cancelFn) this.pendingCancel = null;
        resolve(ok);
      };
      const cancelFn = () => finish(false);
      this.pendingCancel = cancelFn;
      const timer = setTimeout(() => finish(mySeq === this.sequenceToken), ms);
    });
  }

  public async playRandomCheer(): Promise<boolean> {
    const cheers = ['cheer_1', 'cheer_2', 'cheer_3', 'cheer_4'];
    const pick = cheers[Math.floor(Math.random() * cheers.length)];
    return this.play(pick);
  }

  private playUrl(
    url: string,
    rate: number,
    token: number,
  ): Promise<'completed' | 'error' | 'cancelled'> {
    return new Promise((resolve) => {
      if (token !== this.playToken) {
        resolve('cancelled');
        return;
      }

      let settled = false;
      let safetyTimer: ReturnType<typeof setTimeout> | null = null;
      const el = new Audio(url);
      el.preload = 'auto';
      el.volume = this.volume;
      el.playbackRate = rate;
      el.setAttribute('playsinline', 'true');
      this.currentEl = el;

      const finish = (outcome: 'completed' | 'error' | 'cancelled') => {
        if (settled) return;
        settled = true;
        if (safetyTimer) clearTimeout(safetyTimer);
        if (this.pendingCancel === cancelFn) this.pendingCancel = null;
        if (this.currentEl === el) {
          this.currentEl = null;
        }
        el.onended = null;
        el.onerror = null;
        resolve(outcome);
      };

      const cancelFn = () => {
        try {
          el.pause();
        } catch {
          // ignore
        }
        finish('cancelled');
      };

      this.pendingCancel = cancelFn;
      safetyTimer = setTimeout(() => finish('error'), MAX_CLIP_WAIT_MS);

      el.onended = () => finish('completed');
      el.onerror = () => finish('error');

      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => finish(token !== this.playToken ? 'cancelled' : 'error'));
        }
      } catch {
        finish('error');
      }

      if (token !== this.playToken) {
        cancelFn();
      }
    });
  }

  private speakFallback(text: string, rate: number, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (
        token !== this.playToken ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        resolve(false);
        return;
      }

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        if (this.pendingCancel === cancelFn) this.pendingCancel = null;
        resolve(ok);
      };
      const cancelFn = () => finish(false);
      this.pendingCancel = cancelFn;
      const safetyTimer = setTimeout(() => finish(true), 8000);

      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        utter.rate = Math.max(0.7, Math.min(1.2, rate * 0.96));
        utter.pitch = 1.15;
        utter.volume = this.volume;
        utter.onend = () => finish(true);
        utter.onerror = () => finish(false);
        if (token === this.playToken) {
          window.speechSynthesis.speak(utter);
        } else {
          finish(false);
        }
      } catch {
        finish(false);
      }
    });
  }

  /**
   * Expressive, tactile cartoon SFX synthesized zero-latency via Web Audio API.
   */
  public playSfx(name: SfxName): void {
    try {
      const ctx = this.getSharedContext();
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
          tone(180, 760, 0.16, 'sine', 0, 0.34);
          tone(760, 260, 0.11, 'sine', 0.12, 0.26);
          tone(260, 920, 0.16, 'triangle', 0.21, 0.28);
          break;
        case 'slide_up':
          tone(280, 1480, 0.32, 'sine', 0, 0.28);
          tone(1480, 1680, 0.09, 'triangle', 0.28, 0.22);
          break;
        case 'slide_down_bonk':
          tone(1100, 200, 0.36, 'sine', 0, 0.26);
          tone(240, 90, 0.14, 'triangle', 0.34, 0.34);
          tone(520, 380, 0.1, 'sine', 0.42, 0.2);
          break;
        case 'turbo_rev':
          tone(140, 440, 0.18, 'sawtooth', 0, 0.16);
          tone(320, 880, 0.22, 'sawtooth', 0.14, 0.18);
          break;
        case 'screech':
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
