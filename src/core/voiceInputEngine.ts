import { audioEngine } from './audioEngine';

export type VoiceCaptureError =
  | 'insecure_context'
  | 'permission_denied'
  | 'not_found'
  | 'busy'
  | 'unsupported'
  | 'unknown';

export interface VoiceCaptureResult {
  blob: Blob | null;
  spokeDetected: boolean;
  peakVolume: number;
  transcript: string;
  keywordMatched: boolean;
  error?: VoiceCaptureError;
}

export interface VoiceCaptureOptions {
  maxDurationMs?: number;
  silenceStopMs?: number;
  /** Initial grace period (ms) before VAD starts counting speech so tap/SFX clicks don't false-trigger. */
  warmupMs?: number;
  enableKeywordAsr?: boolean;
  expectedKeywords?: string[];
  onVolume?: (level: number) => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSecureMicContext(): boolean {
  if (typeof window === 'undefined') return true;
  return window.isSecureContext !== false;
}

export function isMicSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function')
  );
}

export function isAsrSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function matchesKeywords(transcript: string, expectedKeywords: string[]): boolean {
  if (!transcript.trim() || expectedKeywords.length === 0) return false;
  const normalized = transcript.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ');
  return expectedKeywords.some((kw) => {
    const cleanKw = kw.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').trim();
    return cleanKw.length > 0 && normalized.includes(cleanKw);
  });
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  if (typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const candidates = [
    'audio/mp4', // Preferred on iOS Safari / iOS PWA
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // ignore
    }
  }
  return '';
}

function classifyMediaError(err: unknown): VoiceCaptureError {
  const name =
    err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return 'permission_denied';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'not_found';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return 'busy';
  }
  return 'unknown';
}

async function acquireMicStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    const name =
      err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
    if (name === 'OverconstrainedError' || name === 'TypeError' || name === 'ConstraintNotSatisfiedError') {
      return navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw err;
  }
}

export interface ActiveCaptureHandle {
  stop: () => void;
  promise: Promise<VoiceCaptureResult>;
}

/**
 * Dual-layer Voice Input Engine (iOS Safari / iOS PWA / Android / Windows):
 * - Calls audioEngine.prepareForRecording() SYNCHRONOUSLY inside user gesture so iOS 17+
 *   switches to 'play-and-record' and keeps the shared AudioContext unlocked & running!
 * - Layer 1 (100% offline): Shared Web Audio VAD + resilient MediaRecorder with stop-timeout safety.
 * - Layer 2 (optional): Browser / WebKit SpeechRecognition en-US keyword detection (non-blocking).
 */
