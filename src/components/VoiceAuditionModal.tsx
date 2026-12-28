import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Headphones, Play, Square, X } from 'lucide-react';
import { audioEngine } from '../core/audioEngine';

export interface VoiceOptionMeta {
  id: string;
  num: number;
  title: string;
  tag: string;
  voiceId: string;
  desc: string;
  emoji: string;
  accent: string;
}

export const VOICE_CANDIDATES: VoiceOptionMeta[] = [
  {
    id: 'steve_ryan',
    num: 0,
    title: '⭐ Steve风 A款 · 纯正英伦活力大叔 (Ryan)',
    tag: '最贴近WOW English',
    voiceId: 'en-GB-RyanNeural',
    desc: '经典英式男声 + Steve招牌“Hello! Hello! Look! Brilliant!”戏剧停顿语调',
    emoji: '🎩',
    accent: 'border-red-400 bg-red-50/80 ring-2 ring-red-200',
  },
  {
    id: 'steve_william',
    num: 0,
    title: '⭐ Steve风 B款 · 超拟人幽默大叔 (William)',
    tag: '新一代大模型',
    voiceId: 'en-AU-WilliamMultilingualNeural',
    desc: '微软最新超拟人英联邦活泼男声，声音饱满自然有感染力、极像真人互动大叔',
    emoji: '🎬',
    accent: 'border-orange-400 bg-orange-50/80 ring-2 ring-orange-200',
  },
  {
    id: 'steve_oliver',
    num: 0,
    title: '⭐ Steve风 C款 · 温暖英伦故事大叔 (Oliver)',
    tag: '亲切英式',
    voiceId: 'en-GB-OliverNeural',
    desc: '温柔清晰的标准英式男声，语速舒服、特别适合带着 3-4 岁宝宝慢慢跟读',
    emoji: '🫖',
    accent: 'border-emerald-400 bg-emerald-50/80 ring-2 ring-emerald-200',
  },
  {
    id: 'ava',
    num: 1,
    title: '1号 · 温暖绘本外教姐姐',
    tag: '超拟人美音',
    voiceId: 'en-US-AvaMultilingualNeural',
    desc: '最新一代大模型拟人女声，自然有情绪、最像真人母语绘本老师',
    emoji: '🌟',
    accent: 'border-amber-300 bg-amber-50/70',
  },
  {
    id: 'emma',
    num: 2,
    title: '2号 · 阳光元气美音姐姐',
    tag: '清晰活泼',
    voiceId: 'en-US-EmmaMultilingualNeural',
    desc: '清亮明快、咬字极清晰，类似 YouTube 爆款儿童英语老师 Ms. Rachel 风格',
    emoji: '☀️',
    accent: 'border-sky-300 bg-sky-50/70',
  },
  {
    id: 'ana',
    num: 3,
    title: '3号 · 萌系卡通小童声（纯净原声）',
    tag: '卡通可爱',
    voiceId: 'en-US-AnaNeural',
    desc: '去掉之前刺耳拉调的纯正童声原声，像小伙伴/小狗亲自跟茗泽对话',
    emoji: '🐾',
    accent: 'border-pink-300 bg-pink-50/70',
  },
  {
    id: 'hollie',
    num: 4,
    title: '4号 · 清新纯正英伦姐姐',
    tag: '英式发音',
    voiceId: 'en-GB-LibbyNeural',
    desc: '类似《小猪佩奇》的温柔英式英语，活泼亲切、节奏轻快',
    emoji: '🇬🇧',
    accent: 'border-violet-300 bg-violet-50/70',
  },
  {
    id: 'andrew',
    num: 5,
    title: '5号 · 暖男大哥哥 / 莱德队长',
    tag: '超拟人男声',
    voiceId: 'en-US-AndrewMultilingualNeural',
    desc: '温和有磁性的新一代拟人美音男声，像汪汪队莱德队长或温柔外教哥哥',
    emoji: '🚓',
    accent: 'border-blue-300 bg-blue-50/70',
  },
  {
    id: 'roger',
    num: 6,
    title: '6号 · 幽默活泼卡通大叔',
    tag: '戏剧张力',
    voiceId: 'en-US-RogerNeural',
    desc: '声音自带动画片搞笑解说感与戏剧表现力，很抓小男孩注意力',
    emoji: '🎪',
    accent: 'border-orange-300 bg-orange-50/70',
  },
];

interface VoiceAuditionModalProps {
  onClose: () => void;
}

export const VoiceAuditionModal: React.FC<VoiceAuditionModalProps> = ({ onClose }) => {
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const elRef = useRef<HTMLAudioElement | null>(null);

  const stopSample = () => {
    if (elRef.current) {
      elRef.current.pause();
      elRef.current.currentTime = 0;
      elRef.current = null;
    }
    setPlayingKey(null);
  };

  const playSample = async (sampleKey: string) => {
    await audioEngine.unlock();
    audioEngine.stop();
    if (playingKey === sampleKey) {
      stopSample();
      return;
    }
    stopSample();
    setPlayingKey(sampleKey);

    const el = new Audio(`./audio/samples/${sampleKey}.mp3`);
    el.setAttribute('playsinline', 'true');
    elRef.current = el;
    el.onended = () => setPlayingKey((k) => (k === sampleKey ? null : k));
    el.onerror = () => setPlayingKey((k) => (k === sampleKey ? null : k));
    void el.play().catch(() => setPlayingKey(null));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-3 sm:p-5">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-2xl max-h-[88dvh] rounded-[2rem] bg-white border-4 border-blue-300 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-sky-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-6 h-6" />
            <div>
              <h2 className="text-lg sm:text-xl font-black">🎩 配音试听对比（置顶 3 款 WOW English 英伦大叔风）</h2>
              <p className="text-xs text-white/90 font-semibold">
                点下面按钮试听对比，告诉我您喜欢几号（也可以“2款混搭”，例如姐姐提问 + 童声回答）！
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSample();
              onClose();
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {VOICE_CANDIDATES.map((v) => {
            const keyA = `${v.id}_a`;
            const keyB = `${v.id}_b`;
            return (
              <div
                key={v.id}
                className={`rounded-2xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${v.accent}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xl">{v.emoji}</span>
                    <span className="font-black text-slate-800 text-sm sm:text-base">{v.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white text-blue-700 text-[11px] font-extrabold border border-blue-200">
                      {v.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-semibold mt-1">{v.desc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void playSample(keyA)}
                    className={`px-3.5 py-2 rounded-xl font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm transition ${
                      playingKey === keyA
                        ? 'bg-rose-500 text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {playingKey === keyA ? (
                      <Square className="w-3.5 h-3.5 fill-white" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-white" />
                    )}
                    <span>试听1 (踢球)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void playSample(keyB)}
                    className={`px-3.5 py-2 rounded-xl font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm transition ${
                      playingKey === keyB
                        ? 'bg-rose-500 text-white'
                        : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    {playingKey === keyB ? (
                      <Square className="w-3.5 h-3.5 fill-white" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-blue-600" />
                    )}
                    <span>试听2 (问答)</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
