import type { Book, ChatMessage, ChildProfile, RazLevel } from '../types';
import { RAZ_LEVEL_MAP } from '../data/razLevels';
import { tryDecodeBlobToWav } from './audioWav';

// =========================================================================
// 1. Zero-API Mode: Official Gemini App Handoff Prompt Builder
// =========================================================================

export function buildGeminiAppHandoffPrompt(profile: ChildProfile, book?: Book): string {
  const age = Math.max(4, new Date().getFullYear() - profile.birthYear);
  const levelSpec = RAZ_LEVEL_MAP[profile.currentLevel];
  const bookContext = book
    ? `We just read the RAZ Level ${book.level} picture book "${book.title}" (${book.titleZh}). Key words: ${book.vocabulary
        .slice(0, 6)
        .map((v) => v.word)
        .join(', ')}. Story summary: ${book.summaryZh}`
    : `We are having a fun free-talk English chat about ${profile.name}'s favorite hobbies.`;

  return `Hi Gemini! Please act as "${profile.buddyName}", a warm, playful English speaking buddy for ${profile.name} (${age} years old, RAZ Level ${profile.currentLevel}).
- Interests: ${profile.interests.join(', ')}.
- Context: ${bookContext}
- Speaking rules: ${levelSpec.aiVoiceStyle}
- Keep every reply super short (1 to 2 simple English sentences), joyful, and always end with one fun, easy question ${profile.name} can answer in English!
- If ${profile.name} speaks Chinese or mixes Chinese and English, gently praise them and model the easy English phrase for them to repeat.
Let's start! Say hello to ${profile.name} first!`;
}

// =========================================================================
// 2. Offline Zero-API Interactive Buddy (fallback when no API key is set)
// =========================================================================

export function getOfflineBuddyReply(
  profile: ChildProfile,
  userMessage: string,
  book?: Book,
  turnCount = 0
): { textEn: string; textZh: string } {
  const lower = userMessage.toLowerCase();
  const isLucy = profile.theme === 'lucy';

  if (book && turnCount === 0) {
    const starter = book.conversationStarters[0];
    return {
      textEn: `Yay, ${profile.name}! We finished "${book.title}"! ${starter?.en ?? 'Did you like the story?'}`,
      textZh: `太棒了 ${profile.name}！我们读完了《${book.titleZh}》！${starter?.zh ?? '你喜欢这个故事吗？'}`,
    };
  }

  if (lower.includes('train') || lower.includes('电车') || lower.includes('车')) {
    return {
      textEn: `Zoom! Express trains are super fast! Where do you want to ride a bullet train today, ${profile.name}?`,
      textZh: `呼呼！快车超级快！${profile.name}，今天你想坐新干线去哪里玩呀？`,
    };
  }
  if (lower.includes('plane') || lower.includes('fly') || lower.includes('飞机')) {
    return {
      textEn: `Whoa, high above the clouds! Would you like to be the pilot in the cockpit?`,
      textZh: `哇，飞在云朵上面！你想当驾驶舱里的飞行员吗？`,
    };
  }
  if (lower.includes('baseball') || lower.includes('hit') || lower.includes('棒球')) {
    return {
      textEn: `Crack! Home run! Do you like hitting the ball or pitching the ball?`,
      textZh: `砰！全垒打！你更喜欢挥棒击球还是投球呀？`,
    };
  }
  if (
    lower.includes('black hole') ||
    lower.includes('blackhole') ||
    lower.includes('gravity') ||
    lower.includes('galaxy') ||
    lower.includes('黑洞') ||
    lower.includes('引力') ||
    lower.includes('银河')
  ) {
    return {
      textEn: `Whoa, a giant black hole! Its gravity is so strong that even fast light cannot escape! Would you send a robot probe or watch through a space telescope?`,
      textZh: `哇，巨型黑洞！它的引力超级强，连跑得最快的光都逃不出来！你想派机器人探测器过去，还是用太空望远镜观测呀？`,
    };
  }
  if (lower.includes('space') || lower.includes('mars') || lower.includes('rocket') || lower.includes('太空')) {
    return {
      textEn: `3, 2, 1, blast off! Do you want to explore red Mars or fly near a glowing black hole?`,
      textZh: `3、2、1，发射！你想去探索红色的火星，还是飞到发光的黑洞附近看看？`,
    };
  }
  if (lower.includes('cake') || lower.includes('ice') || lower.includes('strawberry') || lower.includes('吃') || lower.includes('蛋糕')) {
    return {
      textEn: `Yummy! I love sweet strawberry cake too! Do you like pink ice cream or red apples?`,
      textZh: `真好吃！我也超爱草莓蛋糕！你喜欢粉色冰淇淋还是红苹果呀？`,
    };
  }
  if (lower.includes('bunny') || lower.includes('cat') || lower.includes('bear') || lower.includes('动物') || lower.includes('猫') || lower.includes('兔')) {
    return {
      textEn: `So cute! The little bunny says hi! What color bow should we give our bunny?`,
      textZh: `好可爱呀！小白兔向你打招呼！我们给小兔戴什么颜色的蝴蝶结呢？`,
    };
  }

  if (book && book.conversationStarters.length > 0) {
    const nextStarter = book.conversationStarters[turnCount % book.conversationStarters.length];
    return {
      textEn: `Awesome answer, ${profile.name}! ${nextStarter.en}`,
      textZh: `回答得真棒，${profile.name}！${nextStarter.zh}`,
    };
  }

  if (isLucy) {
    const lucyReplies = [
      {
        textEn: `Good job, Lucy! You speak so sweetly! Can you say "I like yummy cake"?`,
        textZh: `做得太棒了 Lucy！你说得真好听！能跟我说一句 "I like yummy cake" 吗？`,
      },
      {
        textEn: `Yay! Cute little bunny is clapping for you! What yummy food do you want today?`,
        textZh: `耶！可爱的小兔在为你鼓掌！你今天想吃什么美味的食物呀？`,
      },
    ];
    return lucyReplies[turnCount % lucyReplies.length];
  }

  const michaelReplies = [
    {
      textEn: `Great job, Michael! High five! Tell me, which is faster: a bullet train or a jet plane?`,
      textZh: `太棒了 Michael！击个掌！告诉我，新干线快车和喷气飞机哪个更快？`,
    },
    {
      textEn: `Super cool idea, Michael! If we fly a rocket to Mars, what will we discover first?`,
      textZh: `好酷的想法 Michael！如果我们坐火箭飞向火星，最先会发现什么呢？`,
    },
  ];
  return michaelReplies[turnCount % michaelReplies.length];
}

