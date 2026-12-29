import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Flame,
  Headphones,
  Mic,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import { APP_VERSION, forceRefreshApp } from '../core/pwaUpdate';
import { VoiceAuditionModal } from '../components/VoiceAuditionModal';
import type { AppProgress, ParentSettings, WeekUnit } from '../data/types';
import { getItemMastery, getMasteryLevel } from '../core/masteryEngine';
import { audioEngine } from '../core/audioEngine';
import {
  deleteCustomAudio,
  exportProgressJson,
  listCustomAudioKeys,
  parseProgressBackup,
  saveCustomAudio,
} from '../core/storage';
import { isAsrSupported, startVoiceCapture, type ActiveCaptureHandle } from '../core/voiceInputEngine';

interface ParentDashboardProps {
  week: WeekUnit;
  progress: AppProgress;
  onToggleBoost: (itemId: string) => void;
  onUpdateSettings: (patch: Partial<ParentSettings>) => void;
  onImportProgress: (next: AppProgress) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

type TabKey = 'report' | 'voice' | 'settings' | 'backup';

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  week,
  progress,
  onToggleBoost,
  onUpdateSettings,
  onImportProgress,
  onResetProgress,
  onBack,
}) => {
  // Simple arithmetic parental gate so a 3-4yo won't enter Chinese UI
  const gate = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 5);
    const b = 2 + Math.floor(Math.random() * 4);
    const ans = a + b;
    const opts = [ans, ans + 2, Math.max(1, ans - 1)].sort(() => Math.random() - 0.5);
    return { a, b, ans, opts };
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<TabKey>('report');
  const [customKeys, setCustomKeys] = useState<string[]>([]);
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showAudition, setShowAudition] = useState(false);
  const captureRef = useRef<ActiveCaptureHandle | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (captureRef.current) {
        captureRef.current.stop();
        captureRef.current = null;
      }
      audioEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (unlocked) {
      void listCustomAudioKeys().then((keys) => {
        if (mountedRef.current) setCustomKeys(keys);
      });
    }
  }, [unlocked]);

  const allPhonics = useMemo(
    () => [week.phonics, ...(week.extraPhonics ?? [])],
    [week.phonics, week.extraPhonics],
  );

  const voiceStudioItems = useMemo(
    () => [
      ...allPhonics.flatMap((ph) => [
        {
          key: ph.phonemePureKey,
          label: `字母 ${ph.upper}/${ph.lower} 单音素 ${ph.ipa}`,
          hint: `🔥 强烈推荐：家长或外教可亲声录下最纯粹的轻辅音 ${ph.ipa}！`,
        },
        {
          key: ph.phonemeAudioKey,
          label: `字母 ${ph.upper}/${ph.lower} 完整示范`,
          hint: ph.parentZh,
        },
      ]),
      ...week.vocab.map((v) => ({
        key: v.audioKey,
        label: `${v.word} — ${v.parentZh}`,
        hint: v.parentTip ?? '',
      })),
      ...week.sentences.map((s) => ({
        key: s.answerAudioKey,
        label: `${s.answerText}`,
        hint: s.parentZh,
      })),
    ],
    [week, allPhonics],
  );

  const handleToggleRecord = async (audioKey: string) => {
    if (recordingKey === audioKey) {
      captureRef.current?.stop();
      return;
    }
    if (recordingKey) return;

    setStatusMsg(null);
    audioEngine.stop();
    setRecordingKey(audioKey);
    const handle = startVoiceCapture({ maxDurationMs: 5000, silenceStopMs: 2200 });
    captureRef.current = handle;

    const result = await handle.promise;
    captureRef.current = null;
    if (!mountedRef.current) return;
    setRecordingKey(null);

    if (result.error) {
      const msgMap = {
        insecure_context: '当前非 HTTPS 安全链接，浏览器禁止开启麦克风。请使用 HTTPS 地址访问。',
        permission_denied: '麦克风权限被拒绝：请在 Safari / 浏览器设置中允许本站使用麦克风后重试。',
        not_found: '未检测到可用麦克风设备，请检查耳麦或系统录音权限。',
        busy: '麦克风正被其他应用占用，请稍候 1 秒后重试。',
        unsupported: '当前浏览器环境不支持网页录音。',
        unknown: '麦克风启动失败，请刷新页面或检查系统权限后重试。',
      } as const;
      setStatusMsg(msgMap[result.error]);
      return;
    }
    if (result.blob) {
      await saveCustomAudio(audioKey, result.blob);
      const keys = await listCustomAudioKeys();
      if (!mountedRef.current) return;
      setCustomKeys(keys);
      setStatusMsg('已保存您的自定义录音！游戏内将优先播放您的声音。');
      await audioEngine.play(audioKey);
    } else {
      setStatusMsg('未采集到音频数据，请对着麦克风大声说话后再试一次。');
    }
  };

  const handleResetCustomAudio = async (audioKey: string) => {
    await deleteCustomAudio(audioKey);
    const keys = await listCustomAudioKeys();
    setCustomKeys(keys);
    setStatusMsg('已恢复默认离线美音。');
  };

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `happylearn-mingze-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('已导出进度备份文件，可发送到其他设备导入恢复。');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseProgressBackup(String(reader.result ?? ''));
      if (parsed) {
        onImportProgress(parsed);
        setStatusMsg('进度备份已成功导入！');
      } else {
        setStatusMsg('备份文件格式不正确，请选择 HappyLearn 导出的 JSON 文件。');
      }
    };
    reader.readAsText(file);
  };

  if (!unlocked) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-4 bg-slate-50">
        <div className="w-full max-w-sm rounded-3xl bg-white shadow-xl border border-slate-200 p-6 flex flex-col items-center gap-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800">家长中心安全锁</h1>
            <p className="text-sm text-slate-500 mt-1">为了保持小朋友界面的纯英语沉浸环境，请完成算术验证进入：</p>
          </div>
          <div className="text-3xl font-black text-amber-600">
            {gate.a} + {gate.b} = ?
          </div>
          <div className="grid grid-cols-3 gap-3 w-full">
            {gate.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === gate.ans) setUnlocked(true);
                }}
                className="py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-2xl font-black text-slate-800"
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onBack}
            className="text-sm font-bold text-slate-500 hover:text-slate-700 pt-1"
          >
            返回小朋友游戏界面
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-800 pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-700 font-bold text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回游戏</span>
          </button>
          <div className="text-base sm:text-lg font-black text-slate-800">
            家长中心 · {week.titleZh}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void forceRefreshApp()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-600 text-white font-bold text-xs shadow-sm active:scale-95 transition"
              title="清空旧缓存并拉取最新版（不会丢失学习进度）"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>更新 ({APP_VERSION})</span>
            </button>
            <div className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1.5 rounded-full">
              ⭐ {progress.stars} 颗星
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 flex flex-col gap-5">
        {/* Tabs */}
        <div className="grid grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
          {(
            [
              ['report', '📊 学情与强化'],
              ['voice', '🎙️ 语音工坊'],
              ['settings', '⚙️ 陪伴设置'],
              ['backup', '💾 备份与部署'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setStatusMsg(null);
              }}
              className={`py-2.5 px-2 rounded-xl font-bold text-xs sm:text-sm transition ${
                tab === key ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
            {statusMsg}
          </div>
        )}

        {/* TAB 1: Report & Boost */}
        {tab === 'report' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 leading-relaxed">
              <div className="font-black text-base mb-1">💡 茗泽本周教学提示（已内置自动加权）</div>
              <p>{week.phonics.parentTip}</p>
              <p className="mt-1 text-amber-800/90">
                点击任意词条右侧的 <strong>🔥 重点强化</strong>，系统会在《小锤子敲敲乐》《猜猜谁不见了》等游戏中自动提高该项复现频率，同时穿插熟词保护孩子信心。
              </p>
            </div>

            {/* Phonics Priority Rows */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <h2 className="font-black text-base mb-3">字母与单音素</h2>
              <div className="divide-y divide-slate-100">
                {allPhonics.map((ph) => {
                  const m = getItemMastery(progress.mastery, ph.id);
                  return (
                    <div key={ph.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-800">{ph.parentZh}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          已练习 {m.exposures} 次 · 连对 {m.streak} 次
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBoost(ph.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                          m.priorityBoost
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        <Flame className="w-4 h-4" />
                        <span>{m.priorityBoost ? '重点强化中' : '加入强化'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vocabulary List */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <h2 className="font-black text-base mb-3">第 {week.weekNumber} 周核心词汇与复习词（{week.vocab.length} 词）</h2>
              <div className="divide-y divide-slate-100">
                {week.vocab.map((v) => {
                  const m = getItemMastery(progress.mastery, v.id);
                  const level = getMasteryLevel(m);
                  return (
                    <div key={v.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-slate-800">{v.parentZh}</span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              level === 'mastered'
                                ? 'bg-emerald-100 text-emerald-700'
                                : level === 'boost'
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {level === 'mastered'
                              ? '已较熟练'
                              : level === 'boost'
                                ? '重点巩固'
                                : m.exposures === 0
                                  ? '待练习'
                                  : '熟悉中'}
                          </span>
                        </div>
                        {v.parentTip && <p className="text-xs text-slate-500 mt-1">{v.parentTip}</p>}
                        <div className="text-xs text-slate-400 mt-0.5">
                          接触 {m.exposures} 次 · 正确 {m.correct} 次 · 当前连对 {m.streak}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void audioEngine.play(v.audioKey)}
                          className="p-2 rounded-xl bg-sky-50 text-sky-600"
                          title="试听发音"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBoost(v.id)}
                          className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                            m.priorityBoost
                              ? 'bg-orange-500 text-white border-orange-500'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" />
                          <span>{m.priorityBoost ? '强化中' : '强化'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Voice Studio (Custom Parent Recording Override) */}
        {tab === 'voice' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col gap-3">
            <div className="text-sm text-slate-600 bg-sky-50 border border-sky-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong>🎙️ 家长自定义配音工坊（当前默认：Steve风英伦大叔 Ryan）：</strong>
                可对任意词条（尤其是 <strong>/t/ 纯单音素</strong>）录下妈妈/爸爸的示范发音，本机离线生效。
              </div>
              <button
                type="button"
                onClick={() => setShowAudition(true)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-300 text-blue-950 font-black text-xs shadow-sm"
              >
                <Headphones className="w-4 h-4" />
                <span>对比其他备选音色</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {voiceStudioItems.map((item) => {
                const isCustom = customKeys.includes(item.key);
                const isRec = recordingKey === item.key;
                return (
                  <div key={item.key} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-800 text-sm">{item.label}</span>
                        {isCustom && (
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                            家长自定义录音
                          </span>
                        )}
                      </div>
                      {item.hint && <p className="text-xs text-slate-500 mt-0.5">{item.hint}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void audioEngine.play(item.key)}
                        className="px-3 py-2 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>试听</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleRecord(item.key)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 text-white ${
                          isRec ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                        }`}
                      >
                        {isRec ? <Square className="w-3.5 h-3.5 fill-white" /> : <Mic className="w-3.5 h-3.5" />}
                        <span>{isRec ? '停止' : '录音'}</span>
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleResetCustomAudio(item.key)}
                          className="p-2 rounded-xl bg-slate-100 text-slate-600"
                          title="恢复默认美音"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Companion & Eye-Care Settings */}
        {tab === 'settings' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-slate-800">单次护眼休息提醒</div>
                <div className="text-xs text-slate-500">少量多次，到达设定时长后出现温柔休息提示</div>
              </div>
              <select
                value={progress.settings.sessionLimitMinutes}
                onChange={(e) => onUpdateSettings({ sessionLimitMinutes: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm"
              >
                <option value={5}>5 分钟</option>
                <option value={8}>8 分钟（推荐）</option>
                <option value={12}>12 分钟</option>
                <option value={0}>关闭提醒</option>
              </select>
            </div>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800">魔法麦克风趣味回声（复读机）</div>
                <div className="text-xs text-slate-500">小朋友开口说完后，轻快回放他的可爱声音再播标准美音</div>
              </div>
              <input
                type="checkbox"
                checked={progress.settings.enableVoiceEcho}
                onChange={(e) => onUpdateSettings({ enableVoiceEcho: e.target.checked })}
                className="w-5 h-5 accent-amber-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800">英文关键词识别增强（Beta）</div>
                <div className="text-xs text-slate-500">
                  {isAsrSupported()
                    ? '当前浏览器支持语音识别；未识别出也不会判错，仍给予温和鼓励。'
                    : '当前浏览器暂不支持原生语音识别，已自动使用 100% 离线声波检测模式。'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={progress.settings.enableKeywordAsr}
                onChange={(e) => onUpdateSettings({ enableKeywordAsr: e.target.checked })}
                className="w-5 h-5 accent-amber-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800">韵律猜猜乐“高胜率魔法保护”</div>
                <div className="text-xs text-slate-500">落实老师建议：让孩子约 80% 猜中，保持高昂参与热情</div>
              </div>
              <input
                type="checkbox"
                checked={progress.settings.highWinRateMode}
                onChange={(e) => onUpdateSettings({ highWinRateMode: e.target.checked })}
                className="w-5 h-5 accent-amber-500"
              />
            </label>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-slate-800">语音与音效音量</div>
                <div className="text-xs text-slate-500">当前：{Math.round(progress.settings.volume * 100)}%</div>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.1}
                value={progress.settings.volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  audioEngine.setVolume(v);
                  onUpdateSettings({ volume: v });
                }}
                className="w-36 accent-amber-500"
              />
            </div>
          </div>
        )}

        {/* TAB 4: Backup & iOS PWA Tips */}
        {tab === 'backup' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col gap-4">
              <h2 className="font-black text-base">多设备进度手动同步（纯离线 JSON）</h2>
              <p className="text-sm text-slate-600">
                所有进度与贴纸均储存在本机。您可以随时导出 JSON 备份文件，发到 iPad 或另一部手机上导入恢复。
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>导出进度备份</span>
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 font-bold text-sm cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>导入备份文件</span>
                  <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('确定要重置茗泽的星星和练习记录吗？')) {
                      onResetProgress();
                      setStatusMsg('进度已重置为初始第 5 周薄弱项配置。');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-sm ml-auto"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重置进度</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 text-sm text-slate-600 space-y-2">
              <h3 className="font-black text-base text-slate-800">📱 iPhone / iPad 最佳体验指引（PWA 全屏离线）</h3>
              <ol className="list-decimal pl-5 space-y-1">
                <li>在 iPad / iPhone 上使用 <strong>Safari 浏览器</strong>打开本站 HTTPS 链接。</li>
                <li>点击底部或顶部的 <strong>分享按钮（方框带向上箭头）</strong> → 选择 <strong>“添加到主屏幕”</strong>。</li>
                <li>之后直接从桌面 <strong>HappyLearn</strong> 彩虹图标打开，即可享受无地址栏全屏 App 体验，且断网也可离线畅玩！</li>
              </ol>
            </div>
          </div>
        )}
      </main>
      {showAudition && <VoiceAuditionModal onClose={() => setShowAudition(false)} />}
    </div>
  );
};
