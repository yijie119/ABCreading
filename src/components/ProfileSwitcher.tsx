import React from 'react';
import { BookOpen, Settings, Star } from 'lucide-react';
import type { ChildProfile } from '../types';
import { APP_VERSION } from '../data/appVersion';

interface ProfileSwitcherProps {
  profiles: ChildProfile[];
  activeProfile: ChildProfile;
  onSelectProfile: (profileId: string) => void;
  onOpenParentCenter: () => void;
  onGoHome: () => void;
}

export const ProfileSwitcher: React.FC<ProfileSwitcherProps> = ({
  profiles,
  activeProfile,
  onSelectProfile,
  onOpenParentCenter,
  onGoHome,
}) => {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div
          className="brand-mark"
          onClick={onGoHome}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onGoHome()}
          aria-label="回到书架首页"
        >
          <div className="brand-badge">
            <BookOpen size={21} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-title">
              ABCreading{' '}
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  background: 'var(--brand-soft)',
                  color: 'var(--brand-deep)',
                  padding: '2px 7px',
                  borderRadius: 999,
                  verticalAlign: 'middle',
                }}
              >
                {APP_VERSION}
              </span>
            </div>
            <div className="brand-sub">RAZ 分级绘本 · 玩中学英语</div>
          </div>
        </div>

        <div className="kid-switcher" role="tablist" aria-label="切换孩子档案">
          {profiles.map((kid) => {
            const isActive = kid.id === activeProfile.id;
            return (
              <button
                key={kid.id}
                id={`switch-kid-${kid.id}`}
                role="tab"
                aria-selected={isActive}
                className={`kid-pill ${isActive ? 'active' : ''}`}
                onClick={() => onSelectProfile(kid.id)}
              >
                <img src={kid.avatarUrl} alt={kid.name} className="kid-avatar-sm" />
                <span>
                  {kid.name} · {kid.currentLevel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="header-right">
          <div className="star-pill" title="已赚取的星星">
            <Star size={17} fill="#F5B01B" color="#D97706" />
            <span>{activeProfile.stars}</span>
          </div>
          <button
            id="open-parent-center-btn"
            className="icon-btn"
            onClick={onOpenParentCenter}
            title="家长中心与设置"
            aria-label="家长中心"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};