// =========================================================================
// 3. Google AI Studio REST API Helpers
// =========================================================================

// Remember the model ID that last worked so later calls skip known-404 models (faster on iPad).
let lastWorkingModel: string | null = null;
const GEMINI_TIMEOUT_MS = 45000;

function friendlyGeminiError(status: number, errText: string): string {
  const lower = errText.toLowerCase();
  if (status === 400 && (lower.includes('api_key_invalid') || lower.includes('api key not valid'))) {
    return 'API Key 无效：请到 家长中心 重新粘贴 Google AI Studio 的 Key（不要带空格）。';
  }
  if (status === 403) {
    return `API Key 没有权限 (403)：请确认 Key 来自 Google AI Studio 且已启用 Gemini API。${errText.slice(0, 120)}`;
  }
  if (status === 429) {
    return '请求太频繁或今日免费额度已用完 (429)，请稍等 1 分钟再试。';
  }
  return `Gemini API 请求失败 (${status}): ${errText.slice(0, 180)}`;
}

async function callGeminiJson(
  apiKey: string,
  model: string,
  payload: Record<string, unknown>
): Promise<string> {
  const candidates = Array.from(
    new Set(
      [
        lastWorkingModel ?? '',
        model,
        'gemini-3.5-flash-lite',
        'gemini-flash-latest',
        'gemini-3.8-flash',
        'gemini-3.6-flash',
      ].filter(Boolean)
    )
  );

  let lastError = 'Gemini API 请求失败，请重试。';

  for (const candidateModel of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      candidateModel
    )}:generateContent`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        // Send key in header (not URL) so it never appears in URLs / logs
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (err) {
      window.clearTimeout(timer);
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error('AI 响应超时（超过 45 秒），可能网络较慢，请稍后再试一次。');
      }
      throw new Error('网络连接失败：请检查 iPad 是否联网（或 VPN 是否可访问 Google），然后重试。');
    }

    if (response.ok) {
      let data: {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          finishReason?: string;
        }>;
      };
      try {
        data = await response.json();
      } finally {
        window.clearTimeout(timer);
      }
      const parts = data.candidates?.[0]?.content?.parts ?? [];
      const nonThoughtText = parts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text ?? '')
        .join('');
      const text = nonThoughtText || parts.map((p) => p.text ?? '').join('');
      if (!text) {
        const reason = data.candidates?.[0]?.finishReason;
        throw new Error(`Gemini 返回内容为空${reason ? `（${reason}）` : ''}，请重试。`);
      }
      lastWorkingModel = candidateModel;
      return text;
    }

    const errText = await response.text().catch(() => '');
    window.clearTimeout(timer);
    lastError = friendlyGeminiError(response.status, errText);
    if (candidateModel === lastWorkingModel && response.status === 404) lastWorkingModel = null;
    // Try the next fallback model when the model ID is unavailable (404), rate-limited (429) or overloaded (5xx)
    if (response.status !== 404 && response.status !== 429 && response.status < 500) {
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

function parseJsonFromMarkdown<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error(`AI 返回 JSON 解析失败: ${cleaned.slice(0, 100)}`);
  }
}

export async function testGeminiApiKey(
  apiKey: string,
  model: string
): Promise<{ ok: boolean; modelUsed: string }> {
  // Always test fresh when parent hits Test Connection
  lastWorkingModel = null;
  const text = await callGeminiJson(apiKey, model, {
    contents: [{ role: 'user', parts: [{ text: 'Reply with the single word OK.' }] }],
  });
  return {
    ok: text.toUpperCase().includes('OK'),
    modelUsed: lastWorkingModel ?? model,
  };
}

export async function chatWithGeminiBuddy(params: {
  apiKey: string;
  model: string;
  profile: ChildProfile;
  book?: Book;
  history: ChatMessage[];
  userMessage: string;
}): Promise<{ textEn: string; textZh: string }> {
  const { apiKey, model, profile, book, history, userMessage } = params;
  const age = Math.max(4, new Date().getFullYear() - profile.birthYear);
  const spec = RAZ_LEVEL_MAP[profile.currentLevel];

  const systemInstruction = `You are "${profile.buddyName}", a joyful, encouraging English voice buddy for ${profile.name} (age ${age}, RAZ Level ${profile.currentLevel}).
