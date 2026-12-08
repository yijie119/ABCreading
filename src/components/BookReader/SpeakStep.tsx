import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Play,
  ChevronLeft,
  ChevronRight,
  Star,
  Radio,
  Disc,
  BookmarkPlus,
  Check,
} from 'lucide-react';
import type { Book, ChildProfile, ParentSettings, WordEntry } from '../../types';
import {
  evaluateSpokenSentence,
  isIosStandalonePwa,
  isSpeechRecognitionSupported,
  pickRecorderMimeType,
  speakEnglish,
  startListeningOnce,
  stopSpeaking,
} from '../../services/speech';
import { getPhonicsSyllables, lookupWordOffline } from '../../data/wordDictionary';
import { gradeSpokenAudioWithGemini, translateWordWithGemini } from '../../services/gemini';
import { encodePcmChunksToWavBlob } from '../../services/audioWav';
import { playCorrect, playFanfare, playGentleRetry, playPop } from '../../services/sfx';
import { BookIllustration } from '../BookIllustration';

interface SpeakStepProps {
  book: Book;
  profile: ChildProfile;
  settings: ParentSettings;
  suggestedRate: number;
  savedWordSet: Set<string>;
  onSaveVocab: (entry: WordEntry) => void;
  onCompleteStep: (avgScore?: number) => void;
}

type SpeakMode = 'recognition' | 'recorder';

