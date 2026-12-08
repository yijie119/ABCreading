import type { AdaptiveRecommendation, Book, BookProgress, ChildProfile } from '../types';
import { getNextRazLevel, getRazOrder, RAZ_LEVEL_MAP } from '../data/razLevels';

function computeBookScore(book: Book, profile: ChildProfile, progress?: BookProgress): number {
  let score = 0;

  // Interest overlap (highest personalization weight)
  const kidInterests = profile.interests.map((i) => i.toLowerCase());
  for (const tag of book.interests) {
    const lower = tag.toLowerCase();
    if (kidInterests.some((k) => k.includes(lower) || lower.includes(k.split(' ')[0]))) {
      score += 32;
    }
  }

  // Target kid affinity
  if (book.targetKid === profile.theme) {
    score += 20;
  }

  // RAZ level proximity
  const currentOrder = getRazOrder(profile.currentLevel);
  const targetOrder = getRazOrder(profile.targetLevel);
  const bookOrder = getRazOrder(book.level);

  if (bookOrder === currentOrder || bookOrder === targetOrder) {
    score += 36;
  } else if (Math.abs(bookOrder - currentOrder) === 1) {
    score += 18;
  } else {
    score -= Math.abs(bookOrder - currentOrder) * 10;
  }

  // Slight boost to unfinished books so kids discover new stories
  const completedCount = progress?.completedSteps.length ?? 0;
  if (completedCount === 0) score += 8;
  else if (completedCount < 5) score += 12; // Encourage finishing in-progress book
  else score -= 4;

  // Boost custom AI/PDF books the parent/child just added
  if (book.source !== 'builtin') {
    score += 14;
  }

  return score;
}

export function getAdaptiveRecommendation(
  profile: ChildProfile,
  allBooks: Book[],
  progressList: BookProgress[]
): AdaptiveRecommendation {
  const childProgressMap = new Map<string, BookProgress>();
  for (const p of progressList) {
    if (p.childId === profile.id) {
      childProgressMap.set(p.bookId, p);
    }
  }

  // Sort books by personalized relevance
  const recommendedBooks = [...allBooks].sort((a, b) => {
    const scoreA = computeBookScore(a, profile, childProgressMap.get(a.id));
    const scoreB = computeBookScore(b, profile, childProgressMap.get(b.id));
    return scoreB - scoreA;
  });

  // Evaluate level-up readiness at current or target level
  const currentOrder = getRazOrder(profile.currentLevel);
  const nextLevel = getNextRazLevel(
    getRazOrder(profile.targetLevel) > currentOrder ? profile.targetLevel : profile.currentLevel
  );

  let completedAtCurrent = 0;
  const accuracySamples: number[] = [];

  for (const book of allBooks) {
    const order = getRazOrder(book.level);
    if (order >= currentOrder && order <= getRazOrder(profile.targetLevel)) {
      const p = childProgressMap.get(book.id);
      if (p && p.completedSteps.length >= 3) {
        completedAtCurrent += 1;
      }
      if (p) {
        if (p.speakBestScore > 0) accuracySamples.push(p.speakBestScore);
        if (p.writeBestScore > 0) accuracySamples.push(p.writeBestScore);
        if (p.playBestScore > 0) accuracySamples.push(p.playBestScore);
      }
    }
  }

  const avgAccuracy =
    accuracySamples.length > 0
      ? Math.round(accuracySamples.reduce((a, b) => a + b, 0) / accuracySamples.length)
      : 0;

  const requiredBooks = 3;
  const eligible = completedAtCurrent >= requiredBooks && avgAccuracy >= 85;

  // Find a challenge book at the next level (or highest matching interest near next level)
  const challengeBook =
    allBooks.find(
      (b) =>
        b.level === nextLevel &&
        (b.targetKid === profile.theme ||
          b.interests.some((t) =>
            profile.interests.some((pi) => pi.toLowerCase().includes(t.split(' ')[0].toLowerCase()))
          ))
    ) ?? allBooks.find((b) => b.level === nextLevel);

  const baseRate = RAZ_LEVEL_MAP[profile.currentLevel]?.defaultSpeechRate ?? 0.85;
  const suggestedSpeechRate =
    avgAccuracy >= 90 ? Math.min(1.0, Number((baseRate + 0.05).toFixed(2))) : baseRate;

  return {
    recommendedBooks,
    levelUpCandidate: {
      eligible,
      nextLevel,
      completedAtCurrent,
      requiredBooks,
      avgAccuracy,
      challengeBook,
    },
    suggestedSpeechRate,
  };
}
