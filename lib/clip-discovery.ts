
interface TranscriptWord {
  word: string;
  start: string | number;
  end: string | number;
  startSeconds?: number;
  endSeconds?: number;
}

interface ImportantMoment {
  start: number;
  end: number;
  title: string;
  reason: string;
  score: number;
  category: string;
}

interface ClipDiscoveryInput {
  importantMoments: ImportantMoment[];
  words: TranscriptWord[];
  duration: number;
  maxClips?: number;
}

interface DiscoveredClip extends ImportantMoment {
  clipId: string;
  duration: number;
  rank: number;
}

function toSeconds(value: string | number): number {
  const parsed =
    typeof value === "number" ? value : parseFloat(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

export function discoverClips({
  importantMoments,
  words,
  duration,
  maxClips = 10,
}: ClipDiscoveryInput) {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Invalid video duration.");
  }

  if (!Array.isArray(importantMoments)) {
    throw new Error("Important moments must be an array.");
  }

  if (!Array.isArray(words) || words.length === 0) {
    throw new Error("Word timestamps are required.");
  }

  const validWords = words
    .map((word) => ({
      start: toSeconds(word.startSeconds ?? word.start),
      end: toSeconds(word.endSeconds ?? word.end),
    }))
    .filter(
      (word) =>
        word.start >= 0 &&
        word.end > word.start &&
        word.end <= duration
    );

  const discoveredClips: DiscoveredClip[] = [];

  for (const moment of importantMoments) {
    const start = Number(moment.start);
    const end = Number(moment.end);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start ||
      end > duration
    ) {
      continue;
    }

    const startExists = validWords.some(
      (word) => Math.abs(word.start - start) < 0.01
    );

    const endExists = validWords.some(
      (word) => Math.abs(word.end - end) < 0.01
    );

    if (!startExists || !endExists) {
      continue;
    }

    discoveredClips.push({
      clipId: `clip-${discoveredClips.length + 1}`,
      start,
      end,
      duration: Number((end - start).toFixed(2)),
      title: moment.title || "Untitled Clip",
      reason: moment.reason || "",
      score: Math.min(10, Math.max(1, Number(moment.score) || 1)),
      category: moment.category || "General",
      rank: 0,
    });
  }

  // Highest-scoring clips first
  discoveredClips.sort((a, b) => b.score - a.score);

  const selectedClips = discoveredClips
    .slice(0, Math.max(0, Math.floor(maxClips)))
    .map((clip, index) => ({
      ...clip,
      rank: index + 1,
    }));

  return {
    totalDiscovered: discoveredClips.length,
    totalSelected: selectedClips.length,
    clips: selectedClips,
  };
}
