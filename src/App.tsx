import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Gamepad2, MessageCircle, Award } from 'lucide-react';
import type {
  Book,
  BookProgress,
  BookStep,
  ChildProfile,
  InteractiveStory,
  ParentSettings,
  PlacedSticker,
  RazLevel,
  SavedVocab,
  StickerItem,
  WordEntry,
} from './types';
import {
  deleteCustomBook,
  initDatabase,
  recordStepProgress,
  removeSavedVocab,
  saveCustomBook,
  saveProfile,
  saveSettings,
  upsertSavedVocab,
} from './services/db';
import { getAdaptiveRecommendation } from './services/adaptive';
import { INTERACTIVE_STORIES } from './data/interactiveStories';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { BookShelf } from './components/BookShelf';
import { BookStudio } from './components/BookReader/BookStudio';
import { InteractiveStoryPlayer } from './components/InteractiveStoryPlayer';
import { PlaygroundView } from './components/PlaygroundView';
import { StickerAlbum } from './components/StickerAlbum';
import { InteractStep } from './components/BookReader/InteractStep';
import { AiBookGeneratorModal } from './components/AiBookGeneratorModal';
import { EyeCareOverlay } from './components/EyeCareOverlay';
import { speakEnglish } from './services/speech';

const ParentCenter = lazy(() =>
  import('./components/ParentCenter').then((m) => ({ default: m.ParentCenter }))
);

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function computeNextStreak(lastActiveDate: string, currentStreak: number): { today: string; streakDays: number } {
  const now = new Date();
  const today = getLocalDateKey(now);
  if (lastActiveDate === today) {
    return { today, streakDays: Math.max(1, currentStreak) };
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (lastActiveDate === getLocalDateKey(yesterday)) {
    return { today, streakDays: Math.max(1, currentStreak) + 1 };
  }
  return { today, streakDays: 1 };
}

type MainTab = 'books' | 'playground' | 'buddy' | 'stickers';

export function App() {
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('michael');
  const [books, setBooks] = useState<Book[]>([]);
  const [progressList, setProgressList] = useState<BookProgress[]>([]);
  const [vocabList, setVocabList] = useState<SavedVocab[]>([]);
  const [settings, setSettings] = useState<ParentSettings | null>(null);

  const [mainTab, setMainTab] = useState<MainTab>('books');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [showParentCenter, setShowParentCenter] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const unlockingStickerRef = useRef(false);

  // Eye-care rest timer state
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const [showEyeCare, setShowEyeCare] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const reloadAll = async () => {
    const data = await initDatabase();
    setProfiles(data.profiles);
    setBooks(data.books);
    setProgressList(data.progressList);
    setVocabList(data.vocabList);
    setSettings(data.settings);
    setLoading(false);
  };

  useEffect(() => {
    reloadAll();
  }, []);

  useEffect(() => {
    scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mainTab, activeBookId, activeStoryId, activeProfileId]);

  // Eye-care minute ticker
  useEffect(() => {
    if (!settings?.eyeCareEnabled) return;
    const timer = window.setInterval(() => {
      setSessionMinutes((prev) => {
        const next = prev + 1;
        if (next >= settings.eyeCareMinutes) {
          setShowEyeCare(true);
        }
        return next;
      });
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [settings?.eyeCareEnabled, settings?.eyeCareMinutes]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  const activeBook = useMemo(
    () => (activeBookId ? books.find((b) => b.id === activeBookId) ?? null : null),
    [books, activeBookId]
  );

  const activeStory = useMemo<InteractiveStory | null>(
    () => (activeStoryId ? INTERACTIVE_STORIES.find((s) => s.id === activeStoryId) ?? null : null),
    [activeStoryId]
  );

  const kidStory = useMemo<InteractiveStory | undefined>(
    () => (activeProfile ? INTERACTIVE_STORIES.find((s) => s.targetKid === activeProfile.theme) : undefined),
    [activeProfile]
  );

  const childProgressMap = useMemo(() => {
    const map = new Map<string, BookProgress>();
    if (!activeProfile) return map;
    for (const p of progressList) {
      if (p.childId === activeProfile.id) {
        map.set(p.bookId, p);
      }
    }
    return map;
  }, [progressList, activeProfile]);

  const childVocab = useMemo(
    () => (activeProfile ? vocabList.filter((v) => v.childId === activeProfile.id) : []),
    [vocabList, activeProfile]
  );

  const savedWordSet = useMemo(
    () => new Set(childVocab.map((v) => v.word.toLowerCase())),
    [childVocab]
  );

  const recommendation = useMemo(() => {
    if (!activeProfile) return null;
    return getAdaptiveRecommendation(activeProfile, books, progressList);
  }, [activeProfile, books, progressList]);

  if (loading || !activeProfile || !settings || !recommendation) {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
        📚 正在打开 Michael &amp; Lucy 的绘本乐园...
      </div>
    );
  }

  const updateProfileState = async (updated: ChildProfile) => {
    await saveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleEarnStars = async (amount: number, reason: string) => {
    const { today, streakDays } = computeNextStreak(activeProfile.lastActiveDate, activeProfile.streakDays);
    const updated: ChildProfile = {
      ...activeProfile,
      stars: activeProfile.stars + amount,
      streakDays,
      lastActiveDate: today,
    };
    await updateProfileState(updated);
    showToast(reason);
  };

  const handleStepComplete = async (step: BookStep, score?: number, opts?: { silent?: boolean }) => {
    if (!activeBook) return;
    const { progress, newlyCompletedStep } = await recordStepProgress({
      childId: activeProfile.id,
      bookId: activeBook.id,
      step,
      score,
    });

    setProgressList((prev) => {
      const exists = prev.some((p) => p.id === progress.id);
      return exists ? prev.map((p) => (p.id === progress.id ? progress : p)) : [...prev, progress];
    });

    // Repeated completion of the same step within one visit: record best score only, no extra stars
    if (opts?.silent) return;

    if (newlyCompletedStep) {
      const reward = progress.completedSteps.length === 5 ? 5 : 2;
      const msg =
        progress.completedSteps.length === 5
          ? `🏆 太牛啦！《${activeBook.title}》5 步全通关！奖励 +${reward} 颗星！`
          : `⭐ 闯关成功！${activeProfile.name} 获得 +${reward} 颗星星！`;
      await handleEarnStars(reward, msg);
    } else {
      await handleEarnStars(1, `✨ 复习巩固真棒！+${1} 颗星星！`);
    }
  };

  const handleSaveVocab = async (entry: WordEntry, bookId: string) => {
    const item: SavedVocab = {
      id: `${activeProfile.id}::${entry.word.toLowerCase()}`,
      childId: activeProfile.id,
      word: entry.word,
      phonetic: entry.phonetic,
      meaningZh: entry.meaningZh,
      emoji: entry.emoji,
      bookId,
      mastery: 1,
      wrongCount: 0,
      lastPracticed: Date.now(),
    };
    await upsertSavedVocab(item);
    setVocabList((prev) => {
      const filtered = prev.filter((v) => v.id !== item.id);
      return [item, ...filtered];
    });
    showToast(`🔖 已将 “${entry.word}” 加入 ${activeProfile.name} 的生词本！`);
  };

  const handleRemoveVocab = async (id: string) => {
    await removeSavedVocab(id);
    setVocabList((prev) => prev.filter((v) => v.id !== id));
  };

  const handleUnlockSticker = async (sticker: StickerItem) => {
    if (unlockingStickerRef.current) return;
    if (activeProfile.stars < sticker.costStars) return;
    if (activeProfile.unlockedStickerIds.includes(sticker.id)) return;
    unlockingStickerRef.current = true;
    try {
      const updated: ChildProfile = {
        ...activeProfile,
        stars: activeProfile.stars - sticker.costStars,
        unlockedStickerIds: [...activeProfile.unlockedStickerIds, sticker.id],
      };
      await updateProfileState(updated);
      showToast(`🎉 解锁新贴纸：${sticker.emoji} ${sticker.name}！快放到场景里装扮吧！`);
      speakEnglish(`Yay! You unlocked ${sticker.nameEn}! ${sticker.funFactEn}`, {
        rate: 0.9,
        preferredVoiceName: settings.preferredVoiceName,
      });
    } finally {
      unlockingStickerRef.current = false;
    }
  };

  const handleUpdatePlacedStickers = async (placed: PlacedSticker[]) => {
    const updated: ChildProfile = {
      ...activeProfile,
      placedStickers: placed,
    };
    await updateProfileState(updated);
  };

  const handleReachStoryEnding = async (endingKey: string, endingTitleZh: string) => {
    const existing = activeProfile.completedStoryEndings ?? [];
    const isNew = !existing.includes(endingKey);
    const reward = isNew ? 4 : 1;
    const { today, streakDays } = computeNextStreak(activeProfile.lastActiveDate, activeProfile.streakDays);
    const updated: ChildProfile = {
      ...activeProfile,
      stars: activeProfile.stars + reward,
      streakDays,
      lastActiveDate: today,
      completedStoryEndings: isNew ? [...existing, endingKey] : existing,
    };
    await updateProfileState(updated);
    showToast(
      isNew
        ? `🏆 解锁新剧情结局「${endingTitleZh}」！奖励 +${reward} 颗星！`
        : `✨ 重温「${endingTitleZh}」真棒！+${reward} 颗星！`
    );
  };

  const handlePromoteLevel = async (nextLevel: RazLevel) => {
    const updated: ChildProfile = {
      ...activeProfile,
      currentLevel: nextLevel,
      targetLevel: nextLevel,
    };
    await updateProfileState(updated);
    showToast(`🚀 恭喜 ${activeProfile.name} 正式晋级 RAZ ${nextLevel} 级！`);
  };

  const handleAddBook = async (book: Book) => {
    await saveCustomBook(book);
    setBooks((prev) => [book, ...prev]);
    setActiveStoryId(null);
    setActiveBookId(book.id);
    setMainTab('books');
    showToast(`✨ 新绘本《${book.title}》已加入书架！`);
  };

  const handleDeleteBook = async (bookId: string) => {
    await deleteCustomBook(bookId);
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    if (activeBookId === bookId) setActiveBookId(null);
  };

  const handleUpdateSettings = (next: ParentSettings) => {
    saveSettings(next);
    setSettings(next);
  };

  return (
    <div className="app-shell" data-theme={activeProfile.theme}>
      <ProfileSwitcher
        profiles={profiles}
        activeProfile={activeProfile}
        onSelectProfile={(id) => {
          setActiveProfileId(id);
          setActiveBookId(null);
          setActiveStoryId(null);
        }}
        onOpenParentCenter={() => setShowParentCenter(true)}
        onGoHome={() => {
          setActiveBookId(null);
          setActiveStoryId(null);
          setMainTab('books');
        }}
      />

      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      <div ref={scrollAreaRef} className="main-scroll-area">
        <main className="main-container">
          {activeStory ? (
            <InteractiveStoryPlayer
              key={`${activeProfile.id}-${activeStory.id}`}
              story={activeStory}
              profile={activeProfile}
              settings={settings}
              suggestedRate={recommendation.suggestedSpeechRate}
              savedWordSet={savedWordSet}
              onBack={() => setActiveStoryId(null)}
              onSaveVocab={(entry) => handleSaveVocab(entry, activeStory.id)}
              onReachEnding={handleReachStoryEnding}
            />
          ) : activeBook ? (
            <BookStudio
              key={`${activeProfile.id}-${activeBook.id}`}
              book={activeBook}
              profile={activeProfile}
              settings={settings}
              progress={childProgressMap.get(activeBook.id)}
              suggestedRate={recommendation.suggestedSpeechRate}
              savedWordSet={savedWordSet}
              onBack={() => setActiveBookId(null)}
              onSaveVocab={handleSaveVocab}
              onStepComplete={handleStepComplete}
            />
          ) : mainTab === 'books' ? (
            <BookShelf
              profile={activeProfile}
              recommendation={recommendation}
              interactiveStory={kidStory}
              progressMap={childProgressMap}
              hasGeminiKey={Boolean(settings.geminiApiKey.trim())}
              onOpenBook={(book) => setActiveBookId(book.id)}
              onOpenStory={(story) => setActiveStoryId(story.id)}
              onOpenAiGenerator={() => setShowAiGenerator(true)}
              onPromoteLevel={handlePromoteLevel}
            />
          ) : mainTab === 'playground' ? (
            <PlaygroundView
              profile={activeProfile}
              books={books}
              savedVocab={childVocab}
              settings={settings}
              onEarnStars={handleEarnStars}
              onRemoveVocab={handleRemoveVocab}
            />
          ) : mainTab === 'buddy' ? (
            <div>
              <section className="hero-banner" style={{ marginBottom: 16 }}>
                <div>
                  <h1 style={{ fontSize: '1.5rem' }}>
                    {activeProfile.buddyEmoji} 随时和 {activeProfile.buddyName} 聊英语
                  </h1>
                  <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>
                    不用打开绘本，随时聊 {activeProfile.interests.slice(0, 3).join('、')}，自动匹配 RAZ {activeProfile.currentLevel} 级语速！
                  </p>
                </div>
              </section>
              <InteractStep
                key={`lounge-${activeProfile.id}`}
                profile={activeProfile}
                settings={settings}
                suggestedRate={recommendation.suggestedSpeechRate}
                onCompleteStep={() => handleEarnStars(2, `💬 英语畅聊太棒了！+2 颗星！`)}
              />
            </div>
          ) : (
            <StickerAlbum
              profile={activeProfile}
              settings={settings}
              onUnlockSticker={handleUnlockSticker}
              onUpdatePlacedStickers={handleUpdatePlacedStickers}
            />
          )}
        </main>
      </div>

      {/* Bottom Tab Navigation (Pinned Flex Footer; hidden inside Book/Story for full-screen immersion) */}
      {!activeBook && !activeStory && (
        <nav className="bottom-nav" aria-label="主导航">
          <div className="bottom-nav-inner">
            <button
              id="nav-books"
              className={`nav-item ${mainTab === 'books' ? 'active' : ''}`}
              onClick={() => {
                setActiveBookId(null);
                setActiveStoryId(null);
                setMainTab('books');
              }}
            >
              <BookOpen size={22} />
              <span>RAZ 绘本馆</span>
            </button>

            <button
              id="nav-playground"
              className={`nav-item ${mainTab === 'playground' ? 'active' : ''}`}
              onClick={() => {
                setActiveBookId(null);
                setActiveStoryId(null);
                setMainTab('playground');
              }}
            >
              <Gamepad2 size={22} />
              <span>游乐场/词库</span>
            </button>

            <button
              id="nav-buddy"
              className={`nav-item ${mainTab === 'buddy' ? 'active' : ''}`}
              onClick={() => {
                setActiveBookId(null);
                setActiveStoryId(null);
                setMainTab('buddy');
              }}
            >
              <MessageCircle size={22} />
              <span>AI 语音聊</span>
            </button>

            <button
              id="nav-stickers"
              className={`nav-item ${mainTab === 'stickers' ? 'active' : ''}`}
              onClick={() => {
                setActiveBookId(null);
                setActiveStoryId(null);
                setMainTab('stickers');
              }}
            >
              <Award size={22} />
              <span>主题收集册</span>
            </button>
          </div>
        </nav>
      )}

      {/* Modals */}
      {showAiGenerator && (
        <AiBookGeneratorModal
          profile={activeProfile}
          settings={settings}
          onClose={() => setShowAiGenerator(false)}
          onCreatedBook={handleAddBook}
          onOpenParentSettings={() => setShowParentCenter(true)}
        />
      )}

      {showParentCenter && (
        <Suspense
          fallback={
            <div className="modal-backdrop">
              <div className="modal-card" style={{ textAlign: 'center', padding: 32 }}>
                ⚙️ 正在打开家长中心...
              </div>
            </div>
          }
        >
          <ParentCenter
            profiles={profiles}
            books={books}
            progressList={progressList}
            vocabList={vocabList}
            settings={settings}
            onClose={() => setShowParentCenter(false)}
            onUpdateProfile={updateProfileState}
            onUpdateSettings={handleUpdateSettings}
            onAddBook={handleAddBook}
            onDeleteBook={handleDeleteBook}
            onBackupImported={reloadAll}
          />
        </Suspense>
      )}

      {showEyeCare && (
        <EyeCareOverlay
          minutesElapsed={sessionMinutes}
          kidName={activeProfile.name}
          onResume={() => {
            setShowEyeCare(false);
            setSessionMinutes(0);
          }}
        />
      )}
    </div>
  );
}

export default App;
