import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  Play,
  Square,
  BookmarkPlus,
  Check,
  Languages,
} from 'lucide-react';
import type { Book, ChildProfile, ParentSettings, WordEntry } from '../../types';
import {
  cycleSpeedPreset,
  speakEnglish,
  SPEED_PRESETS,
  stopSpeaking,
  type SpeechSpeedPreset,
} from '../../services/speech';
import { getPhonicsSyllables, lookupWordOffline } from '../../data/wordDictionary';
import { translateWordWithGemini } from '../../services/gemini';
import { BookIllustration } from '../BookIllustration';

interface ListenStepProps {
  book: Book;
  profile: ChildProfile;
  settings: ParentSettings;
  suggestedRate: number;
  savedWordSet: Set<string>;
  onSaveVocab: (entry: WordEntry) => void;
  onCompleteStep: () => void;
}

export const ListenStep: React.FC<ListenStepProps> = ({
  book,
  settings,
  suggestedRate,
  savedWordSet,
  onSaveVocab,
  onCompleteStep,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayBook, setAutoPlayBook] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [speedPreset, setSpeedPreset] = useState<SpeechSpeedPreset>(
    suggestedRate <= 0.82 ? 'slow' : 'normal'
  );
  const [showZh, setShowZh] = useState(true);
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [completedTriggered, setCompletedTriggered] = useState(false);
  const autoPlayTimerRef = useRef<number | null>(null);

  const clearAutoPlayTimer = () => {
    if (autoPlayTimerRef.current !== null) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
  };

  const page = book.pages[pageIdx] ?? book.pages[0];
  const words = page.text.split(/\s+/).filter(Boolean);
  const currentSpeed = SPEED_PRESETS[speedPreset];
  const speechRate = currentSpeed.rate;

  const vocabLookup = new Map<string, WordEntry>();
  for (const v of book.vocabulary) {
    vocabLookup.set(v.word.toLowerCase(), v);
  }

  useEffect(() => {
    return () => {
      clearAutoPlayTimer();
      stopSpeaking();
    };
  }, []);

  const readCurrentPage = (continueAuto = false, overrideRate?: number) => {
    clearAutoPlayTimer();
    setIsPlaying(true);
    setSelectedWord(null);
    speakEnglish(page.text, {
      rate: overrideRate ?? speechRate,
      preferredVoiceName: settings.preferredVoiceName,
      onWordIndex: (idx) => setActiveWordIdx(idx),
      onEnd: () => {
        setIsPlaying(false);
        setActiveWordIdx(-1);
        if (continueAuto) {
          if (pageIdx < book.pages.length - 1) {
            autoPlayTimerRef.current = window.setTimeout(() => {
              autoPlayTimerRef.current = null;
              setPageIdx((prev) => prev + 1);
            }, 650);
          } else {
            setAutoPlayBook(false);
            if (!completedTriggered) {
              setCompletedTriggered(true);
              onCompleteStep();
            }
          }
        }
      },
      onError: () => {
        setIsPlaying(false);
        setAutoPlayBook(false);
        setActiveWordIdx(-1);
      },
    });
  };

  useEffect(() => {
    if (autoPlayBook) {
      readCurrentPage(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIdx, autoPlayBook]);

  const handleCycleSpeed = () => {
    const next = cycleSpeedPreset(speedPreset);
    setSpeedPreset(next);
    // Immediately speak current page at the new speed so the child/parent hears the change right away!
    readCurrentPage(autoPlayBook, SPEED_PRESETS[next].rate);
  };

  const handleToggleAutoPlay = () => {
    if (autoPlayBook || isPlaying) {
      clearAutoPlayTimer();
      stopSpeaking();
      setAutoPlayBook(false);
      setIsPlaying(false);
      setActiveWordIdx(-1);
    } else {
      setAutoPlayBook(true);
    }
  };

  const handleWordClick = async (rawWord: string) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
    if (!clean) return;
    clearAutoPlayTimer();
    stopSpeaking();
    setAutoPlayBook(false);
    setIsPlaying(false);
    speakEnglish(clean, { rate: speechRate, preferredVoiceName: settings.preferredVoiceName });

    // 1. Instant offline lookup (book vocabulary + comprehensive RAZ dictionary + inflection resolver)
    const offlineHit = lookupWordOffline(clean, book.vocabulary);
    if (offlineHit) {
      setSelectedWord(offlineHit);
      return;
    }

    // 2. If rare word (e.g. from newly imported PDF/AI book) and Gemini API Key is set, translate live!
    if (settings.geminiApiKey.trim()) {
      setSelectedWord({
        word: clean,
        phonetic: '',
        meaningZh: '正在查询中文词义...',
        emoji: '🔎',
      });
      try {
        const aiDef = await translateWordWithGemini(
          settings.geminiApiKey,
          settings.geminiModel,
          clean,
          page.text
        );
        setSelectedWord({
          word: clean,
          phonetic: aiDef.phonetic,
          meaningZh: aiDef.meaningZh,
          emoji: aiDef.emoji,
        });
        return;
      } catch {
        // Fall through to graceful message below
      }
    }

    setSelectedWord({
      word: clean,
      phonetic: '',
      meaningZh: `句子参考：${page.translationZh}`,
      emoji: '📖',
    });
  };

  const goPage = (delta: number) => {
    clearAutoPlayTimer();
    stopSpeaking();
    setAutoPlayBook(false);
    setIsPlaying(false);
    setActiveWordIdx(-1);
    setSelectedWord(null);
    const next = Math.max(0, Math.min(book.pages.length - 1, pageIdx + delta));
    setPageIdx(next);
  };

  const isSelectedSaved = selectedWord ? savedWordSet.has(selectedWord.word.toLowerCase()) : false;

  return (
    <div>
      <div className="book-spread">
        {/* Left: Picture Book Illustration */}
        <div className="illustration-stage">
          <BookIllustration book={book} page={page} />
        </div>

        {/* Right: Interactive Click-to-Read Text & Controls */}
        <div className="reader-text-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
              第 {pageIdx + 1} / {book.pages.length} 页 · 点任意单词看中文
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                id="listen-speed-toggle-btn"
                className={`btn btn-sm ${speedPreset === 'slow' ? 'btn-gold' : speedPreset === 'fast' ? 'btn-accent' : 'btn-soft'}`}
                onClick={handleCycleSpeed}
                title="点击切换朗读语速并立即试听"
              >
                {currentSpeed.label}
              </button>
              <button
                className={`btn btn-sm ${showZh ? 'btn-soft' : 'btn-outline'}`}
                onClick={() => setShowZh((v) => !v)}
                title="显示/隐藏中文翻译"
              >
                <Languages size={16} />
                <span>{showZh ? '中英' : '纯英'}</span>
              </button>
            </div>
          </div>

          <div className="sentence-box">
            <div className="clickable-sentence">
              {words.map((token, idx) => {
                const clean = token.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
                const isKey =
                  vocabLookup.has(clean) ||
                  vocabLookup.has(clean.replace(/s$/, '')) ||
                  (page.highlightWords ?? []).some((hw) => hw.toLowerCase() === clean);

                return (
                  <button
                    key={`${pageIdx}-${idx}`}
                    type="button"
                    className={`word-token ${activeWordIdx === idx ? 'speaking' : ''} ${isKey ? 'key-vocab' : ''}`}
                    onClick={() => handleWordClick(token)}
                  >
                    {token}
                  </button>
                );
              })}
            </div>

            {showZh && <p className="translation-line">{page.translationZh}</p>}
          </div>

          {/* Interactive Word Dictionary Popup */}
          {selectedWord && (
            <div className="word-popup">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.8rem' }}>{selectedWord.emoji}</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem' }}>
                    {selectedWord.word}{' '}
                    {getPhonicsSyllables(selectedWord.word).includes('·') && (
                      <span style={{ fontSize: '0.84rem', color: 'var(--brand-deep)', fontWeight: 700 }}>
                        [{getPhonicsSyllables(selectedWord.word)}]
                      </span>
                    )}
                    {selectedWord.phonetic && (
                      <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 600, marginLeft: 4 }}>
                        {selectedWord.phonetic}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                    {selectedWord.meaningZh}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  className="btn btn-gold btn-sm"
                  style={{ minHeight: 36, padding: '6px 10px' }}
                  onClick={() =>
                    speakEnglish(selectedWord.word, { rate: 0.55, preferredVoiceName: settings.preferredVoiceName })
                  }
                  title="超慢速跟读这个词"
                >
                  <span>🐢 慢读</span>
                </button>
                <button
                  className="icon-btn"
                  onClick={() =>
                    speakEnglish(selectedWord.word, { rate: 0.9, preferredVoiceName: settings.preferredVoiceName })
                  }
                  aria-label="再听一遍单词"
                >
                  <Volume2 size={18} />
                </button>
                <button
                  className={`btn btn-sm ${isSelectedSaved ? 'btn-success' : 'btn-primary'}`}
                  onClick={() => onSaveVocab(selectedWord)}
                  disabled={isSelectedSaved}
                >
                  {isSelectedSaved ? <Check size={16} /> : <BookmarkPlus size={16} />}
                  <span>{isSelectedSaved ? '已收藏' : '生词本'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Audio & Page Turn Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            <button
              id="listen-read-page-btn"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => readCurrentPage(false)}
            >
              <Volume2 size={20} />
              <span>{isPlaying ? '正在朗读...' : '听这一页'}</span>
            </button>
            <button
              id="listen-autoplay-btn"
              className={`btn ${autoPlayBook ? 'btn-accent' : 'btn-soft'}`}
              onClick={handleToggleAutoPlay}
            >
              {autoPlayBook ? <Square size={18} /> : <Play size={18} />}
              <span>{autoPlayBook ? '停止连读' : '全书连读'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <button
              className="btn btn-outline"
              onClick={() => goPage(-1)}
              disabled={pageIdx === 0}
            >
              <ChevronLeft size={20} />
              <span>上一页</span>
            </button>

            <div style={{ display: 'flex', gap: 6 }}>
              {book.pages.map((p, i) => (
                <button
                  key={p.pageNumber}
                  onClick={() => goPage(i - pageIdx)}
                  style={{
                    width: i === pageIdx ? 24 : 10,
                    height: 10,
                    borderRadius: 999,
                    border: 'none',
                    background: i === pageIdx ? 'var(--brand)' : 'var(--bg-soft)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  aria-label={`跳到第 ${i + 1} 页`}
                />
              ))}
            </div>

            {pageIdx < book.pages.length - 1 ? (
              <button className="btn btn-primary" onClick={() => goPage(1)}>
                <span>下一页</span>
                <ChevronRight size={20} />
              </button>
            ) : (
              <button
                className="btn btn-success"
                onClick={() => {
                  onCompleteStep();
                }}
              >
                <Check size={20} />
                <span>听完啦！拿星星</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
