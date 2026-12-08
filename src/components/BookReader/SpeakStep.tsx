import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Play, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { Book, ParentSettings, WordEntry } from '../../types';
import {
  evaluateSpokenSentence,
  isSpeechRecognitionSupported,
  speakEnglish,
  startListeningOnce,
  stopSpeaking,
} from '../../services/speech';
import { lookupWordOffline } from '../../data/wordDictionary';
import { translateWordWithGemini } from '../../services/gemini';
import { BookIllustration } from '../BookIllustration';

interface SpeakStepProps {
  book: Book;
  settings: ParentSettings;
  suggestedRate: number;
  onCompleteStep: (avgScore: number) => void;
}

export const SpeakStep: React.FC<SpeakStepProps> = ({
  book,
  settings,
  suggestedRate,
  onCompleteStep,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [scoresByPage, setScoresByPage] = useState<Record<number, { score: number; flags: boolean[]; praise: string; spoken: string }>>({});
  const [recordingUrls, setRecordingUrls] = useState<Record<number, string>>({});

  const stopRecogRef = useRef<(() => void) | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const page = book.pages[pageIdx] ?? book.pages[0];
  const words = page.text.split(/\s+/).filter(Boolean);
  const currentResult = scoresByPage[pageIdx];
  const speechSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopRecogRef.current?.();
      stopAudioRecorder();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopAudioRecorder = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  const startSelfRecording = async (targetPageIdx: number) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setRecordingUrls((prev) => ({ ...prev, [targetPageIdx]: url }));
        }
      };
      recorder.start();
    } catch {
      // Optional playback recording; skip quietly if unavailable
    }
  };

  const handleToggleSpeak = async () => {
    if (listening) {
      stopRecogRef.current?.();
      stopAudioRecorder();
      setListening(false);
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    setInterimText('');
    setListening(true);

    const activeIdx = pageIdx;
    await startSelfRecording(activeIdx);

    if (!speechSupported) {
      // Allow recording self-voice for 4 seconds even if browser lacks SpeechRecognition
      window.setTimeout(() => {
        stopAudioRecorder();
        setListening(false);
        const fallback = {
          score: 90,
          flags: words.map(() => true),
          praise: '勇敢大声跟读啦！点“回放我的声音”听听自己读得多棒！🌟',
          spoken: page.text,
        };
        setScoresByPage((prev) => ({ ...prev, [activeIdx]: fallback }));
      }, 3600);
      return;
    }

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
      onError: (msg) => setErrorMsg(msg),
      onEnd: () => {
        stopAudioRecorder();
        setListening(false);
      },
    });
  };

  const completedCount = Object.keys(scoresByPage).length;
  const avgScore =
    completedCount > 0
      ? Math.round(
          Object.values(scoresByPage).reduce((sum, item) => sum + item.score, 0) / completedCount
        )
      : 85;

  const playSelfVoice = () => {
    const url = recordingUrls[pageIdx];
    if (!url) return;
    const audio = new Audio(url);
    audio.play().catch(() => {});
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
        const aiDef = await translateWordWithGemini(settings.geminiApiKey, settings.geminiModel, clean, page.text);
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
    stopAudioRecorder();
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
            🎙️ 跟读配音 · 第 {pageIdx + 1}/{book.pages.length} 页（点单词看中文）
          </span>
          <span className="pill" style={{ background: 'var(--gold-soft)', color: '#7A4F00' }}>
            已跟读 {completedCount}/{book.pages.length} 句
          </span>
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

        {/* Live Transcript / Feedback */}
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
            🎤 正在认真听你读... {interimText ? `“${interimText}”` : '请大声读出上面的英文句子！'}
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

        {currentResult && !listening && (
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
                识别到：“{currentResult.spoken}” · 得分 <strong>{currentResult.score}</strong> 分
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
          >
            {listening ? <MicOff size={20} /> : <Mic size={20} />}
            <span>{listening ? '点一下停止' : '点击大声跟读'}</span>
          </button>

          {recordingUrls[pageIdx] && (
            <button className="btn btn-outline" onClick={playSelfVoice}>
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
