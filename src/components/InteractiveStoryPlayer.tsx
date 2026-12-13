import React, { useEffect, useState } from 'react';
import { ArrowLeft, Volume2, RotateCcw, Sparkles, Trophy, BookmarkPlus, Check } from 'lucide-react';
import type { ChildProfile, InteractiveStory, ParentSettings, StoryNode, WordEntry } from '../types';
import {
  cycleSpeedPreset,
  speakEnglish,
  SPEED_PRESETS,
  stopSpeaking,
  type SpeechSpeedPreset,
} from '../services/speech';
import { getPhonicsSyllables, lookupWordOffline } from '../data/wordDictionary';
import { renderLucyScene } from './LucyStoryScenes';
import { renderMichaelScene } from './MichaelStoryScenes';

interface InteractiveStoryPlayerProps {
  story: InteractiveStory;
  profile: ChildProfile;
  settings: ParentSettings;
  suggestedRate: number;
  savedWordSet: Set<string>;
  onBack: () => void;
  onSaveVocab: (entry: WordEntry) => void;
  onReachEnding: (endingId: string, endingTitleZh: string) => void;
}

const SCENE_THEME_MAP: Record<StoryNode['sceneTheme'], string> = {
  station: 'train-station',
  jet: 'plane-cockpit',
  tunnel: 'train-tracks',
  stadium: 'ball-home',
  mars: 'mars-crater',
  saturn: 'mars-orbit',
  observatory: 'bh-telescope',
  starship: 'bh-starship',
  blackhole: 'bh-disk',
  horizon: 'bh-horizon',
  jets: 'bh-jets',
  wormhole: 'bh-wormhole',
  sakura: 'picnic-flower',
  bakery: 'cake-berry',
  icecream: 'ice-shop',
  bowroom: 'bow-moon',
  teaparty: 'picnic-cat',
  candy: 'bow-candy',
};

