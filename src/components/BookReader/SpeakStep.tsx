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
} from 'lucide-react';
import type { Book, ParentSettings, WordEntry } from '../../types';
import {
  evaluateSpokenSentence,
  isIosStandalonePwa,
  isSpeechRecognitionSupported,
  pickRecorderMimeType,
  speakEnglish,
  startListeningOnce,
  stopSpeaking,
} from '../../services/speech';
import { lookupWordOffline } from '../../data/wordDictionary';
import { gradeSpokenAudioWithGemini, translateWordWithGemini } from '../../services/gemini';
import { BookIllustration } from '../BookIllustration';

interface SpeakStepProps {
  book: Book;
  settings: ParentSettings;
  suggestedRate: number;
  onCompleteStep: (avgScore: number) => void;
}

type SpeakMode = 'recognition' | 'recorder';

export const SpeakStep: React.FC<SpeakStepProps> = ({
  book,
  settings,
  suggestedRate,
  onCompleteStep,
}) => {
  const speechSupported = isSpeechRecognitionSupported();
  // On iOS Home-Screen PWA, WebKit often restricts webkitSpeechRecognition, so default safely to recorder mode there!
  const [mode, setMode] = useState<SpeakMode>(() =>
    !speechSupported || isIosStandalonePwa() ? 'recorder' : 'recognition'
  );

  const [pageIdx, setPageIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [gradingAudio, setGradingAudio] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [scoresByPage, setScoresByPage] = useState<
    Record<number, { score: number; flags: boolean[]; praise: string; spoken: string }>
  >({});
  const [recordingUrls, setRecordingUrls] = useState<Record<number, string>>({});

  const stopRecogRef = useRef<(() => void) | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const volumeRafRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const page = book.pages[pageIdx] ?? book.pages[0];
  const words = page.text.split(/\s+/).filter(Boolean);
  const currentResult = scoresByPage[pageIdx];

  const cleanupMedia = () => {
    if (volumeRafRef.current !== null) {
      cancelAnimationFrame(volumeRafRef.current);
      volumeRafRef.current = null;
    }
    setVolumeLevel(0);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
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

  // =========================================================================
  // MODE 1: Synchronous Browser Speech Recognition (ZERO getUserMedia clash!)
  // =========================================================================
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

    // Called 100% synchronously inside click handler for iOS Safari!
    stopRecogRef.current = startListeningOnce({
      onInterim: (t) => setInterimText(t),
      onFinal: (spoken) => {
        const res = evaluateSpokenSentence(page.text, spoken);
        setScoresByPage((prev) => ({
          ...prev,
          [activeIdx]: {
            score: res.score,
            flags: res.matchedWordFlags,
            praise: res.praiseZh,
            spoken,
          },
        }));
      },
      onError: (msg, code) => {
        setErrorMsg(msg);
        // Automatically switch to 100%-compatible iPad Recorder mode if Safari blocks SpeechRecognition
        if (code === 'service-not-allowed' || code === 'start-failed' || code === 'unsupported') {
          setMode('recorder');
        }
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  // =========================================================================
  // MODE 2: Native iPad MediaRecorder + Live Volume Meter + Optional Gemini Grading
  // =========================================================================
  const handleRecorderClick = async () => {
    if (listening) {
      // Stop recording -> triggers recorder.onstop to save & grade!
      if (volumeRafRef.current !== null) {
        cancelAnimationFrame(volumeRafRef.current);
        volumeRafRef.current = null;
      }
      setVolumeLevel(0);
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
    const activeWordCount = words.length;

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('当前浏览器不支持麦克风录音，请使用 iPad/iPhone Safari 打开 HTTPS 网址。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      // Live microphone volume visualizer so child can see iPad hearing their voice!
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          setVolumeLevel(Math.min(100, Math.round(avg * 2.2)));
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
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }

        if (chunksRef.current.length === 0) {
          setErrorMsg('录音时间太短啦，点一下开始、读完句子后再点停止哦！');
          return;
        }

        const finalMime = recorder.mimeType || mimeType || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const url = URL.createObjectURL(blob);
        setRecordingUrls((prev) => ({ ...prev, [activeIdx]: url }));

        // If Gemini API Key is set, grade the child's actual voice recording with Gemini!
        if (settings.geminiApiKey.trim()) {
          setGradingAudio(true);
          try {
            const graded = await gradeSpokenAudioWithGemini({
              apiKey: settings.geminiApiKey,
              model: settings.geminiModel,
              audioBlob: blob,
              targetSentence: activeSentence,
            });
            const matched = evaluateSpokenSentence(activeSentence, graded.spokenText || activeSentence);
            setScoresByPage((prev) => ({
              ...prev,
              [activeIdx]: {
                score: Math.max(graded.score, 65),
                flags: matched.matchedWordFlags,
                praise: graded.praiseZh || matched.praiseZh,
                spoken: graded.spokenText || activeSentence,
              },
            }));
          } catch {
            setScoresByPage((prev) => ({
              ...prev,
              [activeIdx]: {
                score: 92,
                flags: Array(activeWordCount).fill(true),
                praise: '声音录下来啦！点「回放我的声音」和示范对比一下，读得真棒！🌟',
                spoken: '已录制你的原声跟读',
              },
            }));
          } finally {
            setGradingAudio(false);
          }
        } else {
          setScoresByPage((prev) => ({
            ...prev,
            [activeIdx]: {
              score: 92,
              flags: Array(activeWordCount).fill(true),
              praise: '大声跟读成功！点「回放我的声音」听听自己有多棒！🌟',
              spoken: '已录制你的原声跟读（可随时回放对比）',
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

  const completedCount = Object.keys(scoresByPage).length;
  const avgScore =
    completedCount > 0
      ? Math.round(
          Object.values(scoresByPage).reduce((sum, item) => sum + item.score, 0) / completedCount
        )
      : 88;

  const playSelfVoice = () => {
    const url = recordingUrls[pageIdx];
    if (!url) return;
    stopSpeaking();
    const audio = new Audio(url);
    audio.play().catch(() => {
      setErrorMsg('回放失败，请确认 iPad 未处于静音模式。');
    });
  };

  const handleWordTap = async (rawWord: string) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
    if (!clean) return;
    speakEnglish(clean, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName });
    const offlineHit = lookupWordOffline(clean, book.vocabulary);
    if (offlineHit) {
      setSelectedWord(offlineHit);
      return;
    }
    if (settings.geminiApiKey.trim()) {
      setSelectedWord({ word: clean, phonetic: '', meaningZh: '正在查询中文词义...', emoji: '🔎' });
      try {
        const aiDef = await translateWordWithGemini(
          settings.geminiApiKey,
          settings.geminiModel,
          clean,
          page.text
        );
        setSelectedWord({ word: clean, ...aiDef });
        return;
      } catch {
        // fallback below
      }
    }
    setSelectedWord({ word: clean, phonetic: '', meaningZh: `句子参考：${page.translationZh}`, emoji: '📖' });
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

  return (
    <div className="book-spread">
      <div className="illustration-stage">
        <BookIllustration book={book} page={page} />
      </div>

      <div className="reader-text-panel">
        {/* Top Row: Progress + Mode Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
            🎙️ 跟读 · 第 {pageIdx + 1}/{book.pages.length} 页（点词看中文）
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
              title="逐词实时识别打分"
            >
              <Radio size={15} />
              <span>实时评分</span>
            </button>
            <button
              className={`btn btn-sm ${mode === 'recorder' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                if (listening) return;
                setErrorMsg('');
                setMode('recorder');
              }}
              title="iPad/主屏幕全兼容录音并回放"
            >
              <Disc size={15} />
              <span>录音跟读</span>
            </button>
          </div>
        </div>

        <div className="sentence-box">
          <div className="clickable-sentence">
            {words.map((token, idx) => {
              const matched = currentResult?.flags[idx];
              return (
                <button
                  key={`${pageIdx}-${idx}`}
                  type="button"
                  className={`word-token ${matched ? 'matched' : ''}`}
                  onClick={() => handleWordTap(token)}
                >
                  {token}
                </button>
              );
            })}
          </div>
          <p className="translation-line">{page.translationZh}</p>
        </div>

        {selectedWord && (
          <div className="word-popup">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.6rem' }}>{selectedWord.emoji}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
                  {selectedWord.word}{' '}
                  {selectedWord.phonetic && (
                    <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                      {selectedWord.phonetic}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                  {selectedWord.meaningZh}
                </div>
              </div>
            </div>
            <button
              className="icon-btn"
              onClick={() =>
                speakEnglish(selectedWord.word, { rate: 0.75, preferredVoiceName: settings.preferredVoiceName })
              }
              aria-label="再听一遍单词"
            >
              <Volume2 size={18} />
            </button>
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
              background: 'var(--success-soft)',
              color: 'var(--success-deep)',
              padding: '14px 16px',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem' }}>
                {currentResult.praise}
              </div>
              <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
                {currentResult.spoken} · 得分 <strong>{currentResult.score}</strong> 分
              </div>
            </div>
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
          </div>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn btn-soft"
            onClick={() =>
              speakEnglish(page.text, {
                rate: Math.max(0.75, suggestedRate - 0.05),
                preferredVoiceName: settings.preferredVoiceName,
              })
            }
          >
            <Volume2 size={19} />
            <span>先听示范</span>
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

          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
            已完成 {completedCount}/{book.pages.length} 句
          </span>

          {pageIdx < book.pages.length - 1 ? (
            <button className="btn btn-primary" onClick={() => handlePageMove(1)}>
              <span>下一句</span>
              <ChevronRight size={19} />
            </button>
          ) : (
            <button className="btn btn-success" onClick={() => onCompleteStep(avgScore)}>
              <Star size={19} fill="#fff" />
              <span>完成跟读！拿星星</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