Interests: ${profile.interests.join(', ')}.
Level guidance: ${spec.aiVoiceStyle}
${
  book
    ? `Current picture book: "${book.title}" (Level ${book.level}). Story: ${book.pages
        .map((p) => p.text)
        .join(' ')}`
    : 'Free conversation mode about their hobbies.'
}
Rules:
1. Keep textEn very short (1-2 easy English sentences matching RAZ ${profile.currentLevel}), super warm and fun, ending with 1 playful question.
2. Provide a natural kid-friendly Chinese translation in textZh.
3. If the child mixes Chinese or makes small grammar mistakes, praise them first and gently model the natural English sentence.
4. Return ONLY valid JSON: {"textEn": "...", "textZh": "..."}`;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.textEn }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const raw = await callGeminiJson(apiKey, model, {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.8,
    },
  });

  try {
    return parseJsonFromMarkdown<{ textEn: string; textZh: string }>(raw);
  } catch {
    return { textEn: raw.trim(), textZh: '' };
  }
}

export async function chatWithGeminiBuddyAudio(params: {
  apiKey: string;
  model: string;
  profile: ChildProfile;
  book?: Book;
  history: ChatMessage[];
  audioBlob: Blob;
}): Promise<{ heardText: string; textEn: string; textZh: string }> {
  const { apiKey, model, profile, book, history, audioBlob } = params;
  const age = Math.max(4, new Date().getFullYear() - profile.birthYear);
  const spec = RAZ_LEVEL_MAP[profile.currentLevel];

  let uploadBlob = audioBlob;
  const rawType = (audioBlob.type || '').split(';')[0].toLowerCase();
  if (rawType !== 'audio/wav') {
    const wavBlob = await tryDecodeBlobToWav(audioBlob, 16000);
    if (wavBlob && wavBlob.size > 44) {
      uploadBlob = wavBlob;
    }
  }
  const buffer = await uploadBlob.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const mimeType = (uploadBlob.type || 'audio/wav').split(';')[0] || 'audio/wav';

  const systemInstruction = `You are "${profile.buddyName}", a joyful, warm English voice buddy talking with ${profile.name} (age ${age}, RAZ Level ${profile.currentLevel}).
