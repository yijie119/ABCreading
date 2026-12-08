import React, { useRef, useState } from 'react';
import { Lock, Star, Volume2, PlusCircle, Trash2, ZoomIn, Sparkles } from 'lucide-react';
import type { ChildProfile, ParentSettings, PlacedSticker, StickerItem } from '../types';
import { STICKER_CATALOG } from '../data/defaultProfiles';
import { speakEnglish } from '../services/speech';

interface StickerAlbumProps {
  profile: ChildProfile;
  settings: ParentSettings;
  onUnlockSticker: (sticker: StickerItem) => void;
  onUpdatePlacedStickers: (placed: PlacedSticker[]) => void;
}

export const StickerAlbum: React.FC<StickerAlbumProps> = ({
  profile,
  settings,
  onUnlockSticker,
  onUpdatePlacedStickers,
}) => {
  const kidStickers = STICKER_CATALOG.filter((s) => s.theme === profile.theme);
  const stickerMap = new Map(kidStickers.map((s) => [s.id, s]));
  const unlockedSet = new Set(profile.unlockedStickerIds);

  // Default starter placements neatly positioned on open lawn/sky
  const placedStickers: PlacedSticker[] =
    profile.placedStickers && profile.placedStickers.length > 0
      ? profile.placedStickers
      : profile.theme === 'michael'
        ? [
            { uid: 'init-m-1', stickerId: 'm-bullet-train', x: 26, y: 66, scale: 1.1 },
            { uid: 'init-m-2', stickerId: 'm-rocket', x: 76, y: 34, scale: 1.1 },
          ]
        : [
            { uid: 'init-l-1', stickerId: 'l-fluffy-bunny', x: 20, y: 76, scale: 1.1 },
            { uid: 'init-l-2', stickerId: 'l-strawberry-cake', x: 80, y: 76, scale: 1.05 },
          ];

  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [activeFact, setActiveFact] = useState<StickerItem | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const handleAddStickerToScene = (sticker: StickerItem) => {
    const newItem: PlacedSticker = {
      uid: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stickerId: sticker.id,
      x: 18 + Math.round(Math.random() * 64),
      y: 66 + Math.round(Math.random() * 18),
      scale: 1.05,
    };
    onUpdatePlacedStickers([...placedStickers, newItem]);
    setSelectedUid(newItem.uid);
    setActiveFact(sticker);
    speakEnglish(`${sticker.nameEn}! ${sticker.funFactEn}`, {
      rate: 0.9,
      preferredVoiceName: settings.preferredVoiceName,
    });
  };

  const updateDragPosition = (clientX: number, clientY: number, uid: string) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((clientY - rect.top) / rect.height) * 100));
    onUpdatePlacedStickers(
      placedStickers.map((item) => (item.uid === uid ? { ...item, x: Math.round(x), y: Math.round(y) } : item))
    );
  };

  const handleCycleScale = (uid: string) => {
    onUpdatePlacedStickers(
      placedStickers.map((item) =>
        item.uid === uid
          ? { ...item, scale: item.scale >= 1.45 ? 0.85 : Number((item.scale + 0.25).toFixed(2)) }
          : item
      )
    );
  };

  const handleRemovePlaced = (uid: string) => {
    onUpdatePlacedStickers(placedStickers.filter((item) => item.uid !== uid));
    if (selectedUid === uid) setSelectedUid(null);
  };

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1 style={{ fontSize: '1.52rem' }}>
            {profile.theme === 'michael' ? '🚀 ' : '🎀 '}
            {profile.galleryName}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>
            {profile.gallerySubtitle} · 解锁贴纸后可以<strong>用手指自由拖拽装扮</strong>专属场景，点击贴纸还能听英语百科！
          </p>
        </div>
        <div className="star-pill" style={{ fontSize: '1.08rem', padding: '8px 18px' }}>
          <Star size={20} fill="#F5B01B" color="#D97706" />
          <span>当前可用：{profile.stars} 颗星</span>
        </div>
      </section>

      {/* Interactive Star-Zone Play Scene */}
      <section className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.12rem' }}>
            {profile.theme === 'michael'
              ? '🛸 装扮你的太空列车探险基地（按住贴纸随便拖！）'
              : '🏡 装扮你的萌萌甜品小动物屋（按住贴纸随便拖！）'}
          </div>
          {selectedUid && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-soft btn-sm" onClick={() => handleCycleScale(selectedUid)}>
                <ZoomIn size={15} />
                <span>变大/变小</span>
              </button>
              <button
                className="btn btn-outline btn-sm"
                style={{ color: 'var(--danger)' }}
                onClick={() => handleRemovePlaced(selectedUid)}
              >
                <Trash2 size={15} />
                <span>收起贴纸</span>
              </button>
            </div>
          )}
        </div>

        {/* Draggable Interactive Scene Backdrop */}
        <div
          ref={stageRef}
          onPointerMove={(e) => {
            if (draggingUid) {
              updateDragPosition(e.clientX, e.clientY, draggingUid);
            }
          }}
          onPointerUp={() => setDraggingUid(null)}
          onPointerCancel={() => setDraggingUid(null)}
          style={{
            position: 'relative',
            width: '100%',
            height: 290,
            borderRadius: 22,
            overflow: 'hidden',
            touchAction: 'none',
            userSelect: 'none',
            border: '3px solid var(--brand-soft)',
            background:
              profile.theme === 'michael'
                ? 'linear-gradient(180deg, #0F172A 0%, #1E3A8A 56%, #C2410C 56%, #EA580C 100%)'
                : 'linear-gradient(180deg, #FCE7F3 0%, #FFF7ED 62%, #BBF7D0 62%, #86EFAC 100%)',
          }}
        >
          {/* Decorative Scene SVG Backdrop (meet ensures roof peak never clips in landscape!) */}
          <svg
            viewBox="0 0 800 300"
            preserveAspectRatio="xMidYMax meet"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            {profile.theme === 'michael' ? (
              <>
                {[60, 140, 230, 390, 520, 640, 730].map((sx, i) => (
                  <circle key={sx} cx={sx} cy={34 + (i % 3) * 32} r={i % 2 === 0 ? 3 : 2} fill="#FEF08A" />
                ))}
                <circle cx="150" cy="86" r="34" fill="#38BDF8" opacity="0.85" />
                <path d="M134 80 Q150 66 164 82 Q150 96 134 80 Z" fill="#22C55E" />
                <rect x="0" y="196" width="800" height="14" fill="#CBD5E1" />
                <rect x="80" y="210" width="20" height="90" fill="#94A3B8" />
                <rect x="300" y="210" width="20" height="90" fill="#94A3B8" />
                <rect x="520" y="210" width="20" height="90" fill="#94A3B8" />
                <rect x="700" y="210" width="20" height="90" fill="#94A3B8" />
              </>
            ) : (
              <>
                <circle cx="704" cy="58" r="28" fill="#FDE047" opacity="0.92" />
                {/* Cozy Pastel Bakery Cottage with safe top headroom */}
                <rect x="274" y="114" width="252" height="106" rx="16" fill="#FFFDF9" stroke="#F472B6" strokeWidth="4.5" />
                <polygon points="256,120 400,52 544,120" fill="#F9A8D4" stroke="#DB2777" strokeWidth="4.5" strokeLinejoin="round" />
                <rect x="370" y="156" width="60" height="64" rx="30" fill="#FDE2EE" stroke="#DB2777" strokeWidth="3.5" />
                <circle cx="322" cy="154" r="20" fill="#E0F2FE" stroke="#F472B6" strokeWidth="3.5" />
                <circle cx="478" cy="154" r="20" fill="#E0F2FE" stroke="#F472B6" strokeWidth="3.5" />
                {/* Sakura Trees */}
                <circle cx="96" cy="140" r="42" fill="#FBCFE8" />
                <rect x="88" y="170" width="16" height="52" rx="6" fill="#9A6340" />
                <circle cx="704" cy="144" r="40" fill="#FBCFE8" />
                <rect x="696" y="174" width="16" height="48" rx="6" fill="#9A6340" />
              </>
            )}
          </svg>

          {/* Draggable Placed Stickers */}
          {placedStickers.map((item) => {
            const sticker = stickerMap.get(item.stickerId);
            if (!sticker) return null;
            const isSelected = selectedUid === item.uid;
            return (
              <div
                key={item.uid}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setSelectedUid(item.uid);
                  setDraggingUid(item.uid);
                  setActiveFact(sticker);
                  speakEnglish(`${sticker.nameEn}! ${sticker.funFactEn}`, {
                    rate: 0.9,
                    preferredVoiceName: settings.preferredVoiceName,
                  });
                }}
                style={{
                  position: 'absolute',
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) scale(${item.scale})`,
                  fontSize: '3.1rem',
                  cursor: draggingUid === item.uid ? 'grabbing' : 'grab',
                  filter: isSelected
                    ? 'drop-shadow(0 0 12px rgba(250, 204, 21, 0.95))'
                    : 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.22))',
                  zIndex: isSelected ? 20 : 10,
                  padding: 4,
                  borderRadius: 16,
                  border: isSelected ? '2px dashed #FDE047' : '2px solid transparent',
                }}
                title={`拖动 ${sticker.name}`}
              >
                {sticker.emoji}
              </div>
            );
          })}
        </div>

        {activeFact && (
          <div
            style={{
              marginTop: 12,
              background: 'var(--gold-soft)',
              color: '#5B3700',
              padding: '10px 14px',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              fontWeight: 700,
              fontSize: '0.88rem',
            }}
          >
            <span>
              <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              <strong>{activeFact.nameEn}</strong>: {activeFact.funFactEn}（{activeFact.funFactZh}）
            </span>
            <button
              className="btn btn-gold btn-sm"
              onClick={() =>
                speakEnglish(`${activeFact.nameEn}! ${activeFact.funFactEn}`, {
                  rate: 0.9,
                  preferredVoiceName: settings.preferredVoiceName,
                })
              }
            >
              <Volume2 size={15} />
              <span>再听百科</span>
            </button>
          </div>
        )}
      </section>

      <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>
        ✨ 贴纸商店与图鉴（已收集 {unlockedSet.size} / {kidStickers.length}）
      </h2>

      <div className="sticker-grid">
        {kidStickers.map((sticker) => {
          const unlocked = unlockedSet.has(sticker.id);
          const canAfford = profile.stars >= sticker.costStars;

          return (
            <div
              key={sticker.id}
              className={`sticker-card ${unlocked ? 'unlocked' : 'locked'}`}
              onClick={() => {
                if (unlocked) {
                  setActiveFact(sticker);
                  speakEnglish(`${sticker.nameEn}! ${sticker.funFactEn}`, {
                    rate: 0.9,
                    preferredVoiceName: settings.preferredVoiceName,
                  });
                }
              }}
              style={{ cursor: unlocked ? 'pointer' : 'default' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div
                  className="sticker-emoji"
                  style={{
                    background: unlocked ? sticker.bgColor : '#E2E8F0',
                    filter: unlocked ? 'none' : 'grayscale(0.65) opacity(0.75)',
                  }}
                >
                  {sticker.emoji}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem' }}>
                  {sticker.name}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--brand)', fontWeight: 800 }}>
                  {sticker.nameEn}
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.4, minHeight: 34 }}>
                  {unlocked ? sticker.funFactZh : '攒够星星即可解锁，放到场景里装扮！'}
                </p>
              </div>

              {unlocked ? (
                <button
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 6, width: '100%' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddStickerToScene(sticker);
                  }}
                >
                  <PlusCircle size={15} />
                  <span>放到场景里</span>
                </button>
              ) : (
                <button
                  className={`btn btn-sm ${canAfford ? 'btn-gold' : 'btn-outline'}`}
                  style={{ marginTop: 6, width: '100%' }}
                  disabled={!canAfford}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnlockSticker(sticker);
                  }}
                >
                  {canAfford ? <Star size={15} fill="#5B3700" /> : <Lock size={15} />}
                  <span>
                    {canAfford ? `用 ${sticker.costStars} 星解锁` : `需 ${sticker.costStars} 颗星`}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
