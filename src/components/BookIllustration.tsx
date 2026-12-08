import React from 'react';
import type { Book, BookPage } from '../types';
import { renderLucyScene } from './LucyStoryScenes';
import { renderMichaelScene } from './MichaelStoryScenes';

interface BookIllustrationProps {
  book: Book;
  page?: BookPage;
  isCover?: boolean;
}

export const BookIllustration: React.FC<BookIllustrationProps> = ({ book, page, isCover }) => {
  // 1. Real watercolor artwork, AI image, or imported RAZ PDF page image
  const directImage = isCover ? book.coverUrl : page?.imageUrl;
  if (directImage) {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <img
          src={directImage}
          alt={isCover ? book.title : `${book.title} page ${page?.pageNumber ?? 1}`}
          className="book-cover-img"
        />
        {!isCover && page && (
          <span
            style={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              background: 'rgba(255,255,255,0.92)',
              color: '#172B4D',
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: '0.78rem',
              fontWeight: 800,
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            Page {page.pageNumber} / {book.pages.length}
          </span>
        )}
      </div>
    );
  }

  // 2. Story-exact bespoke illustrated SVG scenes for every interior page
  const sceneKey = page?.sceneKey ?? '';
  const customScene = renderLucyScene(sceneKey) ?? renderMichaelScene(sceneKey);
  if (customScene) {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
        {customScene}
        {!isCover && page && (
          <span
            style={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              background: 'rgba(255,255,255,0.92)',
              color: '#172B4D',
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: '0.78rem',
              fontWeight: 800,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            Page {page.pageNumber} / {book.pages.length}
          </span>
        )}
      </div>
    );
  }

  // 3. Rich layered storybook illustration for AI-generated books without raster images
  const accentEmoji = page?.sceneAccent || (book.targetKid === 'lucy' ? '🎀' : '🚀');
  const pageNum = page?.pageNumber ?? 1;
  const isLucy = book.targetKid === 'lucy';

  const lucyPalettes = [
    ['#FFF1F6', '#FFD6E7', '#FBCFE8', '#F472B6'],
    ['#FDF2F8', '#E9D5FF', '#DDD6FE', '#A855F7'],
    ['#FFFBEB', '#FDE68A', '#FBCFE8', '#EC4899'],
    ['#ECFDF5', '#D1FAE5', '#FBCFE8', '#FB7185'],
    ['#FFF7ED', '#FED7AA', '#FDE68A', '#F43F5E'],
    ['#F5F3FF', '#E9D5FF', '#FBCFE8', '#DB2777'],
  ];
  const michaelPalettes = [
    ['#DBEAFE', '#BFDBFE', '#93C5FD', '#2563EB'],
    ['#E0F2FE', '#BAE6FD', '#7DD3FC', '#0284C7'],
    ['#EEF2FF', '#C7D2FE', '#A5B4FC', '#4F46E5'],
    ['#ECFDF5', '#A7F3D0', '#6EE7B7', '#059669'],
    ['#FEF3C7', '#FDE68A', '#93C5FD', '#D97706'],
    ['#E0E7FF', '#C7D2FE', '#818CF8', '#1D4ED8'],
  ];
  const [skyTop, skyBot, hillColor, accentColor] = (isLucy ? lucyPalettes : michaelPalettes)[
    (pageNum - 1) % 6
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ai-sky-${book.id}-${pageNum}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#ai-sky-${book.id}-${pageNum})`} />

        {/* Soft Sun / Moon & Fluffy Clouds */}
        <circle cx="332" cy="58" r="28" fill="#FEF08A" opacity="0.92" />
        <g fill="#FFFFFF" opacity="0.88">
          <ellipse cx="86" cy="64" rx="34" ry="16" />
          <ellipse cx="108" cy="58" rx="24" ry="14" />
          <ellipse cx="246" cy="84" rx="28" ry="13" />
        </g>

        {/* Decorative Sparkles */}
        <g fill={accentColor} opacity="0.38">
          <circle cx="52" cy="118" r="4" />
          <circle cx="348" cy="126" r="5" />
          <circle cx="156" cy="44" r="3.5" />
          <circle cx="290" cy="44" r="3" />
        </g>

        {/* Rolling Hills Foreground */}
        <path
          d="M0 218 Q105 178 215 212 T400 202 L400 300 L0 300 Z"
          fill={hillColor}
          opacity="0.82"
        />
        <path
          d="M0 245 Q130 215 260 242 T400 234 L400 300 L0 300 Z"
          fill={accentColor}
          opacity="0.22"
        />

        {/* Theme Flourish: Railway track hint for Michael, flower dots for Lucy */}
        {isLucy ? (
          <g opacity="0.8">
            <circle cx="72" cy="252" r="5" fill="#FFFFFF" />
            <circle cx="72" cy="252" r="2.2" fill="#F59E0B" />
            <circle cx="328" cy="258" r="5" fill="#FFFFFF" />
            <circle cx="328" cy="258" r="2.2" fill="#EC4899" />
            <circle cx="144" cy="270" r="4" fill="#FFFFFF" />
          </g>
        ) : (
          <g stroke="#FFFFFF" strokeWidth="2.5" opacity="0.65" strokeDasharray="10 8">
            <path d="M18 260 Q180 236 385 266" fill="none" />
          </g>
        )}
      </svg>

      {/* Center Story Medallion + Highlight Vocabulary Pills */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: 16,
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 32,
            background: 'rgba(255,255,255,0.94)',
            border: `3px solid ${accentColor}33`,
            boxShadow: '0 14px 28px rgba(0,0,0,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3.8rem',
          }}
        >
          {accentEmoji}
        </div>
        {isCover ? (
          <div
            style={{
              background: 'rgba(255,255,255,0.92)',
              color: '#172B4D',
              padding: '5px 14px',
              borderRadius: 999,
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '0.88rem',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              maxWidth: '90%',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            ✨ AI 专属绘本 · RAZ {book.level}
          </div>
        ) : (
          page?.highlightWords &&
          page.highlightWords.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {page.highlightWords.slice(0, 3).map((word) => (
                <span
                  key={word}
                  style={{
                    background: 'rgba(255,255,255,0.94)',
                    color: '#172B4D',
                    padding: '3px 12px',
                    borderRadius: 999,
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  }}
                >
                  {word}
                </span>
              ))}
            </div>
          )
        )}
      </div>

      {!isCover && (
        <span
          style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            background: 'rgba(255,255,255,0.92)',
            color: '#172B4D',
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: '0.78rem',
            fontWeight: 800,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          Page {pageNum} / {book.pages.length}
        </span>
      )}
    </div>
  );
};