export const InteractiveStoryPlayer: React.FC<InteractiveStoryPlayerProps> = ({
  story,
  profile,
  settings,
  suggestedRate,
  savedWordSet,
  onBack,
  onSaveVocab,
  onReachEnding,
}) => {
  const [currentNodeId, setCurrentNodeId] = useState(story.startNodeId);
  const [path, setPath] = useState<string[]>([story.startNodeId]);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [speedPreset, setSpeedPreset] = useState<SpeechSpeedPreset>(
    suggestedRate <= 0.82 ? 'slow' : 'normal'
  );
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [rewardedEndings, setRewardedEndings] = useState<Set<string>>(new Set());

  const node = story.nodes[currentNodeId] ?? story.nodes[story.startNodeId];
  const words = node.text.split(/\s+/).filter(Boolean);
  const currentSpeed = SPEED_PRESETS[speedPreset];
  const unlockedEndings = profile.completedStoryEndings ?? [];
  const totalEndings = Object.values(story.nodes).filter((n) => n.isEnding).length;
  const discoveredForStory = Object.values(story.nodes).filter(
    (n) => n.isEnding && unlockedEndings.includes(`${story.id}::${n.id}`)
  ).length;

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    setSelectedWord(null);
    setActiveWordIdx(-1);
    stopSpeaking();
    if (node.isEnding) {
      const key = `${story.id}::${node.id}`;
      if (!rewardedEndings.has(key)) {
        setRewardedEndings((prev) => new Set(prev).add(key));
        onReachEnding(key, node.endingTitleZh ?? '隐藏结局');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentNodeId]);

  const handleReadNode = (overrideRate?: number) => {
    setSelectedWord(null);
    speakEnglish(node.text, {
      rate: overrideRate ?? currentSpeed.rate,
      preferredVoiceName: settings.preferredVoiceName,
      onWordIndex: (idx) => setActiveWordIdx(idx),
      onEnd: () => setActiveWordIdx(-1),
    });
  };

  const handleCycleSpeed = () => {
    const next = cycleSpeedPreset(speedPreset);
    setSpeedPreset(next);
    handleReadNode(SPEED_PRESETS[next].rate);
  };

  const handleWordClick = (rawWord: string) => {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
    if (!clean) return;
    stopSpeaking();
    speakEnglish(clean, { rate: currentSpeed.rate, preferredVoiceName: settings.preferredVoiceName });
    const hit = lookupWordOffline(clean);
    setSelectedWord(
      hit
        ? { ...hit, syllables: getPhonicsSyllables(clean) }
        : {
            word: clean,
            phonetic: '',
            meaningZh: `句子参考：${node.translationZh}`,
            emoji: '📖',
            syllables: getPhonicsSyllables(clean),
          }
    );
  };

  const handleChoose = (nextId: string) => {
    stopSpeaking();
    setCurrentNodeId(nextId);
    setPath((prev) => [...prev, nextId]);
  };

  const handleRestart = () => {
    stopSpeaking();
    setCurrentNodeId(story.startNodeId);
    setPath([story.startNodeId]);
  };

  const mappedSceneKey = SCENE_THEME_MAP[node.sceneTheme];
  const illustration = renderLucyScene(mappedSceneKey) ?? renderMichaelScene(mappedSceneKey);
  const isSaved = selectedWord ? savedWordSet.has(selectedWord.word.toLowerCase()) : false;

  return (
    <div>
      {/* Header */}
      <div className="studio-topbar">
        <button className="btn btn-outline btn-sm" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>返回书架</span>
        </button>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <h1 style={{ fontSize: '1.28rem' }}>
            {story.coverEmoji} {story.title}{' '}
            <span className="level-badge" style={{ marginLeft: 6, verticalAlign: 'middle' }}>
              RAZ {story.level}
            </span>
          </h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            {story.titleZh} · 已探索结局 {discoveredForStory}/{totalEndings}
          </div>
        </div>
        <button className="btn btn-soft btn-sm" onClick={handleRestart}>
          <RotateCcw size={16} />
          <span>重选剧情</span>
        </button>
      </div>

      {/* Main Adventure Spread */}
      <div className="book-spread">
        <div className="illustration-stage">
          {illustration}
          <span
            style={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              background: 'rgba(255,255,255,0.92)',
              color: '#172B4D',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: '0.8rem',
              fontWeight: 800,
              boxShadow: '0 3px 8px rgba(0,0,0,0.1)',
            }}
          >
            {node.isEnding ? `🏆 ${node.endingTitleZh}` : `✨ 第 ${path.length} 幕 · 自选剧情`}
          </span>
        </div>

        <div className="reader-text-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="pill" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
              点任意单词看中文与拼读
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className={`btn btn-sm ${speedPreset === 'slow' ? 'btn-gold' : speedPreset === 'fast' ? 'btn-accent' : 'btn-soft'}`}
                onClick={handleCycleSpeed}
              >
                {currentSpeed.label}
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => handleReadNode()}>
                <Volume2 size={17} />
                <span>听这一幕</span>
              </button>
            </div>
          </div>

          <div className="sentence-box">
            <div className="clickable-sentence">
              {words.map((token, idx) => (
                <button
                  key={`${currentNodeId}-${idx}`}
                  type="button"
                  className={`word-token ${activeWordIdx === idx ? 'speaking' : ''}`}
                  onClick={() => handleWordClick(token)}
                >
                  {token}
                </button>
              ))}
            </div>
            <p className="translation-line">{node.translationZh}</p>
          </div>

          {selectedWord && (
            <div className="word-popup">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.7rem' }}>{selectedWord.emoji}</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.12rem' }}>
                    {selectedWord.word}{' '}
                    {selectedWord.syllables && selectedWord.syllables.includes('·') && (
                      <span style={{ fontSize: '0.84rem', color: 'var(--brand-deep)', marginLeft: 4 }}>
                        [{selectedWord.syllables}]
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
                    {selectedWord.phonetic} {selectedWord.meaningZh}
                  </div>
                </div>
              </div>
              <button
                className={`btn btn-sm ${isSaved ? 'btn-success' : 'btn-primary'}`}
                onClick={() => onSaveVocab(selectedWord)}
                disabled={isSaved}
              >
                {isSaved ? <Check size={15} /> : <BookmarkPlus size={15} />}
                <span>{isSaved ? '已收藏' : '生词本'}</span>
              </button>
            </div>
          )}

          {node.choices ? (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', marginBottom: 10, color: 'var(--brand-deep)' }}>
                🧭 接下来怎么发展？选一个英文选项：
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
                {node.choices.map((choice) => (
                  <button
                    key={choice.nextNodeId}
                    onClick={() => {
                      speakEnglish(choice.labelEn, {
                        rate: currentSpeed.rate,
                        preferredVoiceName: settings.preferredVoiceName,
                      });
                      window.setTimeout(() => handleChoose(choice.nextNodeId), 420);
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 4,
                      padding: '14px 16px',
                      borderRadius: 18,
                      border: '2px solid var(--brand)',
                      background: 'var(--bg-surface)',
                      boxShadow: '0 4px 0 var(--brand-soft)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: '1.8rem' }}>{choice.emoji}</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', color: 'var(--ink-primary)' }}>
                      {choice.labelEn}
                    </span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                      {choice.labelZh}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'var(--gold-soft)',
                border: '2px solid rgba(245, 176, 27, 0.45)',
                borderRadius: 18,
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '2.4rem' }}>{node.endingBadgeEmoji ?? '🏆'}</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.12rem', color: '#5B3700' }}>
                    🎉 解锁 {node.endingTitleZh}！
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#7A4F00', fontWeight: 700 }}>
                    共有 {totalEndings} 种不同结局，点按钮再玩一次探索其他路线吧！
                  </div>
                </div>
              </div>
              <button className="btn btn-gold" onClick={handleRestart}>
                <Sparkles size={18} />
                <span>再玩一次找新结局</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Discovered Endings Trophy Strip */}
      <div className="card" style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
          <Trophy size={20} color="#D97706" />
          <span>本故事结局收集进度（{discoveredForStory} / {totalEndings}）</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Object.values(story.nodes)
            .filter((n) => n.isEnding)
            .map((ending) => {
              const got = unlockedEndings.includes(`${story.id}::${ending.id}`);
              return (
                <span
                  key={ending.id}
                  className="pill"
                  style={{
                    background: got ? 'var(--success-soft)' : 'var(--bg-soft)',
                    color: got ? 'var(--success-deep)' : 'var(--ink-muted)',
                  }}
                >
                  {got ? `${ending.endingBadgeEmoji} ${ending.endingTitleZh}` : '❓ 未探索结局'}
                </span>
              );
            })}
        </div>
      </div>
    </div>
  );
};
