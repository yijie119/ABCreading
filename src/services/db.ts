import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  Book,
  BookProgress,
  BookStep,
  ChildProfile,
  ParentSettings,
  SavedVocab,
} from '../types';
import { DEFAULT_PROFILES, DEFAULT_SETTINGS } from '../data/defaultProfiles';
import { STARTER_BOOKS } from '../data/starterBooks';

interface AbcReadingDB extends DBSchema {
  profiles: {
    key: string;
    value: ChildProfile;
  };
  customBooks: {
    key: string;
    value: Book;
  };
  progress: {
    key: string;
    value: BookProgress;
    indexes: { 'by-child': string };
  };
  vocab: {
    key: string;
    value: SavedVocab;
    indexes: { 'by-child': string };
  };
}

const DB_NAME = 'abcreading-family-db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'abcreading_parent_settings_v1';

let dbPromise: Promise<IDBPDatabase<AbcReadingDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<AbcReadingDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profiles')) {
          db.createObjectStore('profiles', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('customBooks')) {
          db.createObjectStore('customBooks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('progress')) {
          const store = db.createObjectStore('progress', { keyPath: 'id' });
          store.createIndex('by-child', 'childId');
        }
        if (!db.objectStoreNames.contains('vocab')) {
          const store = db.createObjectStore('vocab', { keyPath: 'id' });
          store.createIndex('by-child', 'childId');
        }
      },
    });
  }
  return dbPromise;
}

export async function initDatabase(): Promise<{
  profiles: ChildProfile[];
  books: Book[];
  progressList: BookProgress[];
  vocabList: SavedVocab[];
  settings: ParentSettings;
}> {
  const db = await getDb();
  let profiles = await db.getAll('profiles');
  if (profiles.length === 0) {
    for (const profile of DEFAULT_PROFILES) {
      await db.put('profiles', profile);
    }
    profiles = [...DEFAULT_PROFILES];
    try {
      localStorage.setItem('abcreading_migrated_blackhole_v1', '1');
    } catch {
      // ignore
    }
  } else {
    // Keep Michael first, Lucy second
    profiles.sort((a, b) => (a.id === 'michael' ? -1 : b.id === 'michael' ? 1 : 0));

    // One-time non-destructive migration: add Black Hole interest chip to Michael's existing profile
    try {
      if (localStorage.getItem('abcreading_migrated_blackhole_v1') !== '1') {
        const michael = profiles.find((p) => p.id === 'michael');
        const bhTag = '黑洞宇宙 Black Hole';
        if (michael && !michael.interests.some((t) => t.toLowerCase().includes('black hole') || t.includes('黑洞'))) {
          const updatedMichael: ChildProfile = {
            ...michael,
            interests: [...michael.interests, bhTag],
          };
          await db.put('profiles', updatedMichael);
          profiles = profiles.map((p) => (p.id === 'michael' ? updatedMichael : p));
        }
        localStorage.setItem('abcreading_migrated_blackhole_v1', '1');
      }
    } catch {
      // ignore storage restrictions
    }
  }

  const customBooks = await db.getAll('customBooks');
  const books = [...STARTER_BOOKS, ...customBooks.sort((a, b) => b.createdAt - a.createdAt)];
  const progressList = await db.getAll('progress');
  const vocabList = await db.getAll('vocab');
  const settings = loadSettings();

  return { profiles, books, progressList, vocabList, settings };
}

export async function saveProfile(profile: ChildProfile): Promise<void> {
  const db = await getDb();
  await db.put('profiles', profile);
}

export async function saveCustomBook(book: Book): Promise<void> {
  const db = await getDb();
  await db.put('customBooks', book);
}

export async function deleteCustomBook(bookId: string): Promise<void> {
  const db = await getDb();
  await db.delete('customBooks', bookId);
}

