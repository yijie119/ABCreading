import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Mic, MicOff, Sparkles, BookMarked, Trash2, Gamepad2 } from 'lucide-react';
import type { Book, ChildProfile, ParentSettings, SavedVocab, WordEntry } from '../types';
import {
  evaluateSpokenSentence,
  pickRecorderMimeType,
  speakEnglish,
  startListeningOnce,
  stopSpeaking,
} from '../services/speech';
import { encodePcmChunksToWavBlob } from '../services/audioWav';
import { gradeSpokenAudioWithGemini } from '../services/gemini';
import { playCorrect, playFanfare, playGentleRetry, playPop } from '../services/sfx';

interface PlaygroundViewProps {
  profile: ChildProfile;
  books: Book[];
  savedVocab: SavedVocab[];
  settings: ParentSettings;
  onEarnStars: (amount: number, reason: string) => void;
  onRemoveVocab: (id: string) => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  profile,
  books,
  savedVocab,
  settings,
  onEarnStars,
  onRemoveVocab,
}) => {
  const [tab, setTab] = useState<'voice' | 'bubbles' | 'vocab'>('voice');
  const hasApiKey = Boolean(settings.geminiApiKey.trim());

  // Pool of words from the child's saved vocab + level-appropriate books
  const wordPool = useMemo<WordEntry[]>(() => {
    const map = new Map<string, WordEntry>();
    for (const v of savedVocab) {
      map.set(v.word.toLowerCase(), {
        word: v.word,
        phonetic: v.phonetic,
        meaningZh: v.meaningZh,
        emoji: v.emoji,
      });
    }
    for (const b of books) {
      if (b.targetKid === profile.theme || b.level === profile.currentLevel) {
        for (const w of b.vocabulary) {
          if (!map.has(w.word.toLowerCase())) {
            map.set(w.word.toLowerCase(), w);
          }
        }
      }
    }
    return Array.from(map.values()).slice(0, 12);
  }, [books, profile.currentLevel, profile.theme, savedVocab]);

  // =========================================================================
  // Voice Power Challenge (Launch Rocket / Magic Bakery)
  // =========================================================================
  const [powerIdx, setPowerIdx] = useState(0);
  const [powerLevel, setPowerLevel] = useState(0); // 0 to 5
  const [listening, setListening] = useState(false);
  const [gradingVoice, setGradingVoice] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const currentWord = wordPool[powerIdx % Math.max(1, wordPool.length)];

  const stopRecogRef = useRef<(() => void) | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const pcmSampleRateRef = useRef<number>(44100);
  const peakPcmRef = useRef<number>(0);
  const mountedRef = useRef(true);

  const stopVoiceCapture = () => {
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      if (mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      mediaRecorderRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
      stopRecogRef.current?.();
      stopVoiceCapture();
    };
  }, []);

  const applySpokenWordResult = (word: WordEntry, spoken: string, score: number) => {
    if (score >= 60 && spoken.trim()) {
      const nextPower = powerLevel + 1;
      setPowerLevel(nextPower);
      setVoiceFeedback(`能量 +1！你读出了 “${spoken}”！🌟`);
      speakEnglish(`Awesome! ${word.word}!`, {
        rate: 0.9,
        preferredVoiceName: settings.preferredVoiceName,
      });
      setPowerIdx((i) => i + 1);
      if (nextPower >= 5) {
        playFanfare();
        onEarnStars(
          3,
          profile.theme === 'michael' ? '火箭能量满格发射！+3 颗星 🚀' : '魔法蛋糕烘焙成功！+3 颗星 🍰'
        );
        setPowerLevel(0);
      } else {
        playCorrect();
      }
    } else {
      playGentleRetry();
      setVoiceFeedback(
        spoken.trim()
          ? `听到 “${spoken}”，再听一遍示范大声读一次 “${word.word}” 吧！`
          : `没有听清楚哦，大声读出 “${word.word}” 再试试！`
      );
    }
  };

  const handleVoiceChallenge = async () => {
    if (!currentWord || gradingVoice) return;

    // Reliable Gemini WAV voice path (works 100% on iPad Safari & Home-Screen PWA!)
    if (hasApiKey) {
      if (listening) {
        setListening(false);
        const rec = mediaRecorderRef.current;
        let fallbackBlob: Blob | null = null;
        if (rec && rec.state !== 'inactive') {
          fallbackBlob = await new Promise<Blob | null>((resolve) => {
            const mime = rec.mimeType || 'audio/mp4';
            rec.onstop = () => {
              resolve(mediaChunksRef.current.length > 0 ? new Blob(mediaChunksRef.current, { type: mime }) : null);
            };
            try {
              rec.stop();
            } catch {
              resolve(null);
            }
          });
        }
        stopVoiceCapture();

        const hasPcm = pcmChunksRef.current.length > 0;
        if (hasPcm && peakPcmRef.current < 0.015) {
          playGentleRetry();
          setVoiceFeedback('没有听到声音哦，点一下按钮大声读出单词，读完再点停止！');
          return;
        }
        const audioBlob = hasPcm
          ? encodePcmChunksToWavBlob(pcmChunksRef.current, pcmSampleRateRef.current, 16000)
          : fallbackBlob;
        if (!audioBlob || audioBlob.size < 64) {
          setVoiceFeedback('录音太短啦，读完单词再点停止哦！');
          return;
        }

        const targetWord = currentWord;
        setGradingVoice(true);
        setVoiceFeedback('🤖 AI 老师正在听你的发音...');
        try {
          const graded = await gradeSpokenAudioWithGemini({
            apiKey: settings.geminiApiKey,
            model: settings.geminiModel,
            audioBlob,
            targetSentence: targetWord.word,
          });
          if (!mountedRef.current) return;
          const heard = (graded.spokenText || '').trim();
          const score = heard ? Math.max(0, Math.min(100, Math.round(graded.score))) : 0;
          applySpokenWordResult(targetWord, heard, score);
        } catch (err) {
          if (!mountedRef.current) return;
          const reason = err instanceof Error ? err.message : String(err);
          setVoiceFeedback(`AI 听音失败：${reason.slice(0, 120)}`);
        } finally {
          if (mountedRef.current) setGradingVoice(false);
        }
        return;
      }

      stopSpeaking();
      setVoiceFeedback('');
      pcmChunksRef.current = [];
      mediaChunksRef.current = [];
      peakPcmRef.current = 0;

      if (!navigator.mediaDevices?.getUserMedia) {
        setVoiceFeedback('当前浏览器不支持麦克风，请用 iPad Safari 打开。');
        return;
      }

      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      let earlyCtx: AudioContext | null = null;
      try {
        if (AudioCtxCtor) {
          earlyCtx = new AudioCtxCtor();
          audioCtxRef.current = earlyCtx;
          void earlyCtx.resume().catch(() => {});
        }
      } catch {
        earlyCtx = null;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        mediaStreamRef.current = stream;

        if (earlyCtx) {
          pcmSampleRateRef.current = earlyCtx.sampleRate || 44100;
          await earlyCtx.resume().catch(() => {});
          const src = earlyCtx.createMediaStreamSource(stream);
          const processor = earlyCtx.createScriptProcessor(4096, 1, 1);
          const silentGain = earlyCtx.createGain();
          silentGain.gain.value = 0;
          processor.onaudioprocess = (ev) => {
            const input = ev.inputBuffer.getChannelData(0);
            const copy = new Float32Array(input.length);
            let maxAbs = 0;
            for (let i = 0; i < input.length; i++) {
              const v = input[i];
              copy[i] = v;
              const a = Math.abs(v);
              if (a > maxAbs) maxAbs = a;
            }
            if (maxAbs > peakPcmRef.current) peakPcmRef.current = maxAbs;
            pcmChunksRef.current.push(copy);
          };
          src.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(earlyCtx.destination);
          processorRef.current = processor;
        }

        if (typeof MediaRecorder !== 'undefined') {
          try {
            const mime = pickRecorderMimeType();
            const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
            rec.ondataavailable = (ev) => {
              if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
            };
            rec.start();
            mediaRecorderRef.current = rec;
          } catch {
            // PCM WAV is enough
          }
        }

        playPop();
        setListening(true);
        setVoiceFeedback(`🎙️ 正在录音！大声读出 “${currentWord.word}”，读完点按钮停止！`);
      } catch {
        stopVoiceCapture();
        setListening(false);
        setVoiceFeedback('请在弹窗里点“允许”使用麦克风哦！');
      }
      return;
    }

    // Fallback: browser Web Speech recognition (when no API Key)
    if (listening) {
      stopRecogRef.current?.();
      setListening(false);
      return;
    }
    stopSpeaking();
    playPop();
    setListening(true);
    setVoiceFeedback('正在听你大声说出来...');
    const targetWord = currentWord;
    stopRecogRef.current = startListeningOnce({
      onFinal: (spoken) => {
        if (!mountedRef.current) return;
        const res = evaluateSpokenSentence(targetWord.word, spoken);
        applySpokenWordResult(targetWord, spoken, res.score);
      },
      onError: (msg) => {
        if (mountedRef.current) setVoiceFeedback(msg);
      },
      onEnd: () => {
        if (mountedRef.current) setListening(false);
      },
    });
  };

  // =========================================================================
  // Cross-book Bubble Blitz
  // =========================================================================
  const blitzSet = useMemo(() => wordPool.slice(0, 6), [wordPool]);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzFlash, setBlitzFlash] = useState<{ word: string; ok: boolean } | null>(null);
  const blitzTarget = blitzSet[blitzIdx % Math.max(1, blitzSet.length)];

  const handleBlitzPop = (w: string) => {
    if (!blitzTarget || blitzFlash?.ok) return;
    if (w === blitzTarget.word) {
      const nextStreak = blitzStreak + 1;
      setBlitzStreak(nextStreak);
      setBlitzFlash({ word: w, ok: true });
      speakEnglish(w, { rate: 0.9, preferredVoiceName: settings.preferredVoiceName });
      if (nextStreak % 5 === 0) {
        playFanfare();
        onEarnStars(2, '泡泡大作战 5 连胜！+2 颗星 🫧');
      } else {
        playPop();
        playCorrect();
      }
      window.setTimeout(() => {
        if (!mountedRef.current) return;
        setBlitzFlash(null);
        const nextIdx = (blitzIdx + 1) % blitzSet.length;
        setBlitzIdx(nextIdx);
        speakEnglish(blitzSet[nextIdx].word, { rate: 0.84, preferredVoiceName: settings.preferredVoiceName });
      }, 650);
    } else {
      playGentleRetry();
      setBlitzStreak(0);
      setBlitzFlash({ word: w, ok: false });
      speakEnglish(blitzTarget.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName });
      window.setTimeout(() => {
        if (mountedRef.current) setBlitzFlash(null);
      }, 450);
    }
  };

  return (
    <div>
      <div className="hero-banner" style={{ marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>
            {profile.theme === 'michael' ? '🎮 Michael 的太空能量游乐场' : '🎀 Lucy 的甜心英语游乐场'}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>
            在玩小游戏中复习生词、开口赢星星，解锁更多主题贴纸！
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${tab === 'voice' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('voice')}
          >
            <Mic size={16} />
            <span>{profile.theme === 'michael' ? '语音火箭充能' : '语音魔法蛋糕'}</span>
          </button>
          <button
            className={`btn btn-sm ${tab === 'bubbles' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('bubbles')}
          >
            <Gamepad2 size={16} />
            <span>闪电消泡泡</span>
          </button>
          <button
            className={`btn btn-sm ${tab === 'vocab' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('vocab')}
          >
            <BookMarked size={16} />
            <span>我的生词本 ({savedVocab.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: VOICE POWER CHALLENGE */}
      {tab === 'voice' && currentWord && (
        <div className="card" style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
          <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--brand)', marginBottom: 8 }}>
            {profile.theme === 'michael'
              ? `🚀 火箭充能进度：${powerLevel} / 5（读对 5 个词发射火箭赢 3 颗星！）`
              : `🍰 草莓蛋糕层数：${powerLevel} / 5（读对 5 个词做出大蛋糕赢 3 颗星！）`}
          </div>

          {/* Energy Progress Bar */}
          <div
            style={{
              height: 16,
              background: 'var(--bg-soft)',
              borderRadius: 999,
              overflow: 'hidden',
              marginBottom: 22,
            }}
          >
            <div
              style={{
                width: `${(powerLevel / 5) * 100}%`,
                height: '100%',
                background: 'var(--gold)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ fontSize: '4rem', marginBottom: 4 }}>{currentWord.emoji}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 700 }}>
            {currentWord.word}
          </div>
          <div style={{ color: 'var(--ink-secondary)', fontWeight: 700, marginBottom: 18 }}>
            {currentWord.phonetic} · {currentWord.meaningZh}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              className="btn btn-soft"
              onClick={() =>
                speakEnglish(currentWord.word, { rate: 0.8, preferredVoiceName: settings.preferredVoiceName })
              }
            >
              <Volume2 size={20} />
              <span>听示范</span>
            </button>
            <button
              className={`btn ${listening ? 'btn-accent' : 'btn-primary'}`}
              onClick={handleVoiceChallenge}
              disabled={gradingVoice}
            >
              {listening ? <MicOff size={20} /> : <Mic size={20} />}
              <span>
                {gradingVoice
                  ? 'AI 听音判断中...'
                  : listening
                    ? hasApiKey
                      ? '读完啦，点我充能！'
                      : '正在听...'
                    : '大声读出来充能！'}
              </span>
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                setPowerIdx((i) => i + 1);
                setVoiceFeedback('');
              }}
            >
              换一个词
            </button>
          </div>

          {voiceFeedback && (
            <p style={{ marginTop: 14, fontWeight: 800, color: 'var(--success-deep)' }}>{voiceFeedback}</p>
          )}
        </div>
      )}

      {/* TAB 2: BUBBLE BLITZ */}
      {tab === 'bubbles' && blitzTarget && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <span className="pill" style={{ background: 'var(--gold-soft)', color: '#7A4F00' }}>
              🔥 当前连胜：{blitzStreak}（每 5 连胜奖 2 颗星！）
            </span>
          </div>
          <button
            className="btn btn-accent"
            onClick={() =>
              speakEnglish(blitzTarget.word, { rate: 0.82, preferredVoiceName: settings.preferredVoiceName })
            }
          >
            <Volume2 size={20} />
            <span>听发音找泡泡：“{blitzTarget.word}”</span>
          </button>

          <div className="bubble-arena">
            {blitzSet.map((item) => {
              const cls =
                blitzFlash?.word === item.word ? (blitzFlash.ok ? 'correct' : 'wrong') : '';
              return (
                <button
                  key={item.word}
                  className={`bubble-btn ${cls}`}
                  onClick={() => handleBlitzPop(item.word)}
                >
                  <span style={{ fontSize: '2.5rem' }}>{item.emoji}</span>
                  <span style={{ fontWeight: 800 }}>{item.meaningZh}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MY WORD BANK */}
      {tab === 'vocab' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.2rem' }}>📖 {profile.name} 的生词宝库</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
              阅读绘本时点任意单词即可收藏到这里
            </span>
          </div>

          {savedVocab.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--ink-muted)' }}>
              <Sparkles size={32} style={{ marginBottom: 8 }} />
              <p>生词本还是空的！去绘本里点击不认识的单词收藏吧～</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 12 }}>
              {savedVocab.map((v) => (
                <div
                  key={v.id}
                  style={{
                    background: 'var(--bg-soft)',
                    borderRadius: 16,
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                    onClick={() =>
                      speakEnglish(v.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName })
                    }
                  >
                    <span style={{ fontSize: '1.8rem' }}>{v.emoji}</span>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem' }}>
                        {v.word}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                        {v.meaningZh}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() =>
                        speakEnglish(v.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName })
                      }
                      aria-label="听发音"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() => onRemoveVocab(v.id)}
                      aria-label="移除生词"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
