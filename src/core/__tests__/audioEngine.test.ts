import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { audioEngine } from '../audioEngine';

vi.mock('../storage', () => ({
  getCustomAudio: vi.fn().mockResolvedValue(null),
}));

class MockAudioElement {
  public src: string;
  public preload = '';
  public volume = 1;
  public playbackRate = 1;
  public currentTime = 0;
  public onended: (() => void) | null = null;
  public onerror: (() => void) | null = null;
  public paused = false;
  public static instances: MockAudioElement[] = [];

  constructor(url: string) {
    this.src = url;
    MockAudioElement.instances.push(this);
  }

  setAttribute() {}

  play(): Promise<void> {
    this.paused = false;
    return Promise.resolve();
  }

  pause(): void {
    this.paused = true;
  }

  triggerEnd(): void {
    this.onended?.();
  }
}

describe('AudioEngine (iOS mic-safe session & non-hanging cancellation)', () => {
  const originalAudio = globalThis.Audio;

  beforeEach(() => {
    MockAudioElement.instances = [];
    (globalThis as unknown as { Audio: unknown }).Audio = MockAudioElement;
  });

  afterEach(() => {
    audioEngine.stop();
    (globalThis as unknown as { Audio: unknown }).Audio = originalAudio;
  });

  it('uses play-and-record audioSession (never playback-only) so iOS 17+ never blocks the mic', async () => {
    const audioSession = { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', {
      configurable: true,
      writable: true,
      value: audioSession,
    });

    await audioEngine.unlock();
    expect(audioSession.type).toBe('play-and-record');

    audioEngine.prepareForRecording();
    expect(audioSession.type).toBe('play-and-record');
  });

  it('immediately resolves pending play() to false when stop() is called (never hangs UI locks)', async () => {
    const playPromise = audioEngine.play('word_dog');
    // Wait a tick for MockAudioElement to be created
    await new Promise((r) => setTimeout(r, 20));
    expect(MockAudioElement.instances.length).toBe(1);

    // Interrupt playback with stop() — pause() alone does NOT fire onended!
    audioEngine.stop();
    const completed = await playPromise;
    expect(completed).toBe(false);
    expect(MockAudioElement.instances[0].paused).toBe(true);
  });

  it('plays ALL 3 clips in playSequence() in order and aborts cleanly on stop()', async () => {
    const seqPromise = audioEngine.playSequence(['word_dog', 'word_cat', 'word_penguin'], 10);

    // Finish clip 1
    await vi.waitFor(() => expect(MockAudioElement.instances.length).toBe(1));
    MockAudioElement.instances[0].triggerEnd();

    // Finish clip 2
    await vi.waitFor(() => expect(MockAudioElement.instances.length).toBe(2));
    MockAudioElement.instances[1].triggerEnd();

    // Finish clip 3 (previously broken by seqToken + i + 2 math!)
    await vi.waitFor(() => expect(MockAudioElement.instances.length).toBe(3));
    MockAudioElement.instances[2].triggerEnd();

    expect(await seqPromise).toBe(true);

    // Now verify mid-sequence cancellation aborts immediately
    MockAudioElement.instances = [];
    const cancelledSeq = audioEngine.playSequence(['word_dog', 'word_cat', 'word_penguin'], 10);
    await vi.waitFor(() => expect(MockAudioElement.instances.length).toBe(1));
    audioEngine.stop();
    expect(await cancelledSeq).toBe(false);
    expect(MockAudioElement.instances.length).toBe(1);
  });

  it('plays recorded voice blob via fallback HTMLAudio when Web Audio decode fails', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/mp4' });
    const p = audioEngine.playBlobWithEffect(blob, 'chipmunk');

    await vi.waitFor(() => expect(MockAudioElement.instances.length).toBe(1));
    expect(MockAudioElement.instances[0].playbackRate).toBeCloseTo(1.3, 1);
    MockAudioElement.instances[0].triggerEnd();

    expect(await p).toBe(true);
  });
});
