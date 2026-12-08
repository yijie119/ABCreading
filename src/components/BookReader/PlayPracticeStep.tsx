import React, { useMemo, useRef, useState } from 'react';
import { Volume2, Sparkles, Gamepad2, HelpCircle, CheckCircle2, Puzzle } from 'lucide-react';
import type { Book, ParentSettings } from '../../types';
import { speakEnglish } from '../../services/speech';
import { playCorrect, playFanfare, playGentleRetry, playPop } from '../../services/sfx';

interface PlayPracticeStepProps {
  book: Book;
  settings: ParentSettings;
  onCompleteStep: (score: number) => void;
}

export const PlayPracticeStep: React.FC<PlayPracticeStepProps> = ({
  book,
  settings,
  onCompleteStep,
}) => {
  const [gameMode, setGameMode] = useState<'bubbles' | 'match' | 'quiz'>('bubbles');

  // =========================================================================
  // GAME 1: Listen & Pop Bubbles
  // =========================================================================
  const bubbleVocab = useMemo(() => book.vocabulary.slice(0, 6), [book.vocabulary]);
  const [bubbleRound, setBubbleRound] = useState(0);
  const [bubbleState, setBubbleState] = useState<{ word: string; status: 'correct' | 'wrong' } | null>(null);
  const [bubbleScore, setBubbleScore] = useState(0);
  const bubbleMissedRef = useRef<Set<string>>(new Set());

  const targetBubble = bubbleVocab[bubbleRound % Math.max(1, bubbleVocab.length)];

  const handlePopBubble = (word: string) => {
    if (!targetBubble) return;
    if (word === targetBubble.word) {
      playPop();
      playCorrect();
      setBubbleState({ word, status: 'correct' });
      // Honest scoring: only first-try pops count as correct
      if (!bubbleMissedRef.current.has(word)) setBubbleScore((s) => s + 1);
      speakEnglish(`Yay! ${word}!`, { rate: 0.9, preferredVoiceName: settings.preferredVoiceName });
      window.setTimeout(() => {
        setBubbleState(null);
        if (bubbleRound + 1 < bubbleVocab.length) {
          const nextIdx = bubbleRound + 1;
          setBubbleRound(nextIdx);
          speakEnglish(bubbleVocab[nextIdx].word, {
            rate: 0.82,
            preferredVoiceName: settings.preferredVoiceName,
          });
        } else {
          playFanfare();
          setGameMode('match');
        }
      }, 850);
    } else {
      playGentleRetry();
      bubbleMissedRef.current.add(targetBubble.word);
      setBubbleState({ word, status: 'wrong' });
      speakEnglish(targetBubble.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName });
      window.setTimeout(() => setBubbleState(null), 500);
    }
  };

  // =========================================================================
  // GAME 2: Picture-Word Match
  // =========================================================================
  const matchItems = useMemo(() => book.vocabulary.slice(0, 4), [book.vocabulary]);
  const shuffledRight = useMemo(
    () =>
      [...matchItems].sort(
        (a, b) => ((a.word.charCodeAt(0) * 7) % 13) - ((b.word.charCodeAt(0) * 7) % 13)
      ),
    [matchItems]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);

  const handleSelectRight = (word: string) => {
    if (!selectedLeft || matchedWords.includes(word)) return;
    if (selectedLeft === word) {
      const next = [...matchedWords, word];
      setMatchedWords(next);
      setSelectedLeft(null);
      if (next.length === matchItems.length) playFanfare();
      else playCorrect();
      speakEnglish(word, { rate: 0.85, preferredVoiceName: settings.preferredVoiceName });
    } else {
      playGentleRetry();
      setSelectedLeft(null);
    }
  };

  // =========================================================================
  // GAME 3: Story Comprehension Quiz
  // =========================================================================
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);

  const currentQuiz = book.quiz[quizIdx];

  const handlePickQuiz = (optIdx: number) => {
    if (pickedOption !== null || !currentQuiz) return;
    setPickedOption(optIdx);
    const isRight = optIdx === currentQuiz.correctIndex;
    if (isRight) {
      playCorrect();
      setQuizCorrectCount((c) => c + 1);
      speakEnglish('Awesome job!', { rate: 0.92, preferredVoiceName: settings.preferredVoiceName });
    } else {
      playGentleRetry();
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 < book.quiz.length) {
      playPop();
      setQuizIdx((i) => i + 1);
      setPickedOption(null);
    } else {
      // Honest score (no artificial floor): first-try bubble pops + correct quiz answers
      const pct = Math.round(
        ((quizCorrectCount + bubbleScore) / Math.max(1, book.quiz.length + bubbleVocab.length)) * 100
      );
      onCompleteStep(Math.max(0, Math.min(100, pct)));
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>🎮 趣味游乐场 &amp; 绘本小测</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            边玩边巩固本课核心单词和故事理解，3 个小游戏随便挑！
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${gameMode === 'bubbles' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setGameMode('bubbles')}
          >
            <Gamepad2 size={16} />
            <span>听音消泡泡</span>
          </button>
          <button
            className={`btn btn-sm ${gameMode === 'match' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setGameMode('match')}
          >
            <Puzzle size={16} />
            <span>看图连连看</span>
          </button>
          <button
            className={`btn btn-sm ${gameMode === 'quiz' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setGameMode('quiz')}
          >
            <HelpCircle size={16} />
            <span>理解小测</span>
          </button>
        </div>
      </div>

      {/* GAME 1: BUBBLE POP */}
      {gameMode === 'bubbles' && targetBubble && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 12 }}>
            <span className="pill" style={{ background: 'var(--gold-soft)', color: '#7A4F00' }}>
              第 {bubbleRound + 1} / {bubbleVocab.length} 关 · 听发音戳破正确的泡泡！
            </span>
          </div>

          <button
            id="bubble-play-audio-btn"
            className="btn btn-accent"
            onClick={() =>
              speakEnglish(targetBubble.word, { rate: 0.82, preferredVoiceName: settings.preferredVoiceName })
            }
          >
            <Volume2 size={21} />
            <span>听单词：“{targetBubble.word}”</span>
          </button>

          <div className="bubble-arena">
            {bubbleVocab.map((item) => {
              const st = bubbleState?.word === item.word ? bubbleState.status : '';
              return (
                <button
                  key={item.word}
                  className={`bubble-btn ${st}`}
                  onClick={() => handlePopBubble(item.word)}
                >
                  <span style={{ fontSize: '2.5rem' }}>{item.emoji}</span>
                  <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
                    {item.meaningZh}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 2: MATCH */}
      {gameMode === 'match' && (
        <div>
          <p style={{ textAlign: 'center', fontWeight: 800, color: 'var(--ink-secondary)' }}>
            先点左边的英文单词，再点右边对应的图案！({matchedWords.length}/{matchItems.length})
          </p>
          <div className="match-grid">
            <div className="match-col">
              {matchItems.map((item) => {
                const isMatched = matchedWords.includes(item.word);
                return (
                  <button
                    key={`l-${item.word}`}
                    className={`match-card ${selectedLeft === item.word ? 'selected' : ''} ${
                      isMatched ? 'matched' : ''
                    }`}
                    disabled={isMatched}
                    onClick={() => {
                      setSelectedLeft(item.word);
                      speakEnglish(item.word, { rate: 0.85, preferredVoiceName: settings.preferredVoiceName });
                    }}
                  >
                    <Volume2 size={16} />
                    <span>{item.word}</span>
                  </button>
                );
              })}
            </div>
            <div className="match-col">
              {shuffledRight.map((item) => {
                const isMatched = matchedWords.includes(item.word);
                return (
                  <button
                    key={`r-${item.word}`}
                    className={`match-card ${isMatched ? 'matched' : ''}`}
                    disabled={isMatched}
                    onClick={() => handleSelectRight(item.word)}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{item.emoji}</span>
                    <span>{item.meaningZh}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {matchedWords.length === matchItems.length && (
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button className="btn btn-success" onClick={() => setGameMode('quiz')}>
                <Sparkles size={18} />
                <span>连连看全对！进入绘本理解小测</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 3: STORY QUIZ */}
      {gameMode === 'quiz' && currentQuiz && (
        <div style={{ maxWidth: 580, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
              绘本理解第 {quizIdx + 1} / {book.quiz.length} 题
            </span>
            <button
              className="btn btn-soft btn-sm"
              onClick={() =>
                speakEnglish(currentQuiz.questionEn, {
                  rate: 0.85,
                  preferredVoiceName: settings.preferredVoiceName,
                })
              }
            >
              <Volume2 size={16} />
              <span>听题目</span>
            </button>
          </div>

          <h3 style={{ fontSize: '1.3rem', marginBottom: 4 }}>{currentQuiz.questionEn}</h3>
          <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, marginBottom: 16 }}>
            {currentQuiz.questionZh}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {currentQuiz.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isCorrect = idx === currentQuiz.correctIndex;
              let bg = 'var(--bg-surface)';
              let border = 'var(--border-subtle)';
              if (pickedOption !== null) {
                if (isCorrect) {
                  bg = 'var(--success-soft)';
                  border = 'var(--success)';
                } else if (isPicked) {
                  bg = 'var(--danger-soft)';
                  border = 'var(--danger)';
                }
              }

              return (
                <button
                  key={opt.label}
                  onClick={() => handlePickQuiz(idx)}
                  disabled={pickedOption !== null}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 18px',
                    borderRadius: 16,
                    border: `2px solid ${border}`,
                    background: bg,
                    cursor: pickedOption === null ? 'pointer' : 'default',
                    textAlign: 'left',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.08rem',
                    fontWeight: 600,
                  }}
                >
                  <span style={{ fontSize: '1.6rem' }}>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div
              style={{
                marginTop: 16,
                padding: 14,
                borderRadius: 16,
                background: 'var(--gold-soft)',
                color: '#5B3700',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <span>💡 {currentQuiz.explanationZh}</span>
              <button className="btn btn-success btn-sm" onClick={handleNextQuiz}>
                <CheckCircle2 size={17} />
                <span>{quizIdx + 1 < book.quiz.length ? '下一题' : '通关拿星星！'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