export const SpeakStep: React.FC<SpeakStepProps> = ({
  book,
  profile,
  settings,
  suggestedRate,
  savedWordSet,
  onSaveVocab,
  onCompleteStep,
}) => {
  const strictMode = profile.theme === 'michael';
  const hasApiKey = Boolean(settings.geminiApiKey.trim());
  const speechSupported = isSpeechRecognitionSupported();
  const [mode, setMode] = useState<SpeakMode>(() =>
    hasApiKey || !speechSupported || isIosStandalonePwa() ? 'recorder' : 'recognition'
  );

  const [pageIdx, setPageIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [gradingAudio, setGradingAudio] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [scoresByPage, setScoresByPage] = useState<
    Record<
      number,
      {
        graded: boolean;
        score: number;
        flags: boolean[];
        missedWords: string[];
        praise: string;
        spoken: string;
      }
    >
  >({});
  const [recordingUrls, setRecordingUrls] = useState<Record<number, string>>({});

  const stopRecogRef = useRef<(() => void) | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const pcmSampleRateRef = useRef<number>(44100);
  const volumeRafRef = useRef<number | null>(null);
  const peakVolumeRef = useRef<number>(0);
  const peakPcmRef = useRef<number>(0);
  const chunksRef = useRef<Blob[]>([]);
  const allUrlsRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);
  const gradeReqIdRef = useRef(0);

  // Free recorded audio blobs when leaving the speak step (prevents memory growth on iPad)
  useEffect(() => {
    mountedRef.current = true;
    const urls = allUrlsRef.current;
    return () => {
      mountedRef.current = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const page = book.pages[pageIdx] ?? book.pages[0];
  const words = page.text.split(/\s+/).filter(Boolean);
  const currentResult = scoresByPage[pageIdx];

  const cleanupMedia = () => {
    // Invalidate any in-flight grading request or abandoned recorder stop callback
    gradeReqIdRef.current += 1;
    if (volumeRafRef.current !== null) {
      cancelAnimationFrame(volumeRafRef.current);
      volumeRafRef.current = null;
    }
    setVolumeLevel(0);
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (mediaRecorderRef.current) {
      // Detach handlers BEFORE stopping so page-switch / unmount never triggers AI grading
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      if (mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    }
    mediaRecorderRef.current = null;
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
    return () => {
      stopSpeaking();
      stopRecogRef.current?.();
      cleanupMedia();
    };
  }, []);

  const handleRecognitionClick = () => {
    if (listening) {
      stopRecogRef.current?.();
      setListening(false);
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    setInterimText('');
    setListening(true);
    const activeIdx = pageIdx;

    stopRecogRef.current = startListeningOnce({
      onInterim: (t) => setInterimText(t),
      onFinal: (spoken) => {
        const res = evaluateSpokenSentence(page.text, spoken, strictMode);
        setScoresByPage((prev) => ({
          ...prev,
          [activeIdx]: {
            graded: true,
            score: res.score,
            flags: res.matchedWordFlags,
            missedWords: res.missedWords,
            praise: res.praiseZh,
            spoken: `识别到：“${spoken}”`,
          },
        }));
      },
      onError: (msg, code) => {
        setErrorMsg(msg);
        if (code === 'service-not-allowed' || code === 'start-failed' || code === 'unsupported') {
          setMode('recorder');
        }
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  const handleRecorderClick = async () => {
    if (listening) {
      if (volumeRafRef.current !== null) {
        cancelAnimationFrame(volumeRafRef.current);
        volumeRafRef.current = null;
      }
      setVolumeLevel(0);
      if (processorRef.current) {
        try {
          processorRef.current.disconnect();
        } catch {
          // ignore
        }
        processorRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setListening(false);
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    const activeIdx = pageIdx;
    const activeSentence = page.text;
    peakVolumeRef.current = 0;
    peakPcmRef.current = 0;
    pcmChunksRef.current = [];

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('当前浏览器不支持麦克风录音，请使用 iPad/iPhone Safari 打开 HTTPS 网址。');
      return;
    }

    // iOS: create + resume the AudioContext synchronously inside the tap gesture (before any await),
    // otherwise Safari may keep it 'suspended' and capture silent PCM.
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
      chunksRef.current = [];

      if (earlyCtx) {
        const ctx = earlyCtx;
        pcmSampleRateRef.current = ctx.sampleRate || 44100;
        await ctx.resume().catch(() => {});

        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);

        // Capture pure PCM samples for universal 16kHz WAV encoding (100% Gemini + Safari compatible)
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        const silentGain = ctx.createGain();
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
        silentGain.connect(ctx.destination);
        processorRef.current = processor;

        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const level = Math.min(100, Math.round((sum / data.length) * 2.2));
          if (level > peakVolumeRef.current) peakVolumeRef.current = level;
          setVolumeLevel(level);
          volumeRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const mimeType = pickRecorderMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        if (processorRef.current) {
          try {
            processorRef.current.disconnect();
          } catch {
            // ignore
          }
          processorRef.current = null;
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }

        const wavBlob =
          pcmChunksRef.current.length > 0
            ? encodePcmChunksToWavBlob(pcmChunksRef.current, pcmSampleRateRef.current, 16000)
            : null;
        const finalMime = recorder.mimeType || mimeType || 'audio/mp4';
        const mediaBlob = chunksRef.current.length > 0 ? new Blob(chunksRef.current, { type: finalMime }) : null;

        if (!wavBlob && !mediaBlob) {
          setErrorMsg('录音时间太短啦，点一下开始、读完句子后再点停止哦！');
          return;
        }

        // Real silence check (using both analyser and raw PCM peak): never reward silence!
        if (peakVolumeRef.current < 8 && peakPcmRef.current < 0.018) {
          setErrorMsg('没有检测到声音哦（可能是静音或离麦克风太远），请大声读一遍再停止！');
          return;
        }

        const playbackBlob = mediaBlob ?? wavBlob!;
        const aiAudioBlob = wavBlob ?? mediaBlob!;
        const url = URL.createObjectURL(playbackBlob);
        setRecordingUrls((prev) => {
          const oldUrl = prev[activeIdx];
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          return { ...prev, [activeIdx]: url };
        });
        allUrlsRef.current.add(url);

        if (settings.geminiApiKey.trim()) {
          const reqId = ++gradeReqIdRef.current;
          setGradingAudio(true);
          try {
            const graded = await gradeSpokenAudioWithGemini({
              apiKey: settings.geminiApiKey,
              model: settings.geminiModel,
              audioBlob: aiAudioBlob,
              targetSentence: activeSentence,
            });
            if (!mountedRef.current || gradeReqIdRef.current !== reqId) return;
            const heard = (graded.spokenText || '').trim();
            const matched = evaluateSpokenSentence(activeSentence, heard, strictMode);
            const honestScore = heard ? Math.max(0, Math.min(100, Math.round(graded.score))) : 0;
            if (honestScore >= 85) playFanfare();
            else if (honestScore >= 65) playCorrect();
            else playGentleRetry();
            setScoresByPage((prev) => ({
              ...prev,
              [activeIdx]: {
                graded: true,
                score: honestScore,
                flags: matched.matchedWordFlags,
                missedWords: matched.missedWords,
                praise: graded.praiseZh || matched.praiseZh,
                spoken: heard ? `AI 听到：“${heard}”` : 'AI 未听到清晰英文',
              },
            }));
          } catch (err) {
            if (!mountedRef.current || gradeReqIdRef.current !== reqId) return;
            const reason = err instanceof Error ? err.message : String(err);
            setScoresByPage((prev) => ({
              ...prev,
              [activeIdx]: {
                graded: false,
                score: 0,
                flags: [],
                missedWords: [],
                praise: 'AI 评分暂时失败，但原声录音已保存，可点「回放我的声音」对比示范。',
                spoken: `详细原因：${reason.slice(0, 150)}`,
              },
            }));
          } finally {
            if (mountedRef.current && gradeReqIdRef.current === reqId) {
              setGradingAudio(false);
            }
          }
        } else {
          // Honest self-review mode — NO fake 92 score!
          setScoresByPage((prev) => ({
            ...prev,
            [activeIdx]: {
              graded: false,
              score: 0,
              flags: [],
              missedWords: [],
              praise: '原声录音已保存！点「回放我的声音」和示范对比自查；如需 AI 真实逐词打分，请在家长中心填入免费 Gemini Key，或在 Safari 切到「实时评分」。',
              spoken: '纯录音自查模式（未开启 AI 自动打分）',
            },
          }));
        }
      };

      recorder.start();
      setListening(true);
    } catch {
      cleanupMedia();
      setListening(false);
      setErrorMsg('请在 iPad Safari 弹窗里点“允许”使用麦克风（或到 iPad 设置 → Safari 浏览器 → 麦克风 中开启）。');
    }
  };

  const handleToggleSpeak = () => {
    if (mode === 'recognition') {
      handleRecognitionClick();
    } else {
      handleRecorderClick();
    }
  };

  const gradedResults = Object.values(scoresByPage).filter((item) => item.graded);
  const completedCount = Object.keys(scoresByPage).length;
  const avgScore =
    gradedResults.length > 0
      ? Math.round(gradedResults.reduce((sum, item) => sum + item.score, 0) / gradedResults.length)
      : 0;

  const playSelfVoice = () => {
    const url = recordingUrls[pageIdx];
    if (!url) return;
    stopSpeaking();
    const audio = new Audio(url);
    audio.play().catch(() => {
      setErrorMsg('回放失败，请确认 iPad 未处于静音模式。');
    });
  };

  const handleWordTap = async (rawWord: string, extraSlow = false) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
    if (!clean) return;
    speakEnglish(clean, { rate: extraSlow ? 0.66 : 0.76, preferredVoiceName: settings.preferredVoiceName });
    const offlineHit = lookupWordOffline(clean, book.vocabulary);
    if (offlineHit) {
      setSelectedWord({ ...offlineHit, syllables: getPhonicsSyllables(clean) });
      return;
    }
    if (settings.geminiApiKey.trim()) {
      setSelectedWord({
        word: clean,
        phonetic: '',
        meaningZh: '正在查询中文词义...',
        emoji: '🔎',
        syllables: getPhonicsSyllables(clean),
      });
      try {
        const aiDef = await translateWordWithGemini(
          settings.geminiApiKey,
          settings.geminiModel,
          clean,
          page.text
        );
        setSelectedWord({ word: clean, ...aiDef, syllables: getPhonicsSyllables(clean) });
        return;
      } catch {
        // fallback below
      }
    }
    setSelectedWord({
      word: clean,
      phonetic: '',
      meaningZh: `句子参考：${page.translationZh}`,
      emoji: '📖',
      syllables: getPhonicsSyllables(clean),
    });
  };

  const handlePageMove = (delta: number) => {
    stopSpeaking();
    stopRecogRef.current?.();
    cleanupMedia();
    setListening(false);
    setInterimText('');
    setErrorMsg('');
    setSelectedWord(null);
    setPageIdx((prev) => Math.max(0, Math.min(book.pages.length - 1, prev + delta)));
  };

  const isSelectedSaved = selectedWord ? savedWordSet.has(selectedWord.word.toLowerCase()) : false;

  return (
    <div className="book-spread">
      <div className="illustration-stage">
        <BookIllustration book={book} page={page} />
      </div>

      <div className="reader-text-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
            🎙️ 跟读 · 第 {pageIdx + 1}/{book.pages.length} 页（{strictMode ? '精准纠音' : '温柔鼓励'}）
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`btn btn-sm ${mode === 'recognition' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                if (listening) return;
                setErrorMsg('');
                setMode('recognition');
              }}
              disabled={!speechSupported}
            >
              <Radio size={15} />
              <span>实时评分</span>
            </button>
            <button
              className={`btn btn-sm ${mode === 'recorder' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                if (listening) return;
                playPop();
                setErrorMsg('');
                setMode('recorder');
              }}
            >
              <Disc size={15} />
              <span>{hasApiKey ? 'AI 录音评分' : '录音跟读'}</span>
            </button>
          </div>
        </div>

        <div className="sentence-box">
          <div className="clickable-sentence">
            {words.map((token, idx) => {
              const hasGraded = Boolean(currentResult?.graded);
              const matched = currentResult?.flags[idx];
              const cls = hasGraded ? (matched ? 'matched' : 'missed') : '';
              return (
                <button
                  key={`${pageIdx}-${idx}`}
                  type="button"
                  className={`word-token ${cls}`}
                  onClick={() => handleWordTap(token, hasGraded && !matched)}
                >
                  {token}
                </button>
              );
            })}
          </div>
          <p className="translation-line">{page.translationZh}</p>
        </div>

        {/* Phonics Slow-Drill Bar for Missed / Tricky Words (Google Read Along / Ello inspired!) */}
        {currentResult && currentResult.missedWords.length > 0 && !listening && (
          <div
            style={{
              background: '#FFF7ED',
              border: '1.5px solid #FDBA74',
              borderRadius: 14,
              padding: '10px 14px',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#9A3412', marginBottom: 8 }}>
              🎯 这几个词再慢速跟读一下就完美啦（点词拆音慢读）：
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {currentResult.missedWords.map((mw, i) => {
                const syl = getPhonicsSyllables(mw);
                return (
                  <button
                    key={`${mw}-${i}`}
                    className="btn btn-sm"
                    style={{
                      background: '#FFFFFF',
                      border: '1.5px solid #FB923C',
                      color: '#9A3412',
                      minHeight: 34,
                    }}
                    onClick={() => handleWordTap(mw, true)}
                  >
                    <Volume2 size={14} />
                    <span>{syl}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {selectedWord && (
          <div className="word-popup">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.6rem' }}>{selectedWord.emoji}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
                  {selectedWord.word}{' '}
                  {selectedWord.syllables && selectedWord.syllables.includes('·') && (
                    <span style={{ fontSize: '0.84rem', color: 'var(--brand-deep)', marginLeft: 4 }}>
                      [{selectedWord.syllables}]
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                  {selectedWord.phonetic} {selectedWord.meaningZh}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="icon-btn"
                onClick={() =>
                  speakEnglish(selectedWord.word, { rate: 0.68, preferredVoiceName: settings.preferredVoiceName })
                }
                aria-label="慢速再听一遍"
              >
                <Volume2 size={18} />
              </button>
              <button
                className={`btn btn-sm ${isSelectedSaved ? 'btn-success' : 'btn-primary'}`}
                onClick={() => onSaveVocab(selectedWord)}
                disabled={isSelectedSaved}
              >
                {isSelectedSaved ? <Check size={15} /> : <BookmarkPlus size={15} />}
                <span>{isSelectedSaved ? '已收藏' : '生词本'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Listening Indicator + Real-Time Mic Sound Bar */}
        {listening && (
          <div
            style={{
              background: 'var(--accent-soft)',
              color: 'var(--accent-deep)',
              padding: '12px 16px',
              borderRadius: 14,
              fontWeight: 800,
              fontSize: '0.94rem',
            }}
          >
            <div>
              {mode === 'recognition'
                ? `🎤 正在听你读... ${interimText ? `“${interimText}”` : '请大声读出上面的英文句子！'}`
                : '🔴 正在录音中！大声读完句子后，点下方「读完啦，停止」按钮～'}
            </div>
            {mode === 'recorder' && (
              <div
                style={{
                  marginTop: 8,
                  height: 10,
                  background: 'rgba(255,255,255,0.75)',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.max(8, volumeLevel)}%`,
                    height: '100%',
                    background: 'var(--accent)',
                    transition: 'width 0.08s linear',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {gradingAudio && (
          <div
            style={{
              background: 'var(--brand-soft)',
              color: 'var(--brand-deep)',
              padding: '10px 14px',
              borderRadius: 14,
              fontWeight: 800,
              fontSize: '0.9rem',
            }}
          >
            ✨ AI 老师正在认真听你的发音并打分...
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              padding: '10px 14px',
              borderRadius: 14,
              fontWeight: 700,
              fontSize: '0.88rem',
            }}
          >
            {errorMsg}
          </div>
        )}

        {currentResult && !listening && !gradingAudio && (
          <div
            style={{
              background: currentResult.graded
                ? currentResult.score >= 70
                  ? 'var(--success-soft)'
                  : '#FFF7ED'
                : 'var(--bg-soft)',
              color: currentResult.graded
                ? currentResult.score >= 70
                  ? 'var(--success-deep)'
                  : '#9A3412'
                : 'var(--ink-primary)',
              padding: '14px 16px',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: '1 1 220px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.04rem' }}>
                {currentResult.praise}
              </div>
              <div style={{ fontSize: '0.84rem', marginTop: 4, opacity: 0.9 }}>
                {currentResult.spoken}
                {currentResult.graded ? (
                  <>
                    {' '}
                    · 真实得分 <strong>{currentResult.score}</strong> 分
                  </>
                ) : null}
              </div>
            </div>
            {currentResult.graded ? (
              <div style={{ display: 'flex', gap: 3 }}>
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    size={22}
                    fill={currentResult.score >= n * 30 ? '#F5B01B' : 'transparent'}
                    color="#D97706"
                  />
                ))}
              </div>
            ) : (
              <span className="pill" style={{ background: '#FFFFFF', color: 'var(--ink-secondary)' }}>
                📼 原声自查
              </span>
            )}
          </div>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn btn-soft"
            onClick={() =>
              speakEnglish(page.text, {
                rate: Math.max(0.85, suggestedRate),
                preferredVoiceName: settings.preferredVoiceName,
              })
            }
          >
            <Volume2 size={19} />
            <span>先听示范</span>
          </button>

          <button
            className="btn btn-gold btn-sm"
            style={{ minHeight: 46 }}
            onClick={() =>
              speakEnglish(page.text, {
                rate: 0.55,
                preferredVoiceName: settings.preferredVoiceName,
              })
            }
            title="超慢速逐词听示范"
          >
            <span>🐢 慢速听</span>
          </button>

          <button
            id="speak-mic-btn"
            className={`btn ${listening ? 'btn-accent' : 'btn-primary'}`}
            style={{ flex: 1 }}
            onClick={handleToggleSpeak}
            disabled={gradingAudio}
          >
            {listening ? <MicOff size={20} /> : <Mic size={20} />}
            <span>
              {listening
                ? '读完啦，点我停止'
                : mode === 'recognition'
                  ? '点击大声跟读（评分）'
                  : '点击开始录音跟读'}
            </span>
          </button>

          {recordingUrls[pageIdx] && (
            <button className="btn btn-gold" onClick={playSelfVoice}>
              <Play size={18} />
              <span>回放我的声音</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => handlePageMove(-1)} disabled={pageIdx === 0}>
            <ChevronLeft size={19} />
            <span>上一句</span>
          </button>

          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
            已完成 {completedCount}/{book.pages.length} 句
          </span>

          {pageIdx < book.pages.length - 1 ? (
            <button className="btn btn-primary" onClick={() => handlePageMove(1)}>
              <span>下一句</span>
              <ChevronRight size={19} />
            </button>
          ) : (
            <button
              className="btn btn-success"
              disabled={completedCount === 0 || listening || gradingAudio}
              title={completedCount === 0 ? '先大声跟读至少 1 句再拿星星哦' : undefined}
              onClick={() => onCompleteStep(gradedResults.length > 0 ? avgScore : undefined)}
            >
              <Star size={19} fill="#fff" />
              <span>{completedCount === 0 ? '先读 1 句再拿星星' : '完成跟读！拿星星'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
