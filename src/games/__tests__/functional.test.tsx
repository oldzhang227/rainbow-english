import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { WEEK_5 } from '../../data/weeks/week5';
import { WEEK_6 } from '../../data/weeks/week6';
import { createInitialProgress } from '../../core/storage';
import { getInitialBoostIds } from '../../data/curriculum';
import { audioEngine } from '../../core/audioEngine';
import * as voiceMod from '../../core/voiceInputEngine';
import { WhackGame } from '../WhackGame';
import { TelescopeSpyGame } from '../TelescopeSpyGame';
import { MagicCurtainGame } from '../MagicCurtainGame';
import { PhonicsHuntGame } from '../PhonicsHuntGame';
import { SentenceStageGame } from '../SentenceStageGame';
import { ContrastActionGame } from '../ContrastActionGame';
import { ParentDashboard } from '../../pages/ParentDashboard';

describe('Full App & All 6 Mini-Games Functional Verification (Chapters 5 & 6)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(audioEngine, 'unlock').mockResolvedValue(undefined);
    vi.spyOn(audioEngine, 'play').mockResolvedValue(true);
    vi.spyOn(audioEngine, 'playSequence').mockResolvedValue(true);
    vi.spyOn(audioEngine, 'playRandomCheer').mockResolvedValue(true);
    vi.spyOn(audioEngine, 'playBlobWithEffect').mockResolvedValue(true);
    vi.spyOn(audioEngine, 'playSfx').mockImplementation(() => {});
    vi.spyOn(voiceMod, 'isSecureMicContext').mockReturnValue(true);
    vi.spyOn(voiceMod, 'isMicSupported').mockReturnValue(true);
    vi.spyOn(voiceMod, 'startVoiceCapture').mockImplementation(() => ({
      stop: vi.fn(),
      promise: Promise.resolve({
        blob: new Blob(['voice'], { type: 'audio/mp4' }),
        spokeDetected: true,
        peakVolume: 0.65,
        transcript: 'that is a dog',
        keywordMatched: true,
      }),
    }));
  });

  it('App: Splash -> Chapter 6 Home -> Switch to Chapter 5 -> Switch back to Chapter 6', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Splash shows Chapter 6 by default
    expect(screen.getByText(/Chapter 6 · Animals Far Away/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Let's Play!/i }));

    // Home Island shows Chapter 6 quest steps
    expect(await screen.findByText(/2\. Lookout Telescope/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Letters C\/c & P\/p/i)).toBeInTheDocument();

    // Switch to Chapter 5 in Chapter Directory
    await user.click(screen.getByRole('button', { name: /CH\.5/i }));
    expect(await screen.findByText(/2\. Fast · Slow · Stop!/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Letter T\/t Hunt/i)).toBeInTheDocument();

    // Switch back to Chapter 6
    await user.click(screen.getByRole('button', { name: /CH\.6/i }));
    expect(await screen.findByText(/2\. Lookout Telescope/i)).toBeInTheDocument();
  });

  it('Game 1 (WhackGame - Week 6): completes all 5 rounds with no frozen lock and unlocks sticker', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());
    const onCompleteRound = vi.fn().mockReturnValue(WEEK_6.stickers[0]);

    render(
      <WhackGame
        week={WEEK_6}
        mastery={progress.mastery}
        settings={progress.settings}
        onRecordResult={vi.fn()}
        onCompleteRound={onCompleteRound}
        onBack={vi.fn()}
      />,
    );

    for (let round = 0; round < 5; round++) {
      const promptBtn = await screen.findByText(/Show me “([^”]+)”!/i);
      const match = promptBtn.textContent?.match(/Show me “([^”]+)”!/i);
      expect(match).toBeTruthy();
      const targetWord = match![1];

      const cardBtn = screen.getByRole('button', { name: new RegExp(`^${targetWord}(\\s+${targetWord})?$`, 'i') });
      await user.click(cardBtn);

      const nextBtn = await screen.findByRole('button', { name: /^Next$/i });
      await user.click(nextBtn);
    }

    expect(onCompleteRound).toHaveBeenCalledWith(5);
    expect(await screen.findByText(/Woohoo! Super Star!/i)).toBeInTheDocument();
    expect(screen.getByText(/New Sticker Unlocked!/i)).toBeInTheDocument();
  });

  it('Game 2 (Chapter 6 TelescopeSpyGame): spots all 5 distant animals, uses Magic Mic, and completes', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());
    const onCompleteRound = vi.fn().mockReturnValue(WEEK_6.stickers[2]);

    render(
      <TelescopeSpyGame
        hero="wukong"
        settings={progress.settings}
        onRecordResult={vi.fn()}
        onCompleteRound={onCompleteRound}
        onBack={vi.fn()}
      />,
    );

    const expectedOrder = ['dog', 'penguin', 'horse', 'cat', 'bull'];
    for (let i = 0; i < expectedOrder.length; i++) {
      const animal = expectedOrder[i];
      await user.click(screen.getByTestId(`spy-spot-${animal}`));
      expect(await screen.findByText(/ZOOMED IN!/i)).toBeInTheDocument();

      if (i === 0) {
        // Test Magic Mic bonus on first animal!
        await user.click(screen.getByTestId('magic-mic-btn'));
        await waitFor(() => expect(screen.getByTestId('spy-spot-penguin')).toBeInTheDocument(), {
          timeout: 2000,
        });
      } else {
        const nextBtn = await screen.findByRole('button', { name: /Next/i });
        await user.click(nextBtn);
      }
    }

    expect(onCompleteRound).toHaveBeenCalledWith(5);
    expect(await screen.findByText(/Woohoo! Super Star!/i)).toBeInTheDocument();
    expect(screen.getByText(/New Sticker Unlocked!/i)).toBeInTheDocument();
  });

  it('Game 3 (MagicCurtainGame - Week 6): switches cleanly to Rhythm Guess without stale timers', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());
    const onRecordResult = vi.fn();

    render(
      <MagicCurtainGame
        week={WEEK_6}
        mastery={progress.mastery}
        highWinRateMode
        onRecordResult={onRecordResult}
        onCompleteRound={vi.fn().mockReturnValue(WEEK_6.stickers[0])}
        onBack={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Rhythm Guess/i }));
    const dogBtn = await screen.findByRole('button', { name: /^dog(\s+dog)?$/i });
    await user.click(dogBtn);
    expect(onRecordResult).toHaveBeenCalled();
  });

  it('Game 4 (PhonicsHuntGame - Week 6 Dual C/c & P/p): switches letters & tabs without freezing locks', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());

    render(
      <PhonicsHuntGame
        phonics={WEEK_6.phonics}
        extraPhonics={WEEK_6.extraPhonics}
        settings={progress.settings}
        onRecordResult={vi.fn()}
        onCompleteRound={vi.fn().mockReturnValue(WEEK_6.stickers[1])}
        onBack={vi.fn()}
      />,
    );

    // Starts on C/c
    expect(screen.getByText(/Pop Big C!/i)).toBeInTheDocument();

    // Switch to P/p letter
    await user.click(screen.getByRole('button', { name: /Letter P\/p/i }));
    expect(await screen.findByText(/Pop Big P!/i)).toBeInTheDocument();

    // Switch to Hear /p/ Sound detective stage -> buttons must be unlocked & interactive
    await user.click(screen.getByRole('button', { name: /2\. Hear \/p\/ Sound/i }));
    const yesBtn = await screen.findByRole('button', { name: /Yes! \/p\//i });
    expect(yesBtn).not.toBeDisabled();
  });

  it('Game 5 (SentenceStageGame - Week 6): voice input 3x combo works + Captain commands work', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());
    const onRecordResult = vi.fn();

    render(
      <SentenceStageGame
        week={WEEK_6}
        settings={progress.settings}
        hero="wukong"
        onSelectHero={vi.fn()}
        onRecordResult={onRecordResult}
        onCompleteRound={vi.fn().mockReturnValue(WEEK_6.stickers[0])}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText("What's that?")).toBeInTheDocument();
    const micBtn = screen.getByTestId('magic-mic-btn');

    // Shout 1x, 2x, 3x!
    await user.click(micBtn);
    expect(await screen.findByText(/SHOUT IT LOUDER/i)).toBeInTheDocument();
    await user.click(micBtn);
    expect(await screen.findByText(/ONE LAST/i)).toBeInTheDocument();
    await user.click(micBtn);
    expect(await screen.findByText(/MEGA 3x GIANT HERO/i)).toBeInTheDocument();

    // Switch to Pup Captain and test Week 6 commands
    await user.click(screen.getByRole('button', { name: /Pup Captain/i }));
    await user.click(screen.getByRole('button', { name: /penguin\s+Penguin!/i }));
    expect(screen.getByText(/That is a penguin!/i)).toBeInTheDocument();
  });

  it('Game 2 (Chapter 5 ContrastActionGame): completes Fast/Slow/Stop step cleanly', async () => {
    const user = userEvent.setup();
    const onRecordResult = vi.fn();

    render(
      <ContrastActionGame
        hero="chase"
        onRecordResult={onRecordResult}
        onCompleteRound={vi.fn().mockReturnValue(WEEK_5.stickers[0])}
        onBack={vi.fn()}
      />,
    );

    const fastBtn = screen.getByRole('button', { name: /^FAST!$/i });
    await user.click(fastBtn);
    await user.click(fastBtn);
    await user.click(fastBtn);

    expect(onRecordResult).toHaveBeenCalledWith('w5-fast', true);
  });

  it('ParentDashboard: unlocks arithmetic gate, shows Chapter 6 dual phonics, and handles voice studio error', async () => {
    const user = userEvent.setup();
    const progress = createInitialProgress(getInitialBoostIds());
    const onToggleBoost = vi.fn();

    render(
      <ParentDashboard
        week={WEEK_6}
        progress={progress}
        onToggleBoost={onToggleBoost}
        onUpdateSettings={vi.fn()}
        onImportProgress={vi.fn()}
        onResetProgress={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    // Solve arithmetic gate dynamically
    const equation = screen.getByText(/\d+\s*\+\s*\d+\s*=\s*\?/);
    const [a, b] = equation.textContent!.match(/\d+/g)!.map(Number);
    await user.click(screen.getByRole('button', { name: String(a + b) }));

    // Unlocked: shows both C/c and P/p phonics
    expect(await screen.findByText(/字母 C\/c 认读与音素/i)).toBeInTheDocument();
    expect(screen.getByText(/字母 P\/p 认读与音素/i)).toBeInTheDocument();

    // Test Voice Studio mic permission error feedback
    vi.spyOn(voiceMod, 'startVoiceCapture').mockReturnValueOnce({
      stop: vi.fn(),
      promise: Promise.resolve({
        blob: null,
        spokeDetected: false,
        peakVolume: 0,
        transcript: '',
        keywordMatched: false,
        error: 'permission_denied',
      }),
    });

    await user.click(screen.getByRole('button', { name: /语音工坊/i }));
    const recordBtns = screen.getAllByRole('button', { name: /录音/i });
    await user.click(recordBtns[0]);
    expect(await screen.findByText(/麦克风权限被拒绝/i)).toBeInTheDocument();
  });
});
