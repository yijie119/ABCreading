export type RazLevel =
  | 'aa'
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

export type KidTheme = 'michael' | 'lucy';

export type WritingMode = 'trace-and-tiles' | 'dictation-and-sentences';

export interface PlacedSticker {
  uid: string;
  stickerId: string;
  x: number; // percentage 5-95
  y: number; // percentage 10-90
  scale: number; // 0.8 - 1.5
}

export interface ChildProfile {
  id: string;
  name: string;
  chineseRole: string;
  birthYear: number;
  theme: KidTheme;
  avatarUrl: string;
  currentLevel: RazLevel;
  targetLevel: RazLevel;
  writingMode: WritingMode;
  interests: string[];
  stars: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  unlockedStickerIds: string[];
  placedStickers?: PlacedSticker[];
  completedStoryEndings?: string[];
  galleryName: string;
  gallerySubtitle: string;
  buddyName: string;
  buddyEmoji: string;
  totalMinutes: number;
}

export interface WordEntry {
  word: string;
  phonetic: string;
  meaningZh: string;
  emoji: string;
  syllables?: string;
  example?: string;
}

export interface StoryChoice {
  labelEn: string;
  labelZh: string;
  emoji: string;
  nextNodeId: string;
}

export interface StoryNode {
  id: string;
  text: string;
  translationZh: string;
  sceneTheme:
    | 'station'
    | 'jet'
    | 'tunnel'
    | 'stadium'
    | 'mars'
    | 'saturn'
    | 'observatory'
    | 'starship'
    | 'blackhole'
    | 'horizon'
    | 'jets'
    | 'wormhole'
    | 'sakura'
    | 'bakery'
    | 'icecream'
    | 'bowroom'
    | 'teaparty'
    | 'candy';
  sceneEmojis: string[];
  choices?: [StoryChoice, StoryChoice];
  isEnding?: boolean;
  endingTitleZh?: string;
  endingBadgeEmoji?: string;
}

export interface InteractiveStory {
  id: string;
  targetKid: KidTheme;
  level: RazLevel;
  title: string;
  titleZh: string;
  subtitleZh: string;
  coverEmoji: string;
  accentColor: string;
  startNodeId: string;
  nodes: Record<string, StoryNode>;
}

export interface BookPage {
  pageNumber: number;
  text: string;
  translationZh: string;
  /** Optional custom image data URL or public path (for PDF imports or AI-generated art) */
  imageUrl?: string;
  /** Built-in rich illustrated scene key */
  sceneKey?: string;
  /** Focal objects / emojis shown in interactive scene */
  sceneAccent?: string;
  highlightWords?: string[];
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionZh: string;
  options: { label: string; emoji: string }[];
  correctIndex: number;
  explanationZh: string;
}

export interface SentencePrompt {
  promptZh: string;
  emoji: string;
  starterWords: string[];
  targetSentence: string;
  hintWords: string[];
}

export interface Book {
  id: string;
  title: string;
  titleZh: string;
  level: RazLevel;
  interests: string[];
  targetKid?: 'michael' | 'lucy' | 'both';
  source: 'builtin' | 'ai' | 'pdf';
  coverUrl?: string;
  coverAccentColor: string;
  summaryZh: string;
  pages: BookPage[];
  vocabulary: WordEntry[];
  quiz: QuizQuestion[];
  sentencePrompts: SentencePrompt[];
  conversationStarters: { en: string; zh: string }[];
  createdAt: number;
}

export type BookStep = 'listen' | 'speak' | 'write' | 'play' | 'interact';

export interface BookProgress {
  id: string; // `${childId}::${bookId}`
  childId: string;
  bookId: string;
  completedSteps: BookStep[];
  listenCount: number;
  speakBestScore: number; // 0-100
  writeBestScore: number; // 0-100
  playBestScore: number; // 0-100
  interactCount: number;
  lastUpdated: number;
}

export interface SavedVocab {
  id: string; // `${childId}::${wordLower}`
  childId: string;
  word: string;
  phonetic: string;
  meaningZh: string;
  emoji: string;
  bookId?: string;
  mastery: number; // 0-5
  wrongCount: number;
  lastPracticed: number;
}

export interface StickerItem {
  id: string;
  theme: KidTheme;
  name: string;
  nameEn: string;
  emoji: string;
  costStars: number;
  category: string;
  funFactEn: string;
  funFactZh: string;
  bgColor: string;
}

export interface ParentSettings {
  geminiApiKey: string;
  geminiModel: string;
  eyeCareEnabled: boolean;
  eyeCareMinutes: number; // 15 | 20 | 30
  parentPin: string; // 4-digit optional PIN (math gate always available too)
  defaultSpeechRate: number; // 0.75 | 0.9 | 1.0
  preferredVoiceName: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  textEn: string;
  textZh?: string;
  timestamp: number;
}

export interface AdaptiveRecommendation {
  recommendedBooks: Book[];
  levelUpCandidate: {
    eligible: boolean;
    nextLevel: RazLevel;
    completedAtCurrent: number;
    requiredBooks: number;
    avgAccuracy: number;
    challengeBook?: Book;
  };
  suggestedSpeechRate: number;
}
