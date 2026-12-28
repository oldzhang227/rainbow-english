export interface VoiceCaptureResult {
  blob: Blob | null;
  spokeDetected: boolean;
  peakVolume: number;
  transcript: string;
  keywordMatched: boolean;
  error?: 'permission_denied' | 'unsupported' | 'unknown';
}

export interface VoiceCaptureOptions {
  maxDurationMs?: number;
  silenceStopMs?: number;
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

export function isMicSupported(): boolean {
  return typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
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
  const candidates = [
    'audio/mp4', // Preferred on iOS Safari / iOS PWA
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export interface ActiveCaptureHandle {
  stop: () => void;
  promise: Promise<VoiceCaptureResult>;
}

/**
 * Dual-layer Voice Input Engine:
 * - Layer 1 (100% offline, iOS/Android/Windows): Web Audio VAD + MediaRecorder for playful echo & parent recordings.
 * - Layer 2 (optional): Browser / WebKit SpeechRecognition en-US keyword detection (never blocks or punishes on failure).
 */
export function startVoiceCapture(options: VoiceCaptureOptions = {}): ActiveCaptureHandle {
  const maxDurationMs = options.maxDurationMs ?? 4500;
  const silenceStopMs = options.silenceStopMs ?? 1100;
  const expectedKeywords = options.expectedKeywords ?? [];

  let stopFn: () => void = () => {};

  const promise = new Promise<VoiceCaptureResult>((resolve) => {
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
    let audioCtx: AudioContext | null = null;
    let recorder: MediaRecorder | null = null;
    let rafId = 0;
    let maxTimer: ReturnType<typeof setTimeout> | null = null;
    let recognition: SpeechRecognitionLike | null = null;

    const chunks: BlobPart[] = [];
    let spokeDetected = false;
    let peakVolume = 0;
    let lastVoiceAt = 0;
    let transcript = '';

    const cleanupStreams = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (maxTimer) clearTimeout(maxTimer);
      if (recognition) {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
        recognition = null;
      }
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      if (audioCtx) {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      options.onVolume?.(0);
    };

    const finalize = (blob: Blob | null, error?: VoiceCaptureResult['error']) => {
      if (finished) return;
      finished = true;
      cleanupStreams();
      resolve({
        blob,
        spokeDetected,
        peakVolume,
        transcript,
        keywordMatched: matchesKeywords(transcript, expectedKeywords),
        error,
      });
    };

    stopFn = () => {
      if (finished) return;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
          return;
        } catch {
          // fall through
        }
      }
      finalize(chunks.length > 0 ? new Blob(chunks) : null);
    };

    navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((mediaStream) => {
        if (finished) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;

        // Layer 1A: Web Audio Analyser for real-time kid soundwave & VAD
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          const source = audioCtx.createMediaStreamSource(mediaStream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);

          const data = new Uint8Array(analyser.fftSize);
          const tick = () => {
            if (finished) return;
            analyser.getByteTimeDomainData(data);
            let sumSq = 0;
            for (let i = 0; i < data.length; i++) {
              const norm = (data[i] - 128) / 128;
              sumSq += norm * norm;
            }
            const rms = Math.sqrt(sumSq / data.length);
            const scaled = Math.min(1, rms * 5.2);
            if (scaled > peakVolume) peakVolume = scaled;
            options.onVolume?.(scaled);

            const now = performance.now();
            if (scaled > 0.14) {
              spokeDetected = true;
              lastVoiceAt = now;
            } else if (spokeDetected && lastVoiceAt > 0 && now - lastVoiceAt > silenceStopMs) {
              stopFn();
              return;
            }
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        }

        // Layer 1B: MediaRecorder for echo playback & parent custom recording
        if (typeof MediaRecorder !== 'undefined') {
          const mimeType = pickSupportedMimeType();
          recorder = mimeType ? new MediaRecorder(mediaStream, { mimeType }) : new MediaRecorder(mediaStream);
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
          };
          recorder.onstop = () => {
            const type = recorder?.mimeType || mimeType || 'audio/mp4';
            const blob = chunks.length > 0 ? new Blob(chunks, { type }) : null;
            finalize(blob);
          };
          recorder.start();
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
        const name = err instanceof Error ? err.name : '';
        const errCode =
          name === 'NotAllowedError' || name === 'PermissionDeniedError' ? 'permission_denied' : 'unknown';
        finalize(null, errCode);
      });
  });

  return {
    stop: () => stopFn(),
    promise,
  };
}
