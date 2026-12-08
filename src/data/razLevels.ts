import type { RazLevel } from '../types';

export interface RazLevelSpec {
  level: RazLevel;
  order: number;
  stageZh: string;
  wordsPerPage: string;
  sentenceGuide: string;
  defaultSpeechRate: number;
  aiVoiceStyle: string;
  badgeColor: string;
}

export const RAZ_LEVEL_SPECS: RazLevelSpec[] = [
  {
    level: 'aa',
    order: 0,
    stageZh: '启蒙认词',
    wordsPerPage: '1–3 词/页',
    sentenceGuide: '单个名词或短语（如 "The red ball"），强图画对应。',
    defaultSpeechRate: 0.76,
    aiVoiceStyle: 'Speak very slowly with single words and 2-3 word phrases, lots of cheerful praise.',
    badgeColor: '#F59E0B',
  },
  {
    level: 'A',
    order: 1,
    stageZh: '基础句型入门',
    wordsPerPage: '3–6 词/页',
    sentenceGuide: '高度重复的简单句（如 "I see a pink cake."），高频词 + 熟悉生活词。',
    defaultSpeechRate: 0.8,
    aiVoiceStyle: 'Speak slowly and warmly using 3-6 word simple sentences suitable for a 6-year-old RAZ A reader.',
    badgeColor: '#EC4899',
  },
  {
    level: 'B',
    order: 2,
    stageZh: '简单扩展句',
    wordsPerPage: '5–8 词/页',
    sentenceGuide: '重复句型略作变化（如 "The little bear wants sweet mango."），加入常见颜色、动作和形容词。',
    defaultSpeechRate: 0.84,
    aiVoiceStyle: 'Speak clearly and gently with 5-8 word sentences, easy choices ("Do you like A or B?").',
    badgeColor: '#D946EF',
  },
  {
    level: 'C',
    order: 3,
    stageZh: '初级故事阅读',
    wordsPerPage: '8–14 词/页',
    sentenceGuide: '每页 1–2 句短句，涵盖常见动词、方位词和基础自然拼读词。',
    defaultSpeechRate: 0.88,
    aiVoiceStyle: 'Speak cheerfully and clearly at a relaxed pace with short 6-10 word sentences for a RAZ C reader.',
    badgeColor: '#3B82F6',
  },
  {
    level: 'D',
    order: 4,
    stageZh: '连贯短文阅读',
    wordsPerPage: '12–20 词/页',
    sentenceGuide: '每页 2 句，出现简单过去时/进行时、因果连接词（and, but, because）。',
    defaultSpeechRate: 0.92,
    aiVoiceStyle: 'Speak like a friendly curious science/adventure coach using clear short sentences for a 9-year-old RAZ D reader.',
    badgeColor: '#2563EB',
  },
  {
    level: 'E',
    order: 5,
    stageZh: '初级科普与叙事',
    wordsPerPage: '18–28 词/页',
    sentenceGuide: '每页 2–3 句，引入少量学科趣味词（如 planet, orbit, engine）并结合语境解释。',
    defaultSpeechRate: 0.95,
    aiVoiceStyle: 'Speak naturally with clear enunciation, asking fun "why" and "what happens next" questions.',
    badgeColor: '#0EA5E9',
  },
  {
    level: 'F',
    order: 6,
    stageZh: '自主阅读起步',
    wordsPerPage: '22–35 词/页',
    sentenceGuide: '完整小故事或科普段落，含对话引号和丰富动词。',
    defaultSpeechRate: 0.96,
    aiVoiceStyle: 'Speak naturally with engaging questions and encourage 1-2 sentence answers.',
    badgeColor: '#10B981',
  },
  {
    level: 'G',
    order: 7,
    stageZh: '流利短文进阶',
    wordsPerPage: '28–45 词/页',
    sentenceGuide: '多句连贯表达，包含时间顺序和细节描写。',
    defaultSpeechRate: 0.98,
    aiVoiceStyle: 'Engage in natural back-and-forth kid-friendly conversation.',
    badgeColor: '#14B8A6',
  },
  ...(['H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'] as RazLevel[]).map(
    (lvl, idx): RazLevelSpec => ({
      level: lvl,
      order: 8 + idx,
      stageZh: idx < 6 ? '中阶自主阅读' : '高阶章节与科普',
      wordsPerPage: idx < 6 ? '40–70 词/页' : '70+ 词/页',
      sentenceGuide:
        idx < 6
          ? '更丰富的叙事与科普段落，包含推理与细节理解。'
          : '完整章节阅读，强调逻辑分析、观点表达与跨学科词汇。',
      defaultSpeechRate: 1.0,
      aiVoiceStyle: 'Speak naturally like a fun English tutor, prompting detailed opinions and storytelling.',
      badgeColor: idx < 6 ? '#6366F1' : '#0F766E',
    })
  ),
];

export const RAZ_LEVEL_MAP: Record<RazLevel, RazLevelSpec> = RAZ_LEVEL_SPECS.reduce(
  (acc, spec) => {
    acc[spec.level] = spec;
    return acc;
  },
  {} as Record<RazLevel, RazLevelSpec>
);

export function getNextRazLevel(level: RazLevel): RazLevel {
  const spec = RAZ_LEVEL_MAP[level];
  const next = RAZ_LEVEL_SPECS.find((item) => item.order === spec.order + 1);
  return next ? next.level : level;
}

export function getRazOrder(level: RazLevel): number {
  return RAZ_LEVEL_MAP[level]?.order ?? 0;
}