export function startVoiceCapture(options: VoiceCaptureOptions = {}): ActiveCaptureHandle {
  const maxDurationMs = options.maxDurationMs ?? 4500;
  const silenceStopMs = options.silenceStopMs ?? 1100;
  const warmupMs = options.warmupMs ?? 180;
  const expectedKeywords = options.expectedKeywords ?? [];

  // CRITICAL: Synchronously prepare iOS audioSession ('play-and-record') & resume AudioContext
  // inside the user tap gesture BEFORE any async getUserMedia() hop!
  const sharedCtx = audioEngine.prepareForRecording();

  let stopFn: () => void = () => {};

  const promise = new Promise<VoiceCaptureResult>((resolve) => {
    if (!isSecureMicContext()) {
      resolve({
        blob: null,
        spokeDetected: false,
        peakVolume: 0,
        transcript: '',
        keywordMatched: false,
        error: 'insecure_context',
      });
      return;
    }

    if (!isMicSupported()) {
      resolve({
        blob: null,
        spokeDetected: false,
        peakVolume: 0,
        transcript: '',
        keywordMatched: false,
        error: 'unsupported',
      });
      return;
    }

    let finished = false;
    let stream: MediaStream | null = null;
    let ownsAudioCtx = false;
    let audioCtx: AudioContext | null = sharedCtx;
    let sourceNode: MediaStreamAudioSourceNode | null = null;
    let analyserNode: AnalyserNode | null = null;
    let recorder: MediaRecorder | null = null;
    let rafId = 0;
    let maxTimer: ReturnType<typeof setTimeout> | null = null;
    let stopSafetyTimer: ReturnType<typeof setTimeout> | null = null;
    let recognition: SpeechRecognitionLike | null = null;
    let pickedMime = '';

    const chunks: BlobPart[] = [];
    let spokeDetected = false;
    let peakVolume = 0;
    let lastVoiceAt = 0;
    let transcript = '';

    const cleanupStreams = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (maxTimer) {
        clearTimeout(maxTimer);
        maxTimer = null;
      }
      if (stopSafetyTimer) {
        clearTimeout(stopSafetyTimer);
        stopSafetyTimer = null;
      }
      if (recognition) {
        try {
          recognition.onresult = null;
          recognition.onerror = null;
          recognition.stop();
        } catch {
          // ignore
        }
        recognition = null;
      }
      if (sourceNode) {
        try {
          sourceNode.disconnect();
        } catch {
          // ignore
        }
        sourceNode = null;
      }
      if (analyserNode) {
        try {
          analyserNode.disconnect();
        } catch {
          // ignore
        }
        analyserNode = null;
      }
      if (stream) {
        stream.getTracks().forEach((t) => {
          try {
            t.stop();
          } catch {
            // ignore
          }
        });
        stream = null;
      }
      if (ownsAudioCtx && audioCtx) {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      options.onVolume?.(0);
    };

    const finalize = (blob: Blob | null, error?: VoiceCaptureError) => {
      if (finished) return;
      finished = true;
      cleanupStreams();

      // Generous fallback for quiet toddler voices on iPad when a real non-empty clip was captured
      const effectiveSpoke =
        spokeDetected ||
        transcript.length > 0 ||
        peakVolume >= 0.045 ||
        Boolean(blob && blob.size > 800 && peakVolume >= 0.02);

      resolve({
        blob,
        spokeDetected: effectiveSpoke,
        peakVolume,
        transcript,
        keywordMatched: matchesKeywords(transcript, expectedKeywords),
        error,
      });
    };

    const buildBlob = (): Blob | null => {
      if (chunks.length === 0) return null;
      const type = recorder?.mimeType || pickedMime || 'audio/mp4';
      return new Blob(chunks, { type });
    };

    stopFn = () => {
      if (finished) return;
      if (recorder && recorder.state !== 'inactive') {
        try {
          // Safety fallback in case iOS Safari MediaRecorder.stop() never fires onstop
          if (!stopSafetyTimer) {
            stopSafetyTimer = setTimeout(() => {
              finalize(buildBlob());
            }, 600);
          }
          recorder.stop();
          return;
        } catch {
          // fall through
        }
      }
      finalize(buildBlob());
    };

    acquireMicStream()
      .then(async (mediaStream) => {
        if (finished) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;
        const startedAt = performance.now();

        // Layer 1A: Web Audio Analyser for real-time kid soundwave & toddler-friendly VAD
        try {
          if (!audioCtx || audioCtx.state === 'closed') {
            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (AudioCtx) {
              audioCtx = new AudioCtx();
              ownsAudioCtx = true;
            }
          }
          if (audioCtx) {
            if (audioCtx.state === 'suspended') {
              await audioCtx.resume().catch(() => {});
            }
            if (finished) {
              cleanupStreams();
              return;
            }
            sourceNode = audioCtx.createMediaStreamSource(mediaStream);
            analyserNode = audioCtx.createAnalyser();
            analyserNode.fftSize = 512;
            sourceNode.connect(analyserNode);

            const data = new Uint8Array(analyserNode.fftSize);
            const tick = () => {
              if (finished || !analyserNode) return;
              analyserNode.getByteTimeDomainData(data);
              let sumSq = 0;
              for (let i = 0; i < data.length; i++) {
                const norm = (data[i] - 128) / 128;
                sumSq += norm * norm;
              }
              const rms = Math.sqrt(sumSq / data.length);
              // Sensitive scaling tuned for 3-4yo toddler voices at iPad arm's length
              const scaled = Math.min(1, rms * 7.2);
              const now = performance.now();
              const pastWarmup = now - startedAt >= warmupMs;

              if (pastWarmup) {
                if (scaled > peakVolume) peakVolume = scaled;
                options.onVolume?.(scaled);

                if (scaled >= 0.055) {
                  spokeDetected = true;
                  lastVoiceAt = now;
                } else if (spokeDetected && lastVoiceAt > 0 && now - lastVoiceAt > silenceStopMs) {
                  stopFn();
                  return;
                }
              }
              rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
          }
        } catch {
          // Never fail capture if Web Audio analyser cannot attach; MediaRecorder still works!
        }

        // Layer 1B: Resilient MediaRecorder with fallback for codec quirks on iOS/desktop
        if (typeof MediaRecorder !== 'undefined') {
          pickedMime = pickSupportedMimeType();
          try {
            recorder = pickedMime
              ? new MediaRecorder(mediaStream, { mimeType: pickedMime })
              : new MediaRecorder(mediaStream);
          } catch {
            try {
              pickedMime = '';
              recorder = new MediaRecorder(mediaStream);
            } catch {
              recorder = null;
            }
          }

          if (recorder) {
            recorder.ondataavailable = (e) => {
              if (e.data && e.data.size > 0) chunks.push(e.data);
            };
            recorder.onerror = () => {
              finalize(buildBlob());
            };
            recorder.onstop = () => {
              finalize(buildBlob());
            };
            try {
              recorder.start(250);
            } catch {
              try {
                recorder.start();
              } catch {
                recorder = null;
              }
            }
          }
        }

        // Layer 2: Optional SpeechRecognition (non-blocking)
        if (options.enableKeywordAsr && isAsrSupported()) {
          try {
            const w = window as unknown as {
              SpeechRecognition?: new () => SpeechRecognitionLike;
              webkitSpeechRecognition?: new () => SpeechRecognitionLike;
            };
            const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
            if (Ctor) {
              recognition = new Ctor();
              recognition.lang = 'en-US';
              recognition.interimResults = true;
              recognition.continuous = false;
              recognition.onresult = (event) => {
                let combined = '';
                for (let i = 0; i < event.results.length; i++) {
                  combined += ' ' + event.results[i][0].transcript;
                }
                transcript = combined.trim();
                if (transcript) spokeDetected = true;
              };
              recognition.onerror = () => {
                // Gracefully ignore ASR failures offline or in noisy rooms
              };
              recognition.start();
            }
          } catch {
            // Never disrupt Layer 1
          }
        }

        maxTimer = setTimeout(() => stopFn(), maxDurationMs);
      })
      .catch((err: unknown) => {
        finalize(null, classifyMediaError(err));
      });
  });

  return {
    stop: () => stopFn(),
    promise,
  };
}
