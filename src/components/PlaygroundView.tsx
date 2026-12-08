import React, { useMemo, useState } from 'react';
import { Volume2, Mic, MicOff, Sparkles, BookMarked, Trash2, Gamepad2 } from 'lucide-react';
import type { Book, ChildProfile, ParentSettings, SavedVocab, WordEntry } from '../types';
import { evaluateSpokenSentence, speakEnglish, startListeningOnce } from '../services/speech';

interface PlaygroundViewProps {
  profile: ChildProfile;
  books: Book[];
  savedVocab: SavedVocab[];
  settings: ParentSettings;
  onEarnStars: (amount: number, reason: string) => void;
  onRemoveVocab: (id: string) => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  profile,
  books,
  savedVocab,
  settings,
  onEarnStars,
  onRemoveVocab,
}) => {
  const [tab, setTab] = useState<'voice' | 'bubbles' | 'vocab'>('voice');

  // Pool of words from the child's saved vocab + level-appropriate books
  const wordPool = useMemo<WordEntry[]>(() => {
    const map = new Map<string, WordEntry>();
    for (const v of savedVocab) {
      map.set(v.word.toLowerCase(), {
        word: v.word,
        phonetic: v.phonetic,
        meaningZh: v.meaningZh,
        emoji: v.emoji,
      });
    }
    for (const b of books) {
      if (b.targetKid === profile.theme || b.level === profile.currentLevel) {
        for (const w of b.vocabulary) {
          if (!map.has(w.word.toLowerCase())) {
            map.set(w.word.toLowerCase(), w);
          }
        }
      }
    }
    return Array.from(map.values()).slice(0, 12);
  }, [books, profile.currentLevel, profile.theme, savedVocab]);

  // =========================================================================
  // Voice Power Challenge (Launch Rocket / Magic Bakery)
  // =========================================================================
  const [powerIdx, setPowerIdx] = useState(0);
  const [powerLevel, setPowerLevel] = useState(0); // 0 to 5
  const [listening, setListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const currentWord = wordPool[powerIdx % Math.max(1, wordPool.length)];

  const handleVoiceChallenge = () => {
    if (!currentWord) return;
    if (listening) return;
    setListening(true);
    setVoiceFeedback('正在听你大声说出来...');
    startListeningOnce({
      onFinal: (spoken) => {
        const res = evaluateSpokenSentence(currentWord.word, spoken);
        if (res.score >= 60) {
          const nextPower = powerLevel + 1;
          setPowerLevel(nextPower);
          setVoiceFeedback(`能量 +1！你读出了 “${spoken}”！🌟`);
          speakEnglish(`Awesome! ${currentWord.word}!`, {
            rate: 0.9,
            preferredVoiceName: settings.preferredVoiceName,
          });
          setPowerIdx((i) => i + 1);
          if (nextPower >= 5) {
            onEarnStars(3, profile.theme === 'michael' ? '火箭能量满格发射！+3 颗星 🚀' : '魔法蛋糕烘焙成功！+3 颗星 🍰');
            setPowerLevel(0);
          }
        } else {
          setVoiceFeedback(`听到 “${spoken}”，再听一遍示范大声读一次吧！`);
        }
      },
      onError: (msg) => setVoiceFeedback(msg),
      onEnd: () => setListening(false),
    });
  };

  // =========================================================================
  // Cross-book Bubble Blitz
  // =========================================================================
  const blitzSet = useMemo(() => wordPool.slice(0, 6), [wordPool]);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzFlash, setBlitzFlash] = useState<{ word: string; ok: boolean } | null>(null);
  const blitzTarget = blitzSet[blitzIdx % Math.max(1, blitzSet.length)];

  const handleBlitzPop = (w: string) => {
    if (!blitzTarget) return;
    if (w === blitzTarget.word) {
      const nextStreak = blitzStreak + 1;
      setBlitzStreak(nextStreak);
      setBlitzFlash({ word: w, ok: true });
      speakEnglish(w, { rate: 0.9, preferredVoiceName: settings.preferredVoiceName });
      if (nextStreak % 5 === 0) {
        onEarnStars(2, '泡泡大作战 5 连胜！+2 颗星 🫧');
      }
      window.setTimeout(() => {
        setBlitzFlash(null);
        const nextIdx = (blitzIdx + 1) % blitzSet.length;
        setBlitzIdx(nextIdx);
        speakEnglish(blitzSet[nextIdx].word, { rate: 0.84, preferredVoiceName: settings.preferredVoiceName });
      }, 650);
    } else {
      setBlitzStreak(0);
      setBlitzFlash({ word: w, ok: false });
      speakEnglish(blitzTarget.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName });
      window.setTimeout(() => setBlitzFlash(null), 450);
    }
  };

  return (
    <div>
      <div className="hero-banner" style={{ marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>
            {profile.theme === 'michael' ? '🎮 Michael 的太空能量游乐场' : '🎀 Lucy 的甜心英语游乐场'}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>
            在玩小游戏中复习生词、开口赢星星，解锁更多主题贴纸！
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${tab === 'voice' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('voice')}
          >
            <Mic size={16} />
            <span>{profile.theme === 'michael' ? '语音火箭充能' : '语音魔法蛋糕'}</span>
          </button>
          <button
            className={`btn btn-sm ${tab === 'bubbles' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('bubbles')}
          >
            <Gamepad2 size={16} />
            <span>闪电消泡泡</span>
          </button>
          <button
            className={`btn btn-sm ${tab === 'vocab' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('vocab')}
          >
            <BookMarked size={16} />
            <span>我的生词本 ({savedVocab.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: VOICE POWER CHALLENGE */}
      {tab === 'voice' && currentWord && (
        <div className="card" style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
          <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--brand)', marginBottom: 8 }}>
            {profile.theme === 'michael'
              ? `🚀 火箭充能进度：${powerLevel} / 5（读对 5 个词发射火箭赢 3 颗星！）`
              : `🍰 草莓蛋糕层数：${powerLevel} / 5（读对 5 个词做出大蛋糕赢 3 颗星！）`}
          </div>

          {/* Energy Progress Bar */}
          <div
            style={{
              height: 16,
              background: 'var(--bg-soft)',
              borderRadius: 999,
              overflow: 'hidden',
              marginBottom: 22,
            }}
          >
            <div
              style={{
                width: `${(powerLevel / 5) * 100}%`,
                height: '100%',
                background: 'var(--gold)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ fontSize: '4rem', marginBottom: 4 }}>{currentWord.emoji}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 700 }}>
            {currentWord.word}
          </div>
          <div style={{ color: 'var(--ink-secondary)', fontWeight: 700, marginBottom: 18 }}>
            {currentWord.phonetic} · {currentWord.meaningZh}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              className="btn btn-soft"
              onClick={() =>
                speakEnglish(currentWord.word, { rate: 0.8, preferredVoiceName: settings.preferredVoiceName })
              }
            >
              <Volume2 size={20} />
              <span>听示范</span>
            </button>
            <button
              className={`btn ${listening ? 'btn-accent' : 'btn-primary'}`}
              onClick={handleVoiceChallenge}
            >
              {listening ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{listening ? '正在听...' : '大声读出来充能！'}</span>
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                setPowerIdx((i) => i + 1);
                setVoiceFeedback('');
              }}
            >
              换一个词
            </button>
          </div>

          {voiceFeedback && (
            <p style={{ marginTop: 14, fontWeight: 800, color: 'var(--success-deep)' }}>{voiceFeedback}</p>
          )}
        </div>
      )}

      {/* TAB 2: BUBBLE BLITZ */}
      {tab === 'bubbles' && blitzTarget && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <span className="pill" style={{ background: 'var(--gold-soft)', color: '#7A4F00' }}>
              🔥 当前连胜：{blitzStreak}（每 5 连胜奖 2 颗星！）
            </span>
          </div>
          <button
            className="btn btn-accent"
            onClick={() =>
              speakEnglish(blitzTarget.word, { rate: 0.82, preferredVoiceName: settings.preferredVoiceName })
            }
          >
            <Volume2 size={20} />
            <span>听发音找泡泡：“{blitzTarget.word}”</span>
          </button>

          <div className="bubble-arena">
            {blitzSet.map((item) => {
              const cls =
                blitzFlash?.word === item.word ? (blitzFlash.ok ? 'correct' : 'wrong') : '';
              return (
                <button
                  key={item.word}
                  className={`bubble-btn ${cls}`}
                  onClick={() => handleBlitzPop(item.word)}
                >
                  <span style={{ fontSize: '2.5rem' }}>{item.emoji}</span>
                  <span style={{ fontWeight: 800 }}>{item.meaningZh}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MY WORD BANK */}
      {tab === 'vocab' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.2rem' }}>📖 {profile.name} 的生词宝库</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
              阅读绘本时点任意单词即可收藏到这里
            </span>
          </div>

          {savedVocab.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--ink-muted)' }}>
              <Sparkles size={32} style={{ marginBottom: 8 }} />
              <p>生词本还是空的！去绘本里点击不认识的单词收藏吧～</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 12 }}>
              {savedVocab.map((v) => (
                <div
                  key={v.id}
                  style={{
                    background: 'var(--bg-soft)',
                    borderRadius: 16,
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                    onClick={() =>
                      speakEnglish(v.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName })
                    }
                  >
                    <span style={{ fontSize: '1.8rem' }}>{v.emoji}</span>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem' }}>
                        {v.word}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                        {v.meaningZh}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() =>
                        speakEnglish(v.word, { rate: 0.78, preferredVoiceName: settings.preferredVoiceName })
                      }
                      aria-label="听发音"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() => onRemoveVocab(v.id)}
                      aria-label="移除生词"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
