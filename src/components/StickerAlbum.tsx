import React from 'react';
import { Lock, Star, Volume2 } from 'lucide-react';
import type { ChildProfile, ParentSettings, StickerItem } from '../types';
import { STICKER_CATALOG } from '../data/defaultProfiles';
import { speakEnglish } from '../services/speech';

interface StickerAlbumProps {
  profile: ChildProfile;
  settings: ParentSettings;
  onUnlockSticker: (sticker: StickerItem) => void;
}

export const StickerAlbum: React.FC<StickerAlbumProps> = ({
  profile,
  settings,
  onUnlockSticker,
}) => {
  const kidStickers = STICKER_CATALOG.filter((s) => s.theme === profile.theme);
  const unlockedSet = new Set(profile.unlockedStickerIds);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>
            {profile.theme === 'michael' ? '🚀 ' : '🎀 '}
            {profile.galleryName}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>
            {profile.gallerySubtitle} · 已收集 {unlockedSet.size} / {kidStickers.length} 枚专属贴纸！点已解锁的贴纸能听英语小百科哦～
          </p>
        </div>
        <div className="star-pill" style={{ fontSize: '1.1rem', padding: '8px 18px' }}>
          <Star size={20} fill="#F5B01B" color="#D97706" />
          <span>当前可用：{profile.stars} 颗星</span>
        </div>
      </section>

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
                  speakEnglish(`${sticker.nameEn}! ${sticker.funFactEn}`, {
                    rate: 0.88,
                    preferredVoiceName: settings.preferredVoiceName,
                  });
                }
              }}
              style={{ cursor: unlocked ? 'pointer' : 'default' }}
            >
              <div
                className="sticker-emoji"
                style={{
                  background: unlocked ? sticker.bgColor : '#E5E7EB',
                  filter: unlocked ? 'none' : 'grayscale(1) opacity(0.5)',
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

              {unlocked ? (
                <>
                  <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
                    {sticker.funFactZh}
                  </p>
                  <span
                    className="pill"
                    style={{ background: 'var(--success-soft)', color: 'var(--success-deep)', marginTop: 4 }}
                  >
                    <Volume2 size={13} /> 点我听英语百科
                  </span>
                </>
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
