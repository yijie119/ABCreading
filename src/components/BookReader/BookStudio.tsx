import React, { useEffect, useState } from 'react';
import { ArrowLeft, Headphones, Mic, PenTool, Gamepad2, MessageCircle } from 'lucide-react';
import type {
  Book,
  BookProgress,
  BookStep,
  ChildProfile,
  ParentSettings,
  WordEntry,
} from '../../types';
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
  onStepComplete: (step: BookStep, score?: number) => void;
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
  const completedSteps = progress?.completedSteps ?? [];

  useEffect(() => {
    const scroller = document.querySelector('.main-scroll-area');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStep]);

  const handleCompleteAndAdvance = (step: BookStep, score?: number) => {
    onStepComplete(step, score);
    const idx = STEPS.findIndex((s) => s.key === step);
    if (idx >= 0 && idx < STEPS.length - 1) {
      window.setTimeout(() => {
        setActiveStep(STEPS[idx + 1].key);
      }, 650);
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

        <div style={{ width: 96 }} />
      </div>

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
              onClick={() => setActiveStep(s.key)}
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
          onCompleteStep={() => onStepComplete('interact')}
        />
      )}
    </div>
  );
};
