import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  PenTool,
  Blocks,
  Keyboard,
} from 'lucide-react';
import type { Book, ChildProfile, ParentSettings } from '../../types';
import { speakEnglish } from '../../services/speech';
import { evaluateWritingWithGemini } from '../../services/gemini';
import { playCorrect, playGentleRetry, playPop } from '../../services/sfx';

interface WriteStepProps {
  book: Book;
  profile: ChildProfile;
  settings: ParentSettings;
  onCompleteStep: (score?: number) => void;
}

const PEN_COLORS = ['#DE4C86', '#1D6FE2', '#F06423', '#1FA876', '#7C5CA8'];

export const WriteStep: React.FC<WriteStepProps> = ({
  book,
  profile,
  settings,
  onCompleteStep,
}) => {
  const isLucyMode = profile.writingMode === 'trace-and-tiles';
  const [subTab, setSubTab] = useState<'primary' | 'secondary'>('primary');

  // Shared vocabulary slice for writing (4 words)
  const vocabList = useMemo(() => book.vocabulary.slice(0, 5), [book.vocabulary]);

  // =========================================================================
  // LUCY MODE A: Finger / Apple Pencil Tracing Canvas
  // =========================================================================
  const [traceIdx, setTraceIdx] = useState(0);
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const [hasDrawnCount, setHasDrawnCount] = useState(0);
  const [tracedWords, setTracedWords] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const currentTraceWord = vocabList[traceIdx] ?? vocabList[0];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnCount(0);
  };

  useEffect(() => {
    clearCanvas();
  }, [traceIdx, subTab]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = e.pointerType === 'pen' ? 8 : 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasDrawnCount((c) => c + 1);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleFinishTraceWord = () => {
    if (!tracedWords.includes(traceIdx)) {
      setTracedWords((prev) => [...prev, traceIdx]);
    }
    speakEnglish(currentTraceWord.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName });
    if (traceIdx < vocabList.length - 1) {
      playCorrect();
      setTraceIdx((i) => i + 1);
    } else {
      // Tracing can't be auto-graded honestly -> complete without a fake score
      onCompleteStep();
    }
  };

  // =========================================================================
  // LUCY MODE B: Letter-Tile Word Builder
  // =========================================================================
  const [tileIdx, setTileIdx] = useState(0);
  const currentTileWord = vocabList[tileIdx] ?? vocabList[0];
  const [pickedLetters, setPickedLetters] = useState<{ ch: string; idx: number }[]>([]);
  const [tileSuccess, setTileSuccess] = useState(false);

  const scrambledLetters = useMemo(() => {
    const chars = (currentTileWord?.word ?? 'cake').toLowerCase().split('');
    return chars
      .map((ch, idx) => ({ ch, idx, sortKey: ((idx * 7 + ch.charCodeAt(0)) % 13) }))
      .sort((a, b) => a.sortKey - b.sortKey);
  }, [currentTileWord]);

  useEffect(() => {
    setPickedLetters([]);
    setTileSuccess(false);
  }, [tileIdx]);

  const handlePickTile = (item: { ch: string; idx: number }) => {
    if (tileSuccess) return;
    if (pickedLetters.some((p) => p.idx === item.idx)) return;
    playPop();
    const next = [...pickedLetters, item];
    setPickedLetters(next);
    const formed = next.map((p) => p.ch).join('');
    if (formed === currentTileWord.word.toLowerCase()) {
      playCorrect();
      setTileSuccess(true);
      speakEnglish(`Great job! ${currentTileWord.word}`, {
        rate: 0.85,
        preferredVoiceName: settings.preferredVoiceName,
      });
    }
  };

  // =========================================================================
  // MICHAEL MODE A: Picture Dictation Spelling
  // =========================================================================
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictHint, setDictHint] = useState(false);
  const [dictFeedback, setDictFeedback] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [dictSolved, setDictSolved] = useState(0);
  const dictMissedRef = useRef<Set<number>>(new Set());
  const currentDictWord = vocabList[dictIdx] ?? vocabList[0];

  const checkDictation = () => {
    const clean = dictInput.trim().toLowerCase();
    if (clean === currentDictWord.word.toLowerCase()) {
      playCorrect();
      setDictFeedback('right');
      // Honest credit: first try without hint = 1, otherwise 0.5
      setDictSolved((s) => s + (dictMissedRef.current.has(dictIdx) || dictHint ? 0.5 : 1));
      speakEnglish(`Awesome! ${currentDictWord.word}`, {
        rate: 0.9,
        preferredVoiceName: settings.preferredVoiceName,
      });
    } else {
      playGentleRetry();
      dictMissedRef.current.add(dictIdx);
      setDictFeedback('wrong');
    }
  };

  const nextDictation = () => {
    setDictInput('');
    setDictHint(false);
    setDictFeedback('idle');
    if (dictIdx < vocabList.length - 1) {
      playPop();
      setDictIdx((i) => i + 1);
    } else {
      // dictSolved was already incremented when the last word was checked correct (no +1, no floor)
      const score = Math.min(100, Math.round((dictSolved / Math.max(1, vocabList.length)) * 100));
      onCompleteStep(score);
    }
  };

  // =========================================================================
  // MICHAEL MODE B: Drag-Word / Type Sentence Builder + AI Feedback
  // =========================================================================
  const [sentIdx, setSentIdx] = useState(0);
  const sentencePrompt = book.sentencePrompts[sentIdx] ?? book.sentencePrompts[0];
  const [chosenWords, setChosenWords] = useState<string[]>([]);
  const [freeSentence, setFreeSentence] = useState('');
  const [aiReview, setAiReview] = useState<{
    score: number;
    praiseEn: string;
    tipZh: string;
    correctedEn: string;
  } | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const scrambledWords = useMemo(() => {
    if (!sentencePrompt) return [];
    return [...sentencePrompt.starterWords]
      .map((w, i) => ({ w, i, k: (i * 5 + w.length * 3) % 11 }))
      .sort((a, b) => a.k - b.k);
  }, [sentencePrompt]);

  useEffect(() => {
    setChosenWords([]);
    setFreeSentence('');
    setAiReview(null);
  }, [sentIdx]);

  const handleSubmitSentence = async () => {
    if (!sentencePrompt) return;
    const text = (freeSentence.trim() || chosenWords.join(' ').trim());
    if (!text) return;

    if (settings.geminiApiKey) {
      setReviewing(true);
      try {
        const res = await evaluateWritingWithGemini({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          profile,
          promptZh: sentencePrompt.promptZh,
          targetSentence: sentencePrompt.targetSentence,
          childSentence: text,
        });
        setAiReview(res);
        speakEnglish(res.praiseEn, { rate: 0.9, preferredVoiceName: settings.preferredVoiceName });
      } catch {
        // Fallback to local smart checker
        runLocalSentenceCheck(text);
      } finally {
        setReviewing(false);
      }
    } else {
      runLocalSentenceCheck(text);
    }
  };

  const runLocalSentenceCheck = (text: string) => {
    if (!sentencePrompt) return;
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const isExact = norm(text) === norm(sentencePrompt.targetSentence);
    const hits = sentencePrompt.hintWords.filter((hw) =>
      norm(text).includes(hw.toLowerCase())
    ).length;
    // Honest local estimate: exact = 100, otherwise proportional to key words used (max 90, no floor)
    const score = isExact ? 100 : Math.min(90, Math.round((hits / Math.max(1, sentencePrompt.hintWords.length)) * 90));

    setAiReview({
      score,
      praiseEn: isExact ? 'Fantastic sentence! Spot on!' : 'Great writing effort! Keep going!',
      tipZh: isExact
        ? '语序和拼写完全正确，你已经是小小英文作家啦！'
        : '意思很棒！可以对照下面的示范句子检查一下词序和句号哦。',
      correctedEn: sentencePrompt.targetSentence,
    });
    speakEnglish(isExact ? 'Fantastic sentence!' : sentencePrompt.targetSentence, {
      rate: 0.9,
      preferredVoiceName: settings.preferredVoiceName,
    });
  };

  return (
    <div className="card">
      {/* Sub-mode Switcher tailored to kid's age */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>
            {isLucyMode ? '✏️ 小小描红与拼词屋' : '✍️ 单词听写与造句工坊'}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            {isLucyMode
              ? '专为 Lucy 设计：先用手指或 Apple Pencil 描红，再玩字母积木拼词！'
              : '专为 Michael 设计：先看图听写本课核心词，再挑战组句/自由造句！'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn btn-sm ${subTab === 'primary' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setSubTab('primary')}
          >
            {isLucyMode ? <PenTool size={16} /> : <Keyboard size={16} />}
            <span>{isLucyMode ? '彩虹描红板' : '看图听写'}</span>
          </button>
          <button
            className={`btn btn-sm ${subTab === 'secondary' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setSubTab('secondary')}
          >
            <Blocks size={16} />
            <span>{isLucyMode ? '字母积木拼词' : '造句挑战'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* LUCY: TRACING CANVAS */}
      {/* ================================================================= */}
      {isLucyMode && subTab === 'primary' && currentTraceWord && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '2.4rem' }}>{currentTraceWord.emoji}</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700 }}>
                {currentTraceWord.word}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                {currentTraceWord.meaningZh} · 第 {traceIdx + 1}/{vocabList.length} 个词
              </div>
            </div>
            <button
              className="btn btn-soft btn-sm"
              onClick={() =>
                speakEnglish(currentTraceWord.word, { rate: 0.76, preferredVoiceName: settings.preferredVoiceName })
              }
            >
              <Volume2 size={17} />
              <span>听发音</span>
            </button>
          </div>

          <div className="trace-canvas-wrap">
            <div className="trace-guide-lines">
              <span
                className="trace-guide-word"
                style={{
                  fontSize:
                    currentTraceWord.word.length >= 9
                      ? 'clamp(2.2rem, 6.2vw, 3.2rem)'
                      : currentTraceWord.word.length >= 6
                        ? 'clamp(3rem, 8.2vw, 4.3rem)'
                        : 'clamp(4rem, 10.5vw, 5.5rem)',
                }}
              >
                {currentTraceWord.word}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={560}
              height={240}
              className="trace-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          </div>

          {/* Pen Color Picker & Actions */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            {PEN_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setPenColor(color)}
                aria-label={`画笔颜色 ${color}`}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: color,
                  border: penColor === color ? '3px solid var(--ink-primary)' : '3px solid #fff',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
                  cursor: 'pointer',
                }}
              />
            ))}
            <button className="btn btn-outline btn-sm" onClick={clearCanvas}>
              <RotateCcw size={16} />
              <span>重写</span>
            </button>
            <button
              id="trace-next-word-btn"
              className="btn btn-success btn-sm"
              onClick={handleFinishTraceWord}
              disabled={hasDrawnCount < 3}
            >
              <CheckCircle2 size={16} />
              <span>{traceIdx < vocabList.length - 1 ? '写好了！下一个词' : '全部描完！拿星星'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LUCY: LETTER TILES WORD BUILDER */}
      {/* ================================================================= */}
      {isLucyMode && subTab === 'secondary' && currentTileWord && (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: '3.4rem', marginBottom: 4 }}>{currentTileWord.emoji}</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ink-secondary)', marginBottom: 10 }}>
            {currentTileWord.meaningZh}（点字母积木拼出这个单词！）
          </div>
          <button
            className="btn btn-soft btn-sm"
            onClick={() =>
              speakEnglish(currentTileWord.word, { rate: 0.76, preferredVoiceName: settings.preferredVoiceName })
            }
          >
            <Volume2 size={17} />
            <span>听单词发音</span>
          </button>

          {/* Answer Slots */}
          <div className="tile-bank" style={{ marginTop: 18 }}>
            {currentTileWord.word.split('').map((_, idx) => {
              const picked = pickedLetters[idx];
              return (
                <button
                  key={`slot-${idx}`}
                  className="letter-tile slot"
                  onClick={() => {
                    if (!picked || tileSuccess) return;
                    setPickedLetters((prev) => prev.filter((_, i) => i !== idx));
                  }}
                >
                  {picked ? picked.ch : ''}
                </button>
              );
            })}
          </div>

          {/* Letter Bank */}
          <div className="tile-bank" style={{ marginTop: 18 }}>
            {scrambledLetters.map((item) => {
              const used = pickedLetters.some((p) => p.idx === item.idx);
              return (
                <button
                  key={`bank-${item.idx}`}
                  className="letter-tile"
                  style={{ opacity: used ? 0.25 : 1 }}
                  disabled={used || tileSuccess}
                  onClick={() => handlePickTile(item)}
                >
                  {item.ch}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setPickedLetters([])}>
              <RotateCcw size={16} />
              <span>清空重拼</span>
            </button>
            {tileSuccess && (
              <button
                className="btn btn-success"
                onClick={() => {
                  if (tileIdx < vocabList.length - 1) setTileIdx((i) => i + 1);
                  else onCompleteStep(100);
                }}
              >
                <Sparkles size={18} />
                <span>{tileIdx < vocabList.length - 1 ? '拼对啦！下一个词' : '全部通关！拿星星'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MICHAEL: PICTURE DICTATION */}
      {/* ================================================================= */}
      {!isLucyMode && subTab === 'primary' && currentDictWord && (
        <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 4 }}>{currentDictWord.emoji}</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
            {currentDictWord.meaningZh}
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
            第 {dictIdx + 1} / {vocabList.length} 题 · 听发音并拼写单词
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                speakEnglish(currentDictWord.word, { rate: 0.82, preferredVoiceName: settings.preferredVoiceName })
              }
            >
              <Volume2 size={18} />
              <span>播放听写发音</span>
            </button>
            <button className="btn btn-soft btn-sm" onClick={() => setDictHint((h) => !h)}>
              <Lightbulb size={17} />
              <span>{dictHint ? '隐藏提示' : '首尾字母提示'}</span>
            </button>
          </div>

          {dictHint && (
            <div style={{ marginBottom: 12, fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--brand)' }}>
              提示：{currentDictWord.word[0]}
              {' _ '.repeat(Math.max(1, currentDictWord.word.length - 2))}
              {currentDictWord.word[currentDictWord.word.length - 1]} ({currentDictWord.word.length} 个字母)
            </div>
          )}

          <input
            id="dictation-input"
            className="input-field"
            style={{ textAlign: 'center', fontSize: '1.35rem', fontFamily: 'var(--font-display)', letterSpacing: '0.06em' }}
            placeholder="在这里输入英文单词..."
            value={dictInput}
            onChange={(e) => {
              setDictInput(e.target.value);
              setDictFeedback('idle');
            }}
            onKeyDown={(e) => e.key === 'Enter' && checkDictation()}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />

          {dictFeedback === 'right' && (
            <div style={{ marginTop: 12, color: 'var(--success-deep)', fontWeight: 800 }}>
              🎉 拼写完全正确！{currentDictWord.word} ({currentDictWord.phonetic})
            </div>
          )}
          {dictFeedback === 'wrong' && (
            <div style={{ marginTop: 12, color: 'var(--accent-deep)', fontWeight: 800 }}>
              差一点点哦！再听一遍发音试试，或者点“首尾字母提示”！
            </div>
          )}

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center', gap: 10 }}>
            {dictFeedback !== 'right' ? (
              <button className="btn btn-primary" onClick={checkDictation}>
                <CheckCircle2 size={19} />
                <span>检查拼写</span>
              </button>
            ) : (
              <button className="btn btn-success" onClick={nextDictation}>
                <Sparkles size={19} />
                <span>{dictIdx < vocabList.length - 1 ? '下一题' : '听写通关！拿星星'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MICHAEL: SENTENCE BUILDER + AI / LOCAL FEEDBACK */}
      {/* ================================================================= */}
      {!isLucyMode && subTab === 'secondary' && sentencePrompt && (
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <span style={{ fontSize: '2.4rem' }}>{sentencePrompt.emoji}</span>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700 }}>
                {sentencePrompt.promptZh}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                可以点击下方词块组句，也可以直接自己打字造句！
              </div>
            </div>
          </div>

          {/* Word Chips */}
          <div className="tile-bank" style={{ justifyContent: 'flex-start', marginBottom: 14 }}>
            {scrambledWords.map((item) => {
              const used = chosenWords.includes(item.w);
              return (
                <button
                  key={`${item.w}-${item.i}`}
                  className={`btn btn-sm ${used ? 'btn-outline' : 'btn-soft'}`}
                  style={{ opacity: used ? 0.45 : 1 }}
                  onClick={() => {
                    if (used) {
                      const next = chosenWords.filter((w) => w !== item.w);
                      setChosenWords(next);
                      setFreeSentence(next.join(' '));
                    } else {
                      const next = [...chosenWords, item.w];
                      setChosenWords(next);
                      setFreeSentence(next.join(' '));
                    }
                  }}
                >
                  {item.w}
                </button>
              );
            })}
          </div>

          <input
            id="sentence-builder-input"
            className="input-field"
            style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}
            placeholder="点击词块或直接输入你的英文句子..."
            value={freeSentence}
            onChange={(e) => setFreeSentence(e.target.value)}
          />

          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                setChosenWords([]);
                setFreeSentence('');
                setAiReview(null);
              }}
            >
              <RotateCcw size={16} />
              <span>清空</span>
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmitSentence}
              disabled={reviewing || !freeSentence.trim()}
            >
              <Sparkles size={18} />
              <span>{reviewing ? 'AI 老师点评中...' : '提交让老师点评'}</span>
            </button>
          </div>

          {aiReview && (
            <div
              style={{
                marginTop: 16,
                background: 'var(--success-soft)',
                borderRadius: 16,
                padding: 16,
                color: 'var(--success-deep)',
              }}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
                🌟 {aiReview.praiseEn}（{aiReview.score} 分）
              </div>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: 4 }}>{aiReview.tipZh}</p>
              <p style={{ fontSize: '0.92rem', marginTop: 6, color: 'var(--ink-primary)' }}>
                示范句：<strong>{aiReview.correctedEn}</strong>
              </p>
              <div style={{ marginTop: 12 }}>
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => {
                    if (sentIdx < book.sentencePrompts.length - 1) {
                      setSentIdx((i) => i + 1);
                    } else {
                      onCompleteStep(aiReview.score);
                    }
                  }}
                >
                  {sentIdx < book.sentencePrompts.length - 1 ? '挑战下一句' : '造句完成！拿星星'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
