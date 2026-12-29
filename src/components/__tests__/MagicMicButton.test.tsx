import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MagicMicButton } from '../MagicMicButton';
import { audioEngine } from '../../core/audioEngine';
import * as voiceMod from '../../core/voiceInputEngine';

describe('MagicMicButton Functional Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(audioEngine, 'playSfx').mockImplementation(() => {});
    vi.spyOn(audioEngine, 'playBlobWithEffect').mockResolvedValue(true);
    vi.spyOn(voiceMod, 'isSecureMicContext').mockReturnValue(true);
    vi.spyOn(voiceMod, 'isMicSupported').mockReturnValue(true);
  });

  it('captures speech, plays cartoon voice echo, calls onSuccess, and returns to idle', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    let resolveCapture!: (r: voiceMod.VoiceCaptureResult) => void;
    const stopSpy = vi.fn(() => {
      resolveCapture({
        blob: new Blob(['audio'], { type: 'audio/mp4' }),
        spokeDetected: true,
        peakVolume: 0.45,
        transcript: 'that is a dog',
        keywordMatched: true,
      });
    });

    vi.spyOn(voiceMod, 'startVoiceCapture').mockImplementation((opts) => {
      queueMicrotask(() => opts?.onVolume?.(0.4));
      return {
        stop: stopSpy,
        promise: new Promise((resolve) => {
          resolveCapture = resolve;
        }),
      };
    });

    render(
      <MagicMicButton
        expectedKeywords={['dog']}
        enableVoiceEcho
        enableKeywordAsr
        label="SHOUT IT LOUD!"
        onSuccess={onSuccess}
      />,
    );

    const btn = screen.getByTestId('magic-mic-btn');
    await user.click(btn);
    expect(screen.getByText('Listening!')).toBeInTheDocument();
    expect(screen.getByTestId('mic-listening-meter')).toBeInTheDocument();

    // Tap again to stop
    await user.click(btn);
    expect(stopSpy).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(audioEngine.playBlobWithEffect).toHaveBeenCalledTimes(1);
    expect(screen.getByText('SHOUT IT LOUD!')).toBeInTheDocument();
  });

  it('shows actionable error alert on mic failure, NEVER calls onSuccess, and allows retrying', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    const startSpy = vi
      .spyOn(voiceMod, 'startVoiceCapture')
      .mockReturnValueOnce({
        stop: vi.fn(),
        promise: Promise.resolve({
          blob: null,
          spokeDetected: false,
          peakVolume: 0,
          transcript: '',
          keywordMatched: false,
          error: 'permission_denied',
        }),
      })
      .mockReturnValueOnce({
        stop: vi.fn(),
        promise: Promise.resolve({
          blob: new Blob(['ok'], { type: 'audio/mp4' }),
          spokeDetected: true,
          peakVolume: 0.5,
          transcript: 'cat',
          keywordMatched: true,
        }),
      });

    render(
      <MagicMicButton
        expectedKeywords={['cat']}
        enableVoiceEcho={false}
        enableKeywordAsr={false}
        onSuccess={onSuccess}
      />,
    );

    const btn = screen.getByTestId('magic-mic-btn');
    await user.click(btn);

    const alert = await screen.findByTestId('mic-error-banner');
    expect(alert).toHaveTextContent(/Microphone/i);
    expect(onSuccess).not.toHaveBeenCalled();

    // Retry works cleanly!
    await user.click(btn);
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(startSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId('mic-error-banner')).not.toBeInTheDocument();
  });

  it('prompts kindly when audio capture was completely silent instead of silently advancing', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    vi.spyOn(voiceMod, 'startVoiceCapture').mockReturnValue({
      stop: vi.fn(),
      promise: Promise.resolve({
        blob: null,
        spokeDetected: false,
        peakVolume: 0,
        transcript: '',
        keywordMatched: false,
      }),
    });

    render(
      <MagicMicButton
        expectedKeywords={['dog']}
        enableVoiceEcho
        enableKeywordAsr={false}
        onSuccess={onSuccess}
      />,
    );

    await user.click(screen.getByTestId('magic-mic-btn'));
    expect(await screen.findByTestId('mic-try-louder')).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('immediately stops the active microphone stream when unmounted while listening', async () => {
    const user = userEvent.setup();
    const stopSpy = vi.fn();

    vi.spyOn(voiceMod, 'startVoiceCapture').mockReturnValue({
      stop: stopSpy,
      promise: new Promise(() => {}),
    });

    const { unmount } = render(
      <MagicMicButton
        expectedKeywords={['dog']}
        enableVoiceEcho
        enableKeywordAsr={false}
        onSuccess={vi.fn()}
      />,
    );

    await user.click(screen.getByTestId('magic-mic-btn'));
    expect(screen.getByText('Listening!')).toBeInTheDocument();

    unmount();
    expect(stopSpy).toHaveBeenCalledTimes(1);
  });
});
