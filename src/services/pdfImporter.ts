import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Book, BookPage, RazLevel } from '../types';
import { ocrBookPageWithGemini } from './gemini';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfImportOptions {
  file: File;
  title: string;
  level: RazLevel;
  interests: string[];
  targetKid: 'michael' | 'lucy' | 'both';
  geminiApiKey?: string;
  geminiModel?: string;
  onProgress?: (current: number, total: number, status: string) => void;
}

export async function importRazPdfToBook(options: PdfImportOptions): Promise<Book> {
  const { file, title, level, interests, targetKid, geminiApiKey, geminiModel, onProgress } = options;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const totalPages = Math.min(pdf.numPages, 20); // Cap at 20 pages to keep IndexedDB nimble on iPad/iPhone

  const pages: BookPage[] = [];
  let coverUrl: string | undefined;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    onProgress?.(pageNum, totalPages, `正在解析第 ${pageNum}/${totalPages} 页...`);
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.35 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    }
    const imageUrl = canvas.toDataURL('image/jpeg', 0.8);
    if (pageNum === 1) coverUrl = imageUrl;

    // Extract embedded text layer if present
    const textContent = await page.getTextContent();
    let extractedText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    let translationZh = '';

    // If scanned PDF with no text layer and Gemini API Key is available, use Gemini OCR!
    if (extractedText.length < 4 && geminiApiKey && geminiModel) {
      try {
        onProgress?.(pageNum, totalPages, `AI 正在识别第 ${pageNum}/${totalPages} 页英文...`);
        const ocr = await ocrBookPageWithGemini(geminiApiKey, geminiModel, imageUrl);
        extractedText = ocr.text || extractedText;
        translationZh = ocr.translationZh || '';
      } catch {
        // Fallback silently if OCR fails
      }
    }

    pages.push({
      pageNumber: pageNum,
      text: extractedText || `Page ${pageNum}: Tap to read along with your parent!`,
      translationZh: translationZh || '导入的 RAZ 绘本页面（配置 Gemini Key 可自动识别中英文字幕）',
      imageUrl,
      sceneAccent: '📖',
    });
  }

  // Extract a quick starter vocabulary list from the longest words found
  const wordSet = new Set<string>();
  const stopWords = new Set([
    'the', 'and', 'that', 'this', 'with', 'from', 'have', 'page', 'reading', 'level', 'they', 'there', 'their', 'what', 'when',
  ]);
  for (const p of pages) {
    const tokens = p.text.match(/[A-Za-z]{4,}/g) ?? [];
    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (!stopWords.has(lower) && wordSet.size < 8) {
        wordSet.add(lower);
      }
    }
  }

  const vocabulary = Array.from(wordSet).map((word) => ({
    word,
    phonetic: '',
    meaningZh: '本课重点词（点读发音）',
    emoji: '⭐',
  }));

  return {
    id: `pdf-${Date.now()}`,
    title: title.trim() || file.name.replace(/\.pdf$/i, ''),
    titleZh: `导入绘本 · ${title.trim() || file.name.replace(/\.pdf$/i, '')}`,
    level,
    interests: interests.length > 0 ? interests : ['RAZ 导入绘本'],
    targetKid,
    source: 'pdf',
    coverUrl,
    coverAccentColor: targetKid === 'lucy' ? '#EC4899' : '#2563EB',
    summaryZh: `从本地 PDF 导入的 RAZ ${level} 级绘本（共 ${pages.length} 页）。`,
    pages,
    vocabulary,
    quiz: [
      {
        id: `pdf-q-${Date.now()}`,
        questionEn: `Did you enjoy reading "${title || file.name.replace(/\.pdf$/i, '')}"?`,
        questionZh: '你喜欢这本导入的 RAZ 绘本吗？',
        options: [
          { label: 'Yes, it was awesome!', emoji: '🌟' },
          { label: 'I want to read it again!', emoji: '📖' },
        ],
        correctIndex: 0,
        explanationZh: '每读完一本 RAZ 绘本都会让你变得更棒！',
      },
    ],
    sentencePrompts: pages.slice(0, 2).map((p) => {
      const words = p.text.split(/\s+/).slice(0, 6);
      return {
        promptZh: `根据第 ${p.pageNumber} 页拼出句子`,
        emoji: '✏️',
        starterWords: words,
        targetSentence: words.join(' '),
        hintWords: words.slice(0, 2),
      };
    }),
    conversationStarters: [
      { en: `What was your favorite page in "${title}"?`, zh: '这本绘本里你最喜欢哪一页？' },
      { en: 'Can you tell me one cool thing from this book?', zh: '能用英语告诉我书里一个有趣的地方吗？' },
    ],
    createdAt: Date.now(),
  };
}
