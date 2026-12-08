// iOS Safari & Chrome friendly Web Speech TTS + Speech Recognition + Audio Recorder

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  preferredVoiceName?: string;
  onWordIndex?: (wordIndex: number) => void;
  onEnd?: () => void;
  onError?: () => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let fallbackTimer: number | null = null;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    refreshVoices();
  };
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  const voices = refreshVoices();
  return voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
}

function pickBestEnglishVoice(preferredName?: string): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;

  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }

  const priority = [
    'Samantha',
    'Ava',
    'Allison',
    'Karen',
    'Google US English',
    'Microsoft Aria',
    'Alex',
  ];
  for (const name of priority) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.toLowerCase().includes('us'));
    if (match) return match;
  }
  const anyUs = voices.find((v) => v.lang.toLowerCase() === 'en-us');
  return anyUs ?? voices[0];
}

export function stopSpeaking(): void {
  if (fallbackTimer !== null) {
    window.clearInterval(fallbackTimer);
    fallbackTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export type SpeechSpeedPreset = 'slow' | 'normal' | 'fast';

export const SPEED_PRESETS: Record<
  SpeechSpeedPreset,
  { rate: number; label: string; shortLabel: string; emoji: string }
> = {
  slow: { rate: 0.55, label: '🐢 慢速 0.55x', shortLabel: '慢速', emoji: '🐢' },
  normal: { rate: 0.95, label: '🎧 标准 1.0x', shortLabel: '标准', emoji: '🎧' },
  fast: { rate: 1.22, label: '⚡ 快速 1.2x', shortLabel: '快速', emoji: '⚡' },
};

export function cycleSpeedPreset(current: SpeechSpeedPreset): SpeechSpeedPreset {
  if (current === 'slow') return 'normal';
  if (current === 'normal') return 'fast';
  return 'slow';
}

export function speakEnglish(text: string, options: SpeakOptions = {}): void {
  stopSpeaking();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  const cleanText = text.trim();
  if (!cleanText) {
    options.onEnd?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  // CRITICAL iOS Safari fix: set voice BEFORE rate/pitch so Safari does not reset rate to default!
  const voice = pickBestEnglishVoice(options.preferredVoiceName);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || 'en-US';
  } else {
    utterance.lang = 'en-US';
  }
  const clampedRate = Math.max(0.45, Math.min(1.5, options.rate ?? 0.92));
  utterance.rate = clampedRate;
  utterance.pitch = options.pitch ?? 1.02;

  const words = cleanText.split(/\s+/);
  let boundaryFired = false;

  utterance.onboundary = (event) => {
    if (event.name === 'word' || event.charIndex >= 0) {
      boundaryFired = true;
      const prefix = cleanText.slice(0, event.charIndex).trim();
      const idx = prefix ? prefix.split(/\s+/).length : 0;
      options.onWordIndex?.(Math.min(idx, words.length - 1));
    }
  };

  if (options.onWordIndex && words.length > 1) {
    let simulatedIdx = 0;
    const msPerWord = Math.round(390 / (options.rate ?? 0.88));
    options.onWordIndex(0);
    fallbackTimer = window.setInterval(() => {
      if (boundaryFired) {
        if (fallbackTimer !== null) {
          window.clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
        return;
      }
      simulatedIdx += 1;
      if (simulatedIdx < words.length) {
        options.onWordIndex?.(simulatedIdx);
      } else if (fallbackTimer !== null) {
        window.clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
    }, msPerWord);
  }

  utterance.onend = () => {
    if (fallbackTimer !== null) {
      window.clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
    options.onWordIndex?.(-1);
    options.onEnd?.();
  };

  utterance.onerror = () => {
    if (fallbackTimer !== null) {
      window.clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
    options.onWordIndex?.(-1);
    options.onError?.();
  };

  window.speechSynthesis.speak(utterance);
}

// =========================================================================
// Speech Recognition (iOS Safari Safe: Synchronous Start + Interim Fallback)
// =========================================================================

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string; confidence: number };
    };
  };
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isIosStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const isIos = /iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  return isIos && (nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches);
}

export function startListeningOnce(callbacks: {
  onInterim?: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onError: (message: string, code?: string) => void;
  onEnd?: () => void;
}): () => void {
  const w = window as unknown as Record<string, new () => BrowserSpeechRecognition>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!Ctor) {
    callbacks.onError('当前浏览器暂不支持内置语音识别，已可切换“录音跟读模式”。', 'unsupported');
    callbacks.onEnd?.();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 2;

  let finalTranscript = '';
  let latestCombined = '';
  let deliveredFinal = false;
  let hadFatalError = false;

  // Safety timeout (12s) in case iOS Safari hangs without firing onend
  const safetyTimer = window.setTimeout(() => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  }, 12000);

  recognition.onresult = (event) => {
    let interim = '';
    let finals = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript ?? '';
      if (res.isFinal) {
        finals += ` ${text}`;
      } else {
        interim += ` ${text}`;
      }
    }
    if (finals.trim()) finalTranscript = finals.trim();
    latestCombined = `${finals} ${interim}`.trim();
    if (latestCombined) {
      callbacks.onInterim?.(latestCombined);
    }
  };

  recognition.onerror = (event) => {
    const code = event.error || 'unknown';
    if (code === 'aborted' && latestCombined) {
      // User tapped Stop after speaking — not an error!
      return;
    }
    hadFatalError = true;
    if (code === 'not-allowed') {
      callbacks.onError('请允许 Safari 使用麦克风权限（或切换下方“录音跟读”）。', code);
    } else if (code === 'service-not-allowed') {
      callbacks.onError(
        'iPad 当前未开启系统“听写”或处于主屏幕模式受限，已为您切换为「录音跟读」模式！',
        code
      );
    } else if (code === 'no-speech') {
      callbacks.onError('没有听到声音哦，靠近 iPad 麦克风再大声读试试！', code);
    } else if (code === 'audio-capture') {
      callbacks.onError('未能捕获麦克风音频，请确认没有其他 App 占用麦克风。', code);
    } else {
      callbacks.onError('浏览器语音识别暂时不可用，已为您切换为「录音跟读」模式！', code);
    }
  };

  recognition.onend = () => {
    window.clearTimeout(safetyTimer);
    // Crucial iOS Safari fix: use latestCombined if Safari never flipped isFinal=true!
    const bestText = (finalTranscript || latestCombined).trim();
    if (bestText && !deliveredFinal) {
      deliveredFinal = true;
      callbacks.onFinal(bestText);
    } else if (!bestText && !hadFatalError) {
      callbacks.onError('没有识别到清晰的英文，可以再试一次或切到“录音跟读”模式！', 'no-speech');
    }
    callbacks.onEnd?.();
  };

  try {
    // MUST be called synchronously inside user click handler for iOS Safari!
    recognition.start();
  } catch {
    window.clearTimeout(safetyTimer);
    callbacks.onError('浏览器语音识别启动受限，已为您切换为「录音跟读」模式！', 'start-failed');
    callbacks.onEnd?.();
  }

  return () => {
    window.clearTimeout(safetyTimer);
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

/**
 * Pick an iOS Safari-compatible MediaRecorder MIME type so recorded audio ALWAYS plays back!
 */
export function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  const candidates = [
    'audio/mp4',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/aac',
    'audio/webm;codecs=opus',
    'audio/webm',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

/**
 * Age-tuned speech matcher:
 * - Lucy (gentle mode): wider phonetic tolerance + encouraging floor (60)
 * - Michael (precision mode): tighter matching + authentic accuracy score + clear missed words list
 */
export function evaluateSpokenSentence(
  targetSentence: string,
  spokenText: string,
  strictMode = false
): {
  score: number;
  matchedWordFlags: boolean[];
  missedWords: string[];
  praiseZh: string;
} {
  const normalize = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const targetWords = targetSentence.split(/\s+/).filter(Boolean);
  const spokenSet = new Set(spokenText.split(/\s+/).map(normalize).filter(Boolean));
  const spokenArr = Array.from(spokenSet);

  const matchedWordFlags = targetWords.map((word) => {
    const norm = normalize(word);
    if (!norm) return true;
    if (spokenSet.has(norm)) return true;
    if (strictMode) {
      // Precision mode for Michael: allow only 1-letter slip on 5+ letter words
      return spokenArr.some((s) => norm.length >= 5 && levenshtein(s, norm) <= 1);
    }
    // Gentle mode for Lucy: prefix match or up to 1-2 letter slip
    return spokenArr.some(
      (s) =>
        (s.length >= 3 && (s.startsWith(norm.slice(0, 3)) || norm.startsWith(s.slice(0, 3)))) ||
        levenshtein(s, norm) <= (norm.length >= 5 ? 2 : 1)
    );
  });

  const missedWords = targetWords.filter((_, idx) => !matchedWordFlags[idx]);
  const hits = matchedWordFlags.filter(Boolean).length;
  const rawScore = targetWords.length > 0 ? Math.round((hits / targetWords.length) * 100) : 100;
  const floor = strictMode ? 30 : 58;
  const score = spokenArr.length > 0 ? Math.max(floor, rawScore) : 0;

  let praiseZh = '勇敢开口了！点下面橙色词慢速练一练会更棒！';
  if (score >= 92) praiseZh = '发音超级标准！小小英语播音员！🌟';
  else if (score >= 78) praiseZh = '读得很流利！点橙色小词再巩固一下就满分啦！✨';
  else if (score >= 60) praiseZh = '很棒的尝试！点下面的橙色词跟着慢速拆音读一次！💪';

  return { score, matchedWordFlags, missedWords, praiseZh };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}