Interests: ${profile.interests.join(', ')}.
Level guidance: ${spec.aiVoiceStyle}
${
  book
    ? `Current picture book: "${book.title}" (Level ${book.level}). Story: ${book.pages
        .map((p) => p.text)
        .join(' ')}`
    : 'Free conversation mode about their hobbies.'
}
Instructions:
1. First transcribe what ${profile.name} actually said in the audio (English, Chinese, or mixed) into "heardText". If it's silence or unclear noise, set "heardText": "".
2. Reply warmly in "textEn" using 1-2 super short, easy English sentences matching RAZ ${profile.currentLevel}, ending with 1 playful question. If they spoke Chinese or mixed languages, praise them first and gently model the simple English phrase!
3. Provide a natural kid-friendly Chinese translation in "textZh".
4. Return ONLY valid JSON: {"heardText": "...", "textEn": "...", "textZh": "..."}`;

  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.textEn }],
    })),
    {
      role: 'user',
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64,
          },
        },
        {
          text: `Listen to ${profile.name}'s voice message and respond in JSON.`,
        },
      ],
    },
  ];

  const raw = await callGeminiJson(apiKey, model, {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  const parsed = parseJsonFromMarkdown<{ heardText?: string; textEn?: string; textZh?: string }>(raw);
  return {
    heardText: (parsed.heardText || '').trim(),
    textEn: (parsed.textEn || `Great job, ${profile.name}! Tell me more!`).trim(),
    textZh: (parsed.textZh || '').trim(),
  };
}

export async function evaluateWritingWithGemini(params: {
  apiKey: string;
  model: string;
  profile: ChildProfile;
  promptZh: string;
  targetSentence: string;
  childSentence: string;
}): Promise<{ score: number; praiseEn: string; tipZh: string; correctedEn: string }> {
  const { apiKey, model, profile, promptZh, targetSentence, childSentence } = params;
  const raw = await callGeminiJson(apiKey, model, {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are a kind English teacher for ${profile.name} (RAZ ${profile.currentLevel}).
Task prompt: ${promptZh}
Reference sentence: "${targetSentence}"
Child wrote: "${childSentence}"
Evaluate warmly and return ONLY JSON:
{"score": 0-100, "praiseEn": "short encouraging English praise", "tipZh": "gentle 1-sentence Chinese tip", "correctedEn": "clean natural English sentence"}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });
  return parseJsonFromMarkdown(raw);
}

export async function generateRazBookWithGemini(params: {
  apiKey: string;
  model: string;
  profile: ChildProfile;
  topic: string;
  level: RazLevel;
}): Promise<Book> {
  const { apiKey, model, profile, topic, level } = params;
  const spec = RAZ_LEVEL_MAP[level];

  const prompt = `Create an original, joyful 6-page English graded picture book strictly following RAZ Level ${level} guidelines for ${profile.name} (age ${
    new Date().getFullYear() - profile.birthYear
  }).
Topic / Interest: ${topic}
RAZ Level ${level} spec: ${spec.wordsPerPage}. ${spec.sentenceGuide}
Return ONLY valid JSON matching this exact schema:
{
  "title": "Short catchy English title",
  "titleZh": "中文书名",
  "summaryZh": "一句中文简介",
  "coverAccentColor": "#3B82F6",
  "pages": [
    {
      "pageNumber": 1,
      "text": "English page sentence matching RAZ ${level}",
      "translationZh": "自然中文翻译",
      "sceneAccent": "single relevant emoji",
      "highlightWords": ["word1", "word2"]
    }
  ],
  "vocabulary": [
    { "word": "rocket", "phonetic": "/ˈrɑːkɪt/", "meaningZh": "火箭", "emoji": "🚀" }
  ],
  "quiz": [
    {
      "id": "q1",
      "questionEn": "Easy question?",
      "questionZh": "中文问题？",
      "options": [
        { "label": "Right answer", "emoji": "🌟" },
        { "label": "Wrong 1", "emoji": "🎈" },
        { "label": "Wrong 2", "emoji": "🍀" }
      ],
      "correctIndex": 0,
      "explanationZh": "简短中文鼓励解释"
    }
  ],
  "sentencePrompts": [
    {
      "promptZh": "拼出句子：...",
      "emoji": "✨",
      "starterWords": ["The", "cat", "is", "cute."],
      "targetSentence": "The cat is cute.",
      "hintWords": ["cat", "cute"]
    }
  ],
  "conversationStarters": [
    { "en": "Fun easy question?", "zh": "中文提示" }
  ]
}
Provide exactly 6 pages, 6 vocabulary words, 3 quiz questions, 2 sentencePrompts, and 2 conversationStarters.`;

  const raw = await callGeminiJson(apiKey, model, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.85,
    },
  });

  const parsed = parseJsonFromMarkdown<{
    title: string;
    titleZh: string;
    summaryZh: string;
    coverAccentColor?: string;
    pages: Book['pages'];
    vocabulary: Book['vocabulary'];
    quiz: Book['quiz'];
    sentencePrompts: Book['sentencePrompts'];
    conversationStarters: Book['conversationStarters'];
  }>(raw);

  return {
    id: `ai-${Date.now()}`,
    title: parsed.title || 'My AI Storybook',
    titleZh: parsed.titleZh || 'AI 定制绘本',
    level,
    interests: [topic, ...profile.interests.slice(0, 1)],
    targetKid: profile.theme,
    source: 'ai',
    coverAccentColor: parsed.coverAccentColor || (profile.theme === 'michael' ? '#2563EB' : '#EC4899'),
    summaryZh: parsed.summaryZh || `为 ${profile.name} 定制的 RAZ ${level} 级绘本。`,
    pages: (parsed.pages || []).map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
      sceneKey: `ai-custom-${idx + 1}`,
    })),
    vocabulary: parsed.vocabulary || [],
    quiz: parsed.quiz || [],
    sentencePrompts: parsed.sentencePrompts || [],
    conversationStarters: parsed.conversationStarters || [],
    createdAt: Date.now(),
  };
}

