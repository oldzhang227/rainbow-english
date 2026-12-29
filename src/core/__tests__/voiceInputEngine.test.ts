import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { audioEngine } from '../audioEngine';
import { startVoiceCapture } from '../voiceInputEngine';

function createMockStream() {
  const stopTrack = vi.fn();
  const stream = {
    getTracks: () => [{ stop: stopTrack }],
  } as unknown as MediaStream;
  return { stream, stopTrack };
}

function installMockAudioContext(sampleDeviation: number) {
  const disconnectSource = vi.fn();
  const disconnectAnalyser = vi.fn();
  const resume = vi.fn().mockResolvedValue(undefined);

  class MockAudioContext {
    public state = 'running';
    public destination = {};
    public currentTime = 0;
    public resume = resume;
    public close = vi.fn().mockResolvedValue(undefined);
    createBuffer() {
      return {};
    }
    createBufferSource() {
      return { buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    }
    createMediaStreamSource() {
      return { connect: vi.fn(), disconnect: disconnectSource };
    }
    createAnalyser() {
      return {
        fftSize: 16,
        disconnect: disconnectAnalyser,
        getByteTimeDomainData(arr: Uint8Array) {
          for (let i = 0; i < arr.length; i++) {
            arr[i] = i % 2 === 0 ? 128 + sampleDeviation : 128 - sampleDeviation;
          }
        },
      };
    }
  }

  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    writable: true,
    value: MockAudioContext,
  });

  return { disconnectSource, disconnectAnalyser, resume };
}

class MockMediaRecorder {
  public static shouldFailWithOptions = false;
  public static hangOnStop = false;
  public static lastInstance: MockMediaRecorder | null = null;
  public static isTypeSupported = vi.fn(() => true);

  public state: 'inactive' | 'recording' = 'inactive';
  public mimeType = 'audio/mp4';
  public ondataavailable: ((e: { data: Blob }) => void) | null = null;
  public onstop: (() => void) | null = null;
  public onerror: (() => void) | null = null;

  constructor(_stream: MediaStream, opts?: { mimeType?: string }) {
    if (opts?.mimeType && MockMediaRecorder.shouldFailWithOptions) {
      throw new Error('NotSupportedError');
    }
    MockMediaRecorder.lastInstance = this;
  }

  start() {
    this.state = 'recording';
    this.ondataavailable?.({ data: new Blob([new Uint8Array(1200)], { type: this.mimeType }) });
  }

  stop() {
    this.state = 'inactive';
    if (!MockMediaRecorder.hangOnStop) {
      queueMicrotask(() => this.onstop?.());
    }
  }
}

describe('VoiceInputEngine (iOS-safe mic capture, VAD, fallbacks, & errors)', () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalMediaRecorder = globalThis.MediaRecorder;
  const originalIsSecureContext = window.isSecureContext;

  beforeEach(() => {
    MockMediaRecorder.shouldFailWithOptions = false;
    MockMediaRecorder.hangOnStop = false;
    MockMediaRecorder.lastInstance = null;
    (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder = MockMediaRecorder;
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return window.setTimeout(() => cb(performance.now()), 16) as unknown as number;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: originalMediaDevices,
    });
    (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder = originalMediaRecorder;
    Object.defineProperty(window, 'isSecureContext', {
      configurable: true,
      value: originalIsSecureContext,
    });
  });

  it('synchronously prepares iOS audioSession & captures soft toddler voice + blob cleanly', async () => {
    const prepareSpy = vi.spyOn(audioEngine, 'prepareForRecording');
    const { stream, stopTrack } = createMockStream();
    installMockAudioContext(4); // Soft toddler voice (~0.03 RMS -> ~0.22 scaled!)

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const volumes: number[] = [];
    const handle = startVoiceCapture({
      warmupMs: 0,
      maxDurationMs: 2000,
      onVolume: (v) => volumes.push(v),
    });

    // Must be invoked synchronously inside user gesture!
    expect(prepareSpy).toHaveBeenCalledTimes(1);

    await new Promise((r) => setTimeout(r, 70));
    handle.stop();
    const res = await handle.promise;

    expect(res.error).toBeUndefined();
    expect(res.spokeDetected).toBe(true);
    expect(res.peakVolume).toBeGreaterThan(0.1);
    expect(res.blob).not.toBeNull();
    expect(volumes.some((v) => v > 0.1)).toBe(true);
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it('falls back to optionless MediaRecorder if mimeType constructor throws', async () => {
    MockMediaRecorder.shouldFailWithOptions = true;
    const { stream } = createMockStream();
    installMockAudioContext(8);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const handle = startVoiceCapture({ warmupMs: 0, maxDurationMs: 1000 });
    await new Promise((r) => setTimeout(r, 50));
    handle.stop();
    const res = await handle.promise;

    expect(res.error).toBeUndefined();
    expect(res.blob).not.toBeNull();
  });

  it('never hangs if iOS Safari MediaRecorder.stop() fails to fire onstop', async () => {
    MockMediaRecorder.hangOnStop = true;
    const { stream, stopTrack } = createMockStream();
    installMockAudioContext(10);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const handle = startVoiceCapture({ warmupMs: 0, maxDurationMs: 3000 });
    await new Promise((r) => setTimeout(r, 50));
    handle.stop();

    const res = await handle.promise;
    expect(res.error).toBeUndefined();
    expect(res.blob).not.toBeNull();
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it('classifies insecure_context, permission_denied, not_found, busy, and unsupported cleanly', async () => {
    // 1. Insecure HTTP context
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: false });
    let res = await startVoiceCapture().promise;
    expect(res.error).toBe('insecure_context');
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true });

    // 2. Unsupported browser
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined });
    res = await startVoiceCapture().promise;
    expect(res.error).toBe('unsupported');

    // 3. Permission denied
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error('denied'), { name: 'NotAllowedError' })),
      },
    });
    res = await startVoiceCapture().promise;
    expect(res.error).toBe('permission_denied');

    // 4. No microphone found
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error('missing'), { name: 'NotFoundError' })),
      },
    });
    res = await startVoiceCapture().promise;
    expect(res.error).toBe('not_found');

    // 5. Device busy
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error('busy'), { name: 'NotReadableError' })),
      },
    });
    res = await startVoiceCapture().promise;
    expect(res.error).toBe('busy');
  });
});
