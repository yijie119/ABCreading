import React from 'react';
import type { Book, BookPage } from '../types';

interface BookIllustrationProps {
  book: Book;
  page?: BookPage;
  isCover?: boolean;
}

const SCENE_PALETTES: Record<
  string,
  { skyTop: string; skyBottom: string; ground: string; badgeBg: string; motif: 'space' | 'sky' | 'kitchen' | 'park' | 'night' | 'field' }
> = {
  cake: { skyTop: '#FFF3E8', skyBottom: '#FFE4EE', ground: '#F5D0A9', badgeBg: '#FFFFFF', motif: 'kitchen' },
  picnic: { skyTop: '#E4F5FF', skyBottom: '#FFEFF5', ground: '#B9E6A4', badgeBg: '#FFFFFF', motif: 'park' },
  bow: { skyTop: '#EDE4FF', skyBottom: '#FCE7F6', ground: '#D8C7F7', badgeBg: '#FFFFFF', motif: 'night' },
  ice: { skyTop: '#E5FAFF', skyBottom: '#FFF5E1', ground: '#C8F0D2', badgeBg: '#FFFFFF', motif: 'park' },
  train: { skyTop: '#D4ECFF', skyBottom: '#EFF8FF', ground: '#9DD8A1', badgeBg: '#FFFFFF', motif: 'sky' },
  plane: { skyTop: '#BAE6FD', skyBottom: '#FEF3C7', ground: '#60A5FA', badgeBg: '#FFFFFF', motif: 'sky' },
  ball: { skyTop: '#CBEBFF', skyBottom: '#EBF8FF', ground: '#7FD17A', badgeBg: '#FFFFFF', motif: 'field' },
  mars: { skyTop: '#1E294B', skyBottom: '#5B396B', ground: '#D97543', badgeBg: '#FFF7ED', motif: 'space' },
};

function pickPalette(book: Book, page?: BookPage) {
  const key = page?.sceneKey?.split('-')[0] ?? '';
  if (SCENE_PALETTES[key]) return SCENE_PALETTES[key];
  if (book.targetKid === 'lucy') return SCENE_PALETTES.picnic;
  return SCENE_PALETTES.train;
}

export const BookIllustration: React.FC<BookIllustrationProps> = ({ book, page, isCover }) => {
  // Show real cover artwork or PDF/AI page image when present
  const directImage = isCover ? book.coverUrl : page?.imageUrl;
  if (directImage) {
    return (
      <img
        src={directImage}
        alt={isCover ? book.title : `${book.title} page ${page?.pageNumber ?? 1}`}
        className="book-cover-img"
      />
    );
  }

  const palette = pickPalette(book, page);
  const accentEmoji = page?.sceneAccent || (book.targetKid === 'lucy' ? '🎀' : '🚀');
  const pageNum = page?.pageNumber ?? 1;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${palette.skyTop} 0%, ${palette.skyBottom} 68%, ${palette.ground} 68%, ${palette.ground} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Decorative Storybook SVG Background */}
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        {palette.motif === 'space' ? (
          <>
            <circle cx="62" cy="48" r="3" fill="#FEF08A" opacity="0.9" />
            <circle cx="135" cy="30" r="2.2" fill="#FFFFFF" opacity="0.85" />
            <circle cx="320" cy="42" r="3.5" fill="#FDE68A" opacity="0.9" />
            <circle cx="275" cy="74" r="2" fill="#FFFFFF" opacity="0.8" />
            <circle cx="345" cy="96" r="2.5" fill="#BAE6FD" opacity="0.85" />
            <circle cx="88" cy="95" r="24" fill="#60A5FA" opacity="0.85" />
            <path d="M72 95 Q88 80 104 92 Q90 108 72 95Z" fill="#4ADE80" opacity="0.85" />
            <path d="M0 218 Q100 185 210 212 T400 202 L400 300 L0 300 Z" fill="#C45D2E" />
            <ellipse cx="110" cy="252" rx="34" ry="11" fill="#A94A20" opacity="0.55" />
            <ellipse cx="305" cy="264" rx="42" ry="12" fill="#A94A20" opacity="0.55" />
          </>
        ) : palette.motif === 'night' ? (
          <>
            <circle cx="65" cy="54" r="24" fill="#FEF08A" />
            <circle cx="76" cy="48" r="22" fill={palette.skyTop} />
            <circle cx="320" cy="48" r="4" fill="#FDE047" />
            <circle cx="280" cy="80" r="3" fill="#F9A8D4" />
            <circle cx="148" cy="42" r="3.5" fill="#FDE047" />
            <path d="M0 215 Q120 195 220 214 T400 206 L400 300 L0 300 Z" fill="#C4B5FD" opacity="0.55" />
          </>
        ) : palette.motif === 'kitchen' ? (
          <>
            <rect x="270" y="28" width="90" height="84" rx="10" fill="#E0F2FE" stroke="#F5B789" strokeWidth="6" />
            <line x1="315" y1="28" x2="315" y2="112" stroke="#F5B789" strokeWidth="4" />
            <line x1="270" y1="70" x2="360" y2="70" stroke="#F5B789" strokeWidth="4" />
            <rect x="0" y="204" width="400" height="14" fill="#E8B88A" />
          </>
        ) : (
          <>
            <circle cx="332" cy="52" r="28" fill="#FDE047" opacity="0.88" />
            <g fill="#FFFFFF" opacity="0.88">
              <ellipse cx="82" cy="58" rx="32" ry="16" />
              <ellipse cx="104" cy="52" rx="22" ry="15" />
              <ellipse cx="235" cy="76" rx="28" ry="13" />
              <ellipse cx="255" cy="70" rx="20" ry="13" />
            </g>
            <path d="M0 218 Q110 182 220 210 T400 196 L400 300 L0 300 Z" fill={palette.ground} />
          </>
        )}
      </svg>

      {/* Center Storybook Medallion + Thumbnail Peek */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 122,
            height: 122,
            borderRadius: 34,
            background: palette.badgeBg,
            boxShadow: '0 14px 30px rgba(0, 0, 0, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '4.1rem',
            border: '4px solid rgba(255,255,255,0.9)',
            animation: 'floatGentle 3.2s ease-in-out infinite',
          }}
        >
          {accentEmoji}
        </div>
        {page?.highlightWords && page.highlightWords.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {page.highlightWords.slice(0, 3).map((word) => (
              <span
                key={word}
                style={{
                  background: 'rgba(255,255,255,0.92)',
                  color: '#172B4D',
                  padding: '3px 11px',
                  borderRadius: 999,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  boxShadow: '0 3px 8px rgba(0,0,0,0.08)',
                }}
              >
                {word}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Subtle mini cover stamp in corner so page ties visually to cover */}
      {book.coverUrl && !isCover && (
        <img
          src={book.coverUrl}
          alt=""
          style={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            width: 56,
            height: 42,
            objectFit: 'cover',
            borderRadius: 10,
            border: '2px solid #fff',
            boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
            zIndex: 3,
          }}
        />
      )}

      {!isCover && (
        <span
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: 'rgba(255,255,255,0.9)',
            color: '#172B4D',
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: '0.78rem',
            fontWeight: 800,
            zIndex: 3,
          }}
        >
          Page {pageNum} / {book.pages.length}
        </span>
      )}
    </div>
  );
};