export async function ocrBookPageWithGemini(
  apiKey: string,
  model: string,
  imageDataUrl: string
): Promise<{ text: string; translationZh: string }> {
  const base64 = imageDataUrl.split(',')[1];
  if (!base64) return { text: '', translationZh: '' };

  const raw = await callGeminiJson(apiKey, model, {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inline_data: {
              mime_type: 'image/jpeg',
              data: base64,
            },
          },
          {
            text: 'Extract the children storybook English sentence(s) on this page (ignore page numbers and watermarks) and provide a simple Chinese translation. Return ONLY JSON: {"text": "...", "translationZh": "..."}',
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  return parseJsonFromMarkdown<{ text: string; translationZh: string }>(raw);
}

const geminiWordCache = new Map<string, { phonetic: string; meaningZh: string; emoji: string }>();

export async function translateWordWithGemini(
  apiKey: string,
  model: string,
  word: string,
  contextSentence?: string
): Promise<{ phonetic: string; meaningZh: string; emoji: string }> {
  const key = word.toLowerCase();
  const cached = geminiWordCache.get(key);
  if (cached) return cached;

  const raw = await callGeminiJson(apiKey, model, {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Give a short kid-friendly Chinese dictionary meaning for the English word "${word}"${
              contextSentence ? ` in the sentence "${contextSentence}"` : ''
            }. Return ONLY JSON: {"phonetic": "/.../", "meaningZh": "简洁中文词义", "emoji": "one relevant emoji"}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const parsed = parseJsonFromMarkdown<{ phonetic: string; meaningZh: string; emoji: string }>(raw);
  const normalized = {
    phonetic: parsed.phonetic || '',
    meaningZh: parsed.meaningZh || '英文单词',
    emoji: parsed.emoji || '🔤',
  };
  geminiWordCache.set(key, normalized);
  return normalized;
}

export async function gradeSpokenAudioWithGemini(params: {
  apiKey: string;
  model: string;
  audioBlob: Blob;
  targetSentence: string;
}): Promise<{ spokenText: string; score: number; praiseZh: string }> {
  const { apiKey, model, audioBlob, targetSentence } = params;
  let uploadBlob = audioBlob;
  const rawType = (audioBlob.type || '').split(';')[0].toLowerCase();
  if (rawType !== 'audio/wav') {
    const wavBlob = await tryDecodeBlobToWav(audioBlob, 16000);
    if (wavBlob && wavBlob.size > 44) {
      uploadBlob = wavBlob;
    }
  }
  const buffer = await uploadBlob.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const mimeType = (uploadBlob.type || 'audio/wav').split(';')[0] || 'audio/wav';

  const raw = await callGeminiJson(apiKey, model, {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64,
            },
          },
          {
            text: `You are an honest, encouraging English pronunciation evaluator for a child.
Target English sentence: "${targetSentence}"
Instructions:
1. Transcribe ONLY what you ACTUALLY hear in the audio into "spokenText". Do NOT copy the target sentence if the speaker did not say it! If there is only silence, breathing, or background noise, return spokenText: "" and score: 0.
2. Score strictly and honestly from 0 to 100 based on word completeness and pronunciation clarity (0 = silence/noise, 10-40 = mostly wrong/non-English/very few words matched, 50-75 = partial or unclear pronunciation, 80-100 = accurate and clear).
3. Write a concise, honest yet encouraging Chinese comment in "praiseZh" mentioning specific mispronounced or skipped words if any.
Return ONLY valid JSON: {"spokenText": "...", "score": 0, "praiseZh": "..."}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  return parseJsonFromMarkdown<{ spokenText: string; score: number; praiseZh: string }>(raw);
}

// =========================================================================
// 4. Gemini Multimodal Live API (Real-Time Bidirectional Voice WebSocket)
// =========================================================================

export type LiveStatus = 'idle' | 'connecting' | 'connected' | 'speaking' | 'error';

const LIVE_MODEL_CANDIDATES = [
  'models/gemini-4-live',
  'models/gemini-3.1-flash-live-preview',
];

export class GeminiLiveVoiceSession {
  private ws: WebSocket | null = null;
  private audioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private nextPlayTime = 0;
  private setupDone = false;
  private intentionalClose = false;
  private onStatus: (status: LiveStatus, message?: string) => void;
  private onTranscript: (role: 'user' | 'assistant', text: string) => void;

  constructor(callbacks: {
    onStatus: (status: LiveStatus, message?: string) => void;
    onTranscript: (role: 'user' | 'assistant', text: string) => void;
  }) {
    this.onStatus = callbacks.onStatus;
    this.onTranscript = callbacks.onTranscript;
  }

  async connect(apiKey: string, profile: ChildProfile, book?: Book): Promise<void> {
    this.disconnect();
    this.intentionalClose = false;
    this.setupDone = false;
    this.onStatus('connecting', '正在连线 Google AI 实时语音伙伴...');

    const age = Math.max(4, new Date().getFullYear() - profile.birthYear);
    const spec = RAZ_LEVEL_MAP[profile.currentLevel];
    const systemPrompt = `You are ${profile.buddyName}, a friendly, warm, playful English speaking buddy talking directly by voice with ${profile.name} (a ${age}-year-old child at RAZ Level ${profile.currentLevel}).
Interests: ${profile.interests.join(', ')}.
${book ? `We just read the RAZ ${book.level} picture book "${book.title}".` : 'We are chatting freely about hobbies!'}
${spec.aiVoiceStyle}
Keep every spoken turn short (1-2 simple sentences) and end with a cheerful question!`;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    try {
      this.audioCtx = new AudioCtx({ sampleRate: 24000 });
    } catch {
      this.audioCtx = new AudioCtx();
    }
    await this.audioCtx.resume().catch(() => {});
    this.nextPlayTime = this.audioCtx.currentTime;

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      this.disconnect();
      this.onStatus('error', '无法打开麦克风，请在 Safari 权限中允许访问麦克风。');
      return;
    }

    this.openSocketWithFallback(apiKey.trim(), profile, systemPrompt, 0);
  }

  private openSocketWithFallback(
    apiKey: string,
    profile: ChildProfile,
    systemPrompt: string,
    candidateIndex: number
  ): void {
    if (this.intentionalClose) return;
    const modelName = LIVE_MODEL_CANDIDATES[candidateIndex];
    const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const ws = new WebSocket(wsUrl);
    this.ws = ws;
    this.setupDone = false;

    ws.onopen = () => {
      const setupMsg = {
        setup: {
          model: modelName,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: profile.theme === 'lucy' ? 'Aoede' : 'Puck',
                },
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
        },
      };
      ws.send(JSON.stringify(setupMsg));
    };

    ws.onmessage = async (event) => {
      try {
        const rawText = typeof event.data === 'string' ? event.data : await event.data.text();
        const msg = JSON.parse(rawText) as {
          setupComplete?: Record<string, unknown>;
          serverContent?: {
            modelTurn?: {
              parts?: Array<{
                text?: string;
                inlineData?: { mimeType?: string; data?: string };
              }>;
            };
            outputTranscription?: { text?: string };
            inputTranscription?: { text?: string };
            turnComplete?: boolean;
          };
        };

        if (msg.setupComplete) {
          this.setupDone = true;
          this.onStatus('connected', '已接通！直接开口和 Google AI 聊天吧！');
          this.startMicStreaming();
          // Prompt the buddy to greet the child right away
          ws.send(
            JSON.stringify({
              clientContent: {
                turns: [
                  {
                    role: 'user',
                    parts: [{ text: `Say a short warm hello to ${profile.name} now!` }],
                  },
                ],
                turnComplete: true,
              },
            })
          );
          return;
        }

        const sc = msg.serverContent;
        if (sc?.inputTranscription?.text) {
          this.onTranscript('user', sc.inputTranscription.text);
        }
        if (sc?.outputTranscription?.text) {
          this.onTranscript('assistant', sc.outputTranscription.text);
        }
        if (sc?.modelTurn?.parts) {
          for (const part of sc.modelTurn.parts) {
            if (part.text) {
              this.onTranscript('assistant', part.text);
            }
            if (part.inlineData?.data) {
              this.onStatus('speaking', `${profile.buddyName} 正在说话...`);
              this.playPcm24k(part.inlineData.data);
            }
          }
        }
        if (sc?.turnComplete) {
          this.onStatus('connected', '轮到你说话啦，直接开口吧！');
        }
      } catch {
        // Ignore non-JSON frames
      }
    };

    ws.onerror = () => {
      // Wait for onclose to decide whether to try the next fallback model
    };

    ws.onclose = (ev) => {
      if (this.intentionalClose) return;

      // If setup failed before connecting and we have another Live model candidate, auto-retry it
      if (!this.setupDone && candidateIndex + 1 < LIVE_MODEL_CANDIDATES.length) {
        this.onStatus('connecting', '正在切换备用实时语音通道...');
        this.openSocketWithFallback(apiKey, profile, systemPrompt, candidateIndex + 1);
        return;
      }

      if (ev.code !== 1000) {
        const detail = ev.reason ? ` - ${ev.reason.slice(0, 80)}` : '';
        this.onStatus(
          'error',
          `实时语音已断开 (${ev.code}${detail})。可以直接使用下方「🎙️ 说英语」按钮继续畅聊！`
        );
      } else {
        this.onStatus('idle');
      }
    };
  }

  private startMicStreaming(): void {
    if (!this.audioCtx || !this.mediaStream || !this.ws) return;
    const source = this.audioCtx.createMediaStreamSource(this.mediaStream);
    const processor = this.audioCtx.createScriptProcessor(4096, 1, 1);
    const silentGain = this.audioCtx.createGain();
    silentGain.gain.value = 0;
    this.processor = processor;
    this.silentGain = silentGain;

    const inputRate = this.audioCtx.sampleRate;
    const targetRate = 16000;

    processor.onaudioprocess = (e) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const inputData = e.inputBuffer.getChannelData(0);
      const downsampled = downsampleBuffer(inputData, inputRate, targetRate);
      const pcm16 = floatTo16BitPCM(downsampled);
      const base64 = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);

      this.ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              mimeType: 'audio/pcm;rate=16000',
              data: base64,
            },
          },
        })
      );
    };

    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(this.audioCtx.destination);
  }

  private playPcm24k(base64: string): void {
    if (!this.audioCtx) return;
    const bytes = base64ToUint8Array(base64);
    const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i] / 32768;
    }

    const audioBuffer = this.audioCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const src = this.audioCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(this.audioCtx.destination);

    const now = this.audioCtx.currentTime;
    const startAt = Math.max(now, this.nextPlayTime);
    src.start(startAt);
    this.nextPlayTime = startAt + audioBuffer.duration;
  }

  disconnect(): void {
    this.intentionalClose = true;
    this.setupDone = false;
    if (this.processor) {
      try {
        this.processor.disconnect();
      } catch {
        // ignore
      }
      this.processor = null;
    }
    if (this.silentGain) {
      try {
        this.silentGain.disconnect();
      } catch {
        // ignore
      }
      this.silentGain = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      try {
        this.ws.close(1000);
      } catch {
        // ignore
      }
      this.ws = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.onStatus('idle');
  }
}

function downsampleBuffer(buffer: Float32Array, sampleRate: number, outSampleRate: number): Float32Array {
  if (outSampleRate >= sampleRate) return buffer;
  const ratio = sampleRate / outSampleRate;
  const newLen = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLen);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function floatTo16BitPCM(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return output;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x2000;
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.byteLength));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