export async function recordStepProgress(params: {
  childId: string;
  bookId: string;
  step: BookStep;
  score?: number;
}): Promise<{ progress: BookProgress; newlyCompletedStep: boolean }> {
  const db = await getDb();
  const id = `${params.childId}::${params.bookId}`;
  const existing = await db.get('progress', id);

  const base: BookProgress = existing ?? {
    id,
    childId: params.childId,
    bookId: params.bookId,
    completedSteps: [],
    listenCount: 0,
    speakBestScore: 0,
    writeBestScore: 0,
    playBestScore: 0,
    interactCount: 0,
    lastUpdated: Date.now(),
  };

  const newlyCompletedStep = !base.completedSteps.includes(params.step);
  if (newlyCompletedStep) {
    base.completedSteps = [...base.completedSteps, params.step];
  }

  if (params.step === 'listen') base.listenCount += 1;
  if (params.step === 'speak' && typeof params.score === 'number') {
    base.speakBestScore = Math.max(base.speakBestScore, params.score);
  }
  if (params.step === 'write' && typeof params.score === 'number') {
    base.writeBestScore = Math.max(base.writeBestScore, params.score);
  }
  if (params.step === 'play' && typeof params.score === 'number') {
    base.playBestScore = Math.max(base.playBestScore, params.score);
  }
  if (params.step === 'interact') base.interactCount += 1;
  base.lastUpdated = Date.now();

  await db.put('progress', base);
  return { progress: base, newlyCompletedStep };
}

export async function upsertSavedVocab(item: SavedVocab): Promise<void> {
  const db = await getDb();
  await db.put('vocab', item);
}

export async function removeSavedVocab(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('vocab', id);
}

export function loadSettings(): ParentSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as ParentSettings;
    if (
      merged.geminiModel === 'gemini-2.5-flash' ||
      merged.geminiModel === 'gemini-2.0-flash' ||
      merged.geminiModel === 'gemini-3.5-flash'
    ) {
      merged.geminiModel = 'gemini-3.5-flash-lite';
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: ParentSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  profiles: ChildProfile[];
  customBooks: Book[];
  progress: BookProgress[];
  vocab: SavedVocab[];
  settings: Omit<ParentSettings, 'geminiApiKey'>;
}

export async function exportFullBackup(): Promise<string> {
  const db = await getDb();
  const settings = loadSettings();
  const { geminiApiKey: _omitKey, ...safeSettings } = settings;
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles: await db.getAll('profiles'),
    customBooks: await db.getAll('customBooks'),
    progress: await db.getAll('progress'),
    vocab: await db.getAll('vocab'),
    settings: safeSettings,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importFullBackup(jsonStr: string): Promise<void> {
  let payload: BackupPayload;
  try {
    payload = JSON.parse(jsonStr) as BackupPayload;
  } catch {
    throw new Error('备份文件不是有效的 JSON 格式');
  }
  if (!payload || !Array.isArray(payload.profiles) || payload.profiles.length === 0) {
    throw new Error('备份文件缺少孩子档案，无法恢复');
  }
  const db = await getDb();
  for (const p of payload.profiles) {
    if (p && typeof p.id === 'string' && typeof p.name === 'string') {
      await db.put('profiles', p);
    }
  }
  if (Array.isArray(payload.customBooks)) {
    for (const b of payload.customBooks) {
      if (b && typeof b.id === 'string' && Array.isArray(b.pages)) {
        await db.put('customBooks', b);
      }
    }
  }
  if (Array.isArray(payload.progress)) {
    for (const pr of payload.progress) {
      if (pr && typeof pr.id === 'string') {
        await db.put('progress', pr);
      }
    }
  }
  if (Array.isArray(payload.vocab)) {
    for (const v of payload.vocab) {
      if (v && typeof v.id === 'string' && typeof v.word === 'string') {
        await db.put('vocab', v);
      }
    }
  }
  if (payload.settings && typeof payload.settings === 'object') {
    const current = loadSettings();
    // Never overwrite local API key with empty/missing value from backup
    const { geminiApiKey: _ignoreKey, ...safeIncoming } = payload.settings as Partial<ParentSettings>;
    saveSettings({ ...current, ...safeIncoming });
  }
}
