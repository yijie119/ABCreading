import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Headphones, Mic, PenTool, Gamepad2, MessageCircle, Trophy, Volume2, VolumeX } from 'lucide-react';
import type {
  Book,
  BookProgress,
  BookStep,
  ChildProfile,
  ParentSettings,
  WordEntry,
} from '../../types';
import { isSfxMuted, playFanfare, playPop, setSfxMuted } from '../../services/sfx';
import { ListenStep } from './ListenStep';
import { SpeakStep } from './SpeakStep';
import { WriteStep } from './WriteStep';
import { PlayPracticeStep } from './PlayPracticeStep';
import { InteractStep } from './InteractStep';

interface BookStudioProps {
  book: Book;
  profile: ChildProfile;
  settings: ParentSettings;
  progress?: BookProgress;
  suggestedRate: number;
  savedWordSet: Set<string>;
  onBack: () => void;
  onSaveVocab: (entry: WordEntry, bookId: string) => void;
  onStepComplete: (step: BookStep, score?: number, opts?: { silent?: boolean }) => void;
}

const STEPS: { key: BookStep; label: string; icon: React.ReactNode }[] = [
  { key: 'listen', label: '1. 听绘本', icon: <Headphones size={18} /> },
  { key: 'speak', label: '2. 跟读说', icon: <Mic size={18} /> },
  { key: 'write', label: '3. 写一写', icon: <PenTool size={18} /> },
  { key: 'play', label: '4. 玩与练', icon: <Gamepad2 size={18} /> },
  { key: 'interact', label: '5. AI语音聊', icon: <MessageCircle size={18} /> },
];

export const BookStudio: React.FC<BookStudioProps> = ({
  book,
  profile,
  settings,
  progress,
  suggestedRate,
  savedWordSet,
  onBack,
  onSaveVocab,
  onStepComplete,
}) => {
  const [activeStep, setActiveStep] = useState<BookStep>('listen');
  const [toastMsg, setToastMsg] = useState('');
  const [muted, setMuted] = useState(() => isSfxMuted());
  const completedSteps = progress?.completedSteps ?? [];
  const allStepsDone = completedSteps.length >= 5;

  useEffect(() => {
    const scroller = document.querySelector('.main-scroll-area');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStep]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) playPop();
  };

  // Each step awards stars at most once per visit to this book (prevents repeated-callback star farming).
  const sessionDoneRef = useRef<Set<BookStep>>(new Set());
  const toastTimerRef = useRef<number | null>(null);
  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

  const recordCompletion = (step: BookStep, score?: number): boolean => {
    const repeatInSession = sessionDoneRef.current.has(step);
    sessionDoneRef.current.add(step);
    onStepComplete(step, score, { silent: repeatInSession });
    return !repeatInSession;
  };

  const handleCompleteAndAdvance = (step: BookStep, score?: number) => {
    const firstThisVisit = recordCompletion(step, score);
    if (firstThisVisit) {
      playFanfare();
      const label = STEPS.find((s) => s.key === step)?.label ?? '';
      const scoreText = typeof score === 'number' && score > 0 ? `（得分 ${score}）` : '';
      setToastMsg(`🎉 太棒了 ${profile.name}！完成「${label}」${scoreText} ⭐`);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3200);
    }

    const idx = STEPS.findIndex((s) => s.key === step);
    if (idx >= 0 && idx < STEPS.length - 1) {
      window.setTimeout(() => {
        setActiveStep(STEPS[idx + 1].key);
      }, 900);
    }
  };

  return (
    <div>
      {/* Top Bar */}
      <div className="studio-topbar">
        <button id="studio-back-btn" className="btn btn-outline btn-sm" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>返回书架</span>
        </button>

        <div style={{ textAlign: 'center', flex: 1 }}>
          <h1 style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>
            {book.title}{' '}
            <span className="level-badge" style={{ verticalAlign: 'middle', marginLeft: 6 }}>
              RAZ {book.level}
            </span>
          </h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            {book.titleZh} · 已通关 {completedSteps.length}/5 步
          </div>
        </div>

        <button
          className="icon-btn"
          onClick={handleToggleMute}
          title={muted ? '开启趣味音效' : '静音趣味音效'}
          aria-label="切换音效"
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* Step Completion Celebration Toast */}
      {toastMsg && (
        <div
          style={{
            marginBottom: 12,
            padding: '12px 16px',
            borderRadius: 16,
            background: 'linear-gradient(90deg, var(--gold-soft), var(--success-soft))',
            border: '2px solid var(--gold)',
            color: '#4E3100',
            fontWeight: 900,
            fontSize: '0.96rem',
            textAlign: 'center',
            boxShadow: '0 8px 20px rgba(245, 176, 27, 0.2)',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Grand Book-Completed Banner */}
      {allStepsDone && (
        <div
          style={{
            marginBottom: 14,
            padding: '12px 16px',
            borderRadius: 18,
            background: 'linear-gradient(135deg, #FEF3C7 0%, #FCE7F3 100%)',
            border: '2px solid #F5B01B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trophy size={26} color="#D97706" />
            <div>
              <div style={{ fontWeight: 900, color: '#78350F', fontSize: '0.98rem' }}>
                🏆 恭喜 {profile.name} 全部通关《{book.titleZh}》！
              </div>
              <div style={{ fontSize: '0.82rem', color: '#92400E', fontWeight: 700 }}>
                5/5 步大满贯！快回书架解锁新绘本或去贴纸屋贴新贴纸吧 ✨
              </div>
            </div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={onBack}>
            <span>回书架领奖</span>
          </button>
        </div>
      )}

      {/* 5-Step Free-Jump Tab Bar */}
      <nav className="step-tabs" aria-label="绘本五步学习流程">
        {STEPS.map((s) => {
          const isActive = activeStep === s.key;
          const isDone = completedSteps.includes(s.key);
          return (
            <button
              key={s.key}
              id={`step-tab-${s.key}`}
              className={`step-tab ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => {
                playPop();
                setActiveStep(s.key);
              }}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Step Canvas */}
      {activeStep === 'listen' && (
        <ListenStep
          book={book}
          profile={profile}
          settings={settings}
          suggestedRate={suggestedRate}
          savedWordSet={savedWordSet}
          onSaveVocab={(entry) => onSaveVocab(entry, book.id)}
          onCompleteStep={() => handleCompleteAndAdvance('listen')}
        />
      )}

      {activeStep === 'speak' && (
        <SpeakStep
          book={book}
          profile={profile}
          settings={settings}
          suggestedRate={suggestedRate}
          savedWordSet={savedWordSet}
          onSaveVocab={(entry) => onSaveVocab(entry, book.id)}
          onCompleteStep={(score) => handleCompleteAndAdvance('speak', score)}
        />
      )}

      {activeStep === 'write' && (
        <WriteStep
          book={book}
          profile={profile}
          settings={settings}
          onCompleteStep={(score) => handleCompleteAndAdvance('write', score)}
        />
      )}

      {activeStep === 'play' && (
        <PlayPracticeStep
          book={book}
          settings={settings}
          onCompleteStep={(score) => handleCompleteAndAdvance('play', score)}
        />
      )}

      {activeStep === 'interact' && (
        <InteractStep
          profile={profile}
          settings={settings}
          book={book}
          suggestedRate={suggestedRate}
          onCompleteStep={() => recordCompletion('interact')}
        />
      )}
    </div>
  );
};
