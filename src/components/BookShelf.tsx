import React, { useMemo, useState } from 'react';
import { Sparkles, Trophy, BookOpenCheck, Wand2, Filter, Compass } from 'lucide-react';
import type {
  AdaptiveRecommendation,
  Book,
  BookProgress,
  ChildProfile,
  InteractiveStory,
  RazLevel,
} from '../types';
import { RAZ_LEVEL_MAP, RAZ_LEVEL_SPECS } from '../data/razLevels';
import { BookIllustration } from './BookIllustration';

interface BookShelfProps {
  profile: ChildProfile;
  recommendation: AdaptiveRecommendation;
  interactiveStories: InteractiveStory[];
  progressMap: Map<string, BookProgress>;
  hasGeminiKey: boolean;
  onOpenBook: (book: Book) => void;
  onOpenStory: (story: InteractiveStory) => void;
  onOpenAiGenerator: () => void;
  onPromoteLevel: (nextLevel: RazLevel) => void;
}

const STEP_LABELS = ['听', '读', '写', '玩', '聊'] as const;
const STEP_KEYS = ['listen', 'speak', 'write', 'play', 'interact'] as const;

export const BookShelf: React.FC<BookShelfProps> = ({
  profile,
  recommendation,
  interactiveStories,
  progressMap,
  hasGeminiKey,
  onOpenBook,
  onOpenStory,
  onOpenAiGenerator,
  onPromoteLevel,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'recommended' | 'all' | RazLevel>('recommended');
  const [selectedInterest, setSelectedInterest] = useState<string>('ALL');

  const availableLevels = useMemo(() => {
    const set = new Set<RazLevel>(['aa', 'A', 'B', 'C', 'D', 'E', 'F']);
    for (const b of recommendation.recommendedBooks) set.add(b.level);
    return RAZ_LEVEL_SPECS.filter((s) => set.has(s.level)).map((s) => s.level);
  }, [recommendation.recommendedBooks]);

  const filteredBooks = useMemo(() => {
    return recommendation.recommendedBooks.filter((book) => {
      if (selectedLevel !== 'recommended' && selectedLevel !== 'all' && book.level !== selectedLevel) {
        return false;
      }
      if (selectedInterest !== 'ALL') {
        const keyword = selectedInterest.split(' ')[0].toLowerCase();
        const matches = book.interests.some((t) => t.toLowerCase().includes(keyword));
        if (!matches) return false;
      }
      return true;
    });
  }, [recommendation.recommendedBooks, selectedLevel, selectedInterest]);

  const { levelUpCandidate } = recommendation;
  const currentSpec = RAZ_LEVEL_MAP[profile.currentLevel];

  return (
    <div>
      {/* Personalized Kid Welcome Banner */}
      <section className="hero-banner">
        <div className="hero-left">
          <img src={profile.avatarUrl} alt={profile.name} className="hero-avatar" />
          <div>
            <h1 className="hero-greeting">
              Hi, {profile.name}! {profile.theme === 'michael' ? '🚀' : '🎀'}
            </h1>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem', fontWeight: 700, marginTop: 2 }}>
              {profile.theme === 'michael'
                ? '今天想探索神秘黑洞、登陆火星，还是开新干线冲上云霄？'
                : '今天想做草莓蛋糕、樱花野餐，还是和小猫玩？'}
            </p>
            <div className="hero-meta">
              <span className="level-badge">
                RAZ {profile.currentLevel}
                {profile.targetLevel !== profile.currentLevel ? `–${profile.targetLevel}` : ''} · {currentSpec.stageZh}
              </span>
              <span className="pill" style={{ background: 'var(--bg-soft)', color: 'var(--ink-secondary)' }}>
                🔥 坚持 {profile.streakDays} 天
              </span>
              <span className="pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}>
                {profile.buddyEmoji} 伙伴：{profile.buddyName}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button id="ai-create-book-btn" className="btn btn-accent" onClick={onOpenAiGenerator}>
            <Wand2 size={19} />
            <span>AI 生成专属绘本</span>
          </button>
        </div>
      </section>

      {/* Featured Choose-Your-Own-Adventure Interactive Story Cards */}
      {interactiveStories.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              interactiveStories.length > 1 ? 'repeat(auto-fit, minmax(320px, 1fr))' : '1fr',
            gap: 14,
            marginBottom: 18,
          }}
        >
          {interactiveStories.map((story) => {
            const storyTotalEndings = Object.values(story.nodes).filter((n) => n.isEnding).length;
            const storyFoundEndings = Object.values(story.nodes).filter(
              (n) => n.isEnding && (profile.completedStoryEndings ?? []).includes(`${story.id}::${n.id}`)
            ).length;
            const isBlackHole = story.id === 'adventure-michael-black-hole';

            return (
              <section
                key={story.id}
                className="card"
                style={{
                  background: isBlackHole
                    ? 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)'
                    : 'var(--brand-soft)',
                  borderColor: isBlackHole ? '#6366F1' : 'var(--brand)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: '16px 20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 240px' }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 18,
                      background: isBlackHole ? '#1E1B4B' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem',
                      boxShadow: '0 6px 14px rgba(0,0,0,0.1)',
                      flexShrink: 0,
                    }}
                  >
                    {story.coverEmoji}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        className="level-badge"
                        style={isBlackHole ? { background: '#4338CA', color: '#FFFFFF' } : undefined}
                      >
                        {isBlackHole ? '🌀 全新黑洞科幻冒险' : '✨ 自选剧情互动绘本'} · RAZ {story.level}
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--brand-deep)' }}>
                        结局收集 {storyFoundEndings}/{storyTotalEndings}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: '1.12rem',
                        marginTop: 4,
                      }}
                    >
                      {story.title} · {story.titleZh}
                    </div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                      {story.subtitleZh}
                    </div>
                  </div>
                </div>
                <button
                  id={`open-interactive-story-${story.id}`}
                  className="btn btn-primary"
                  style={isBlackHole ? { background: '#4338CA' } : undefined}
                  onClick={() => onOpenStory(story)}
                >
                  <Compass size={19} />
                  <span>开始自选冒险</span>
                </button>
              </section>
            );
          })}
        </div>
      )}

      {/* Adaptive Level-Up Challenge Card */}
      {levelUpCandidate.challengeBook && (
        <section className="challenge-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: 'var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#5B3700',
                flexShrink: 0,
              }}
            >
              <Trophy size={24} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#5B3700' }}>
                {levelUpCandidate.eligible
                  ? `🎉 太厉害了！${profile.name} 已达到 RAZ ${levelUpCandidate.nextLevel} 升级条件！`
                  : `进阶目标：RAZ ${levelUpCandidate.nextLevel} 级挑战书`}
              </div>
              <div style={{ fontSize: '0.86rem', color: '#7A4F00', fontWeight: 700, marginTop: 2 }}>
                {levelUpCandidate.eligible
                  ? `当前级别已完成 ${levelUpCandidate.completedAtCurrent} 本（平均正确率 ${levelUpCandidate.avgAccuracy}%），试试《${levelUpCandidate.challengeBook.title}》吧！`
                  : `当前级别完成进度 ${Math.min(levelUpCandidate.completedAtCurrent, levelUpCandidate.requiredBooks)}/${levelUpCandidate.requiredBooks} 本${
                      levelUpCandidate.avgAccuracy > 0 ? ` · 综合正确率 ${levelUpCandidate.avgAccuracy}%` : ''
                    }，随时也可以提前挑战《${levelUpCandidate.challengeBook.titleZh}》！`}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn btn-gold btn-sm"
              onClick={() => onOpenBook(levelUpCandidate.challengeBook!)}
            >
              <Sparkles size={16} />
              <span>挑战 RAZ {levelUpCandidate.challengeBook.level}</span>
            </button>
            {levelUpCandidate.eligible && (
              <button
                className="btn btn-success btn-sm"
                onClick={() => onPromoteLevel(levelUpCandidate.nextLevel)}
              >
                升到 RAZ {levelUpCandidate.nextLevel}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Interest Chips & RAZ Level Filter Bar */}
      <div className="filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Filter size={16} color="var(--ink-muted)" />
          <button
            className={`interest-chip ${selectedInterest === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedInterest('ALL')}
          >
            全部兴趣
          </button>
          {profile.interests.map((tag) => (
            <button
              key={tag}
              className={`interest-chip ${selectedInterest === tag ? 'active' : ''}`}
              onClick={() => setSelectedInterest(selectedInterest === tag ? 'ALL' : tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="raz-scroller" aria-label="按 RAZ 分级筛选">
          <button
            className={`raz-tab ${selectedLevel === 'recommended' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('recommended')}
          >
            ✨ 为 {profile.name} 推荐
          </button>
          <button
            className={`raz-tab ${selectedLevel === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedLevel('all')}
          >
            全书架
          </button>
          {availableLevels.map((lvl) => (
            <button
              key={lvl}
              className={`raz-tab ${selectedLevel === lvl ? 'active' : ''}`}
              onClick={() => setSelectedLevel(lvl)}
            >
              RAZ {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Picture Books Grid */}
      {filteredBooks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ fontSize: '2.2rem', marginBottom: 8 }}>📚</p>
          <h3 style={{ marginBottom: 6 }}>这个筛选条件下还没有绘本哦</h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 16 }}>
            {hasGeminiKey
              ? '点下面的按钮，马上用 Google AI 为孩子定制一本！'
              : '切换“为我推荐”查看内置精选书，或在家长中心填入免费 Gemini Key 生成更多绘本。'}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-soft"
              onClick={() => {
                setSelectedLevel('recommended');
                setSelectedInterest('ALL');
              }}
            >
              查看全部推荐
            </button>
            <button className="btn btn-primary" onClick={onOpenAiGenerator}>
              <Wand2 size={18} />
              <span>AI 定制绘本</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="books-grid">
          {filteredBooks.map((book) => {
            const prog = progressMap.get(book.id);
            const completedSteps = prog?.completedSteps ?? [];
            const isRecommendedMatch =
              book.targetKid === profile.theme ||
              book.level === profile.currentLevel ||
              book.level === profile.targetLevel;

            return (
              <article
                key={book.id}
                id={`book-card-${book.id}`}
                className="book-card"
                onClick={() => onOpenBook(book)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpenBook(book)}
              >
                <div className="book-cover-wrap">
                  <BookIllustration book={book} isCover />
                  <span className="book-level-ribbon" style={{ borderLeft: `4px solid ${RAZ_LEVEL_MAP[book.level].badgeColor}` }}>
                    RAZ {book.level}
                  </span>
                  {book.source !== 'builtin' ? (
                    <span className="book-source-tag">
                      {book.source === 'ai' ? '✨ AI 定制' : '📄 PDF 导入'}
                    </span>
                  ) : isRecommendedMatch ? (
                    <span className="book-source-tag" style={{ background: 'var(--brand)' }}>
                      适合 {profile.name}
                    </span>
                  ) : null}
                </div>

                <div className="book-body">
                  <div className="book-title">{book.title}</div>
                  <div className="book-title-zh">{book.titleZh}</div>
                  <p className="book-summary">{book.summaryZh}</p>

                  <div className="step-dots">
                    <div className="step-dot-row">
                      {STEP_KEYS.map((key, idx) => {
                        const done = completedSteps.includes(key);
                        return (
                          <span
                            key={key}
                            className={`step-dot ${done ? 'done' : ''}`}
                            title={`${STEP_LABELS[idx]}${done ? '已完成' : '未完成'}`}
                          >
                            {STEP_LABELS[idx]}
                          </span>
                        );
                      })}
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        color: completedSteps.length === 5 ? 'var(--success-deep)' : 'var(--brand)',
                      }}
                    >
                      <BookOpenCheck size={15} />
                      {completedSteps.length}/5
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
