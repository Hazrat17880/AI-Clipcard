
import { gemini } from "@/lib/GemeniConnection";
interface TranscriptWord {
  word: string;
  start: string;
  end: string;
  startSeconds?: number;
  endSeconds?: number;
}

interface AnalyzeTranscriptInput {
  transcript: string;
  words: TranscriptWord[];
  duration: number;
}

interface ImportantMoment {
  start: number;
  end: number;
  title: string;
  reason: string;
  score: number;
  category: string;
}

function timestampToSeconds(value: string | number): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = parseFloat(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function cleanJson(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

export async function analyzeTranscript({
  transcript,
  words,
  duration,
}: AnalyzeTranscriptInput) {
  if (!transcript.trim()) {
    throw new Error("Transcript is empty.");
  }

  if (!words.length) {
    throw new Error("Word timestamps are missing.");
  }

  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Invalid video duration.");
  }

  // Normalize and validate word timestamps
  const validWords = words
    .map((word) => ({
      word: word.word,
      start: timestampToSeconds(
        word.startSeconds ?? word.start
      ),
      end: timestampToSeconds(
        word.endSeconds ?? word.end
      ),
    }))
    .filter(
      (word) =>
        word.word.trim().length > 0 &&
        word.start >= 0 &&
        word.end > word.start &&
        word.end <= duration
    )
    .sort((a, b) => a.start - b.start);

  if (!validWords.length) {
    throw new Error("No valid word timestamps found.");
  }

  const prompt = `
You are an expert AI video content analyst.

Analyze the transcript and find the best moments
that can become engaging short video clips.

VIDEO DURATION:
${duration} seconds

FULL TRANSCRIPT:
${transcript}

VALID WORD TIMESTAMPS:
${JSON.stringify(validWords)}

TASK:

1. Identify the main topic.
2. Write a concise summary.
3. Detect meaningful and interesting moments.
4. Find educational, emotional, informative,
   entertaining, or valuable content.
5. Suggest short video clips.
6. Give each clip a clear title.
7. Explain why each clip is interesting.
8. Give each clip a score from 1 to 10.
9. Identify the language used in the transcript.

TIMESTAMP RULES:

- Use only supplied word timestamps.
- Start must exactly match a word start.
- End must exactly match a word end.
- Never invent timestamps.
- Never create clips from empty transcript sections.
- Prefer clips between 15 and 60 seconds.
- For short videos, suggest shorter clips.
- Do not force clips if content is insufficient.
- Avoid unnecessary overlapping clips.
- Do not remove repeated words from the transcript.
- Focus on complete thoughts and meaningful context.

IMPORTANT:
If the transcript is too short or has insufficient
meaningful content, return an empty importantMoments array.

RETURN ONLY VALID JSON:

{
  "topic": "Main topic",
  "summary": "Short summary",
  "language": "Detected language",
  "importantMoments": [
    {
      "start": 0.5,
      "end": 25.5,
      "title": "Clip title",
      "reason": "Why this moment is valuable",
      "score": 9,
      "category": "Educational"
    }
  ]
}
`;

  let response;
let lastError: unknown;

for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    break;
  } catch (error) {
    lastError = error;

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error
        ? Number(error.status)
        : 0;

    if (status !== 503 && status !== 429) {
      throw error;
    }

    if (attempt === 3) {
      break;
    }

    console.log(
      `Gemini is busy. Retrying attempt ${attempt + 1}/3...`
    );

    await new Promise((resolve) =>
      setTimeout(resolve, attempt * 3000)
    );
  }
}

if (!response) {
  throw lastError instanceof Error
    ? lastError
    : new Error("Gemini analysis failed after 3 attempts.");
}

  const responseText = response.text?.trim();

  if (!responseText) {
    throw new Error("Gemini returned an empty analysis.");
  }

  let analysis: any;

  try {
    analysis = JSON.parse(cleanJson(responseText));
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  if (!Array.isArray(analysis.importantMoments)) {
    throw new Error("Invalid AI analysis response.");
  }

  // Validate every suggested clip against real word timestamps
  const validatedMoments: ImportantMoment[] = [];

  for (const moment of analysis.importantMoments) {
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

    const validStart = validWords.some(
      (word) => Math.abs(word.start - start) < 0.01
    );

    const validEnd = validWords.some(
      (word) => Math.abs(word.end - end) < 0.01
    );

    if (!validStart || !validEnd) {
      continue;
    }

    validatedMoments.push({
      start,
      end,
      title:
        typeof moment.title === "string"
          ? moment.title
          : "Untitled clip",
      reason:
        typeof moment.reason === "string"
          ? moment.reason
          : "",
      score: Math.min(
        10,
        Math.max(1, Number(moment.score) || 1)
      ),
      category:
        typeof moment.category === "string"
          ? moment.category
          : "General",
    });
  }

  return {
    topic:
      typeof analysis.topic === "string"
        ? analysis.topic
        : "Unknown topic",
    summary:
      typeof analysis.summary === "string"
        ? analysis.summary
        : "",
    language:
      typeof analysis.language === "string"
        ? analysis.language
        : "Unknown",
    importantMoments: validatedMoments,
  };
}
