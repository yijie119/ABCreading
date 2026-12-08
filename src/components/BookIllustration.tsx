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

  // 3. Fallback storybook card for dynamically generated AI books without images
  const accentEmoji = page?.sceneAccent || (book.targetKid === 'lucy' ? '🎀' : '🚀');
  const pageNum = page?.pageNumber ?? 1;
  const bg =
    book.targetKid === 'lucy'
      ? 'linear-gradient(180deg, #FFF1F6 0%, #FFE4EE 68%, #FBCFE8 68%, #FBCFE8 100%)'
      : 'linear-gradient(180deg, #DBEAFE 0%, #EFF6FF 68%, #93C5FD 68%, #93C5FD 100%)';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <div
        style={{
          width: 118,
          height: 118,
          borderRadius: 32,
          background: '#FFFFFF',
          boxShadow: '0 12px 26px rgba(0,0,0,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '4rem',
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
                background: 'rgba(255,255,255,0.94)',
                color: '#172B4D',
                padding: '3px 11px',
                borderRadius: 999,
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.84rem',
              }}
            >
              {word}
            </span>
          ))}
        </div>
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
          }}
        >
          Page {pageNum} / {book.pages.length}
        </span>
      )}
    </div>
  );
};
