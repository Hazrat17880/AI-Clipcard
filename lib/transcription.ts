
import { GoogleGenAI } from "@google/genai";
import { readFile } from "fs/promises";
import path from "path";

const apiKey = process.env.GOOGLE_STUDIO_API_KEY;

if (!apiKey) {
  throw new Error("GOOGLE_STUDIO_API_KEY is missing.");
}

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    apiVersion: "v1beta",
  },
});

const TRANSCRIPTION_MODEL = "gemini-3.5-transcribe";
const VERIFICATION_MODEL = "gemini-3.5-flash-lite";
const SEGMENT_DURATION = 10;

function parseTimestamp(value: string | number | undefined): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case ".mp3": return "audio/mpeg";
    case ".wav": return "audio/wav";
    case ".m4a": return "audio/mp4";
    case ".aac": return "audio/aac";
    case ".ogg": return "audio/ogg";
    case ".webm": return "audio/webm";
    case ".mp4": return "video/mp4";
    case ".flac": return "audio/flac";
    default: return "audio/mpeg";
  }
}

function cleanJsonResponse(text: string): string {
  return text
    .split("```json").join("")
    .split("```").join("")
    .trim();
}

async function verifyAudioLanguage(
  audioBase64: string,
  mimeType: string,
  transcript: string
) {
  try {
    const prompt = `
Listen to the supplied audio carefully.

Identify the actual spoken or sung language.
Do not blindly trust the transcript.
Distinguish Urdu from Hindi.
Identify the language and its script separately.
If multiple languages are present, identify them.
If unclear, say so instead of guessing.

Transcript:
${transcript}

Return ONLY valid JSON:
{
  "language": "English",
  "languageCode": "en",
  "script": "Latin",
  "confidence": "high",
  "reason": "Brief explanation",
  "otherLanguages": []
}
`;

    const response = await ai.models.generateContent({
      model: VERIFICATION_MODEL,
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType,
            data: audioBase64,
          },
        },
      ],
    });

    const resultText = response.text?.trim();

    if (!resultText) {
      throw new Error("Language verification returned an empty response.");
    }

    const parsed = JSON.parse(cleanJsonResponse(resultText));

    return {
      status: "success" as const,
      language: parsed.language ?? null,
      languageCode: parsed.languageCode ?? null,
      script: parsed.script ?? null,
      confidence: parsed.confidence ?? "unknown",
      reason: parsed.reason ?? "",
      otherLanguages: Array.isArray(parsed.otherLanguages)
        ? parsed.otherLanguages
        : [],
    };
  } catch (error) {
    console.error("Language Verification Error:", error);

    return {
      status: "failed" as const,
      language: null,
      languageCode: null,
      script: null,
      confidence: "unknown",
      reason: "Language verification is temporarily unavailable.",
      otherLanguages: [] as string[],
    };
  }
}

export async function transcribeAudio() {
  const audioPath = path.join(
    process.cwd(),
    "storage",
    "test-audio",
    "sample.mp3"
  );

  let audioBuffer: Buffer;

  try {
    audioBuffer = await readFile(audioPath);
  } catch {
    throw new Error(`Audio file not found: ${audioPath}`);
  }

  const audioBase64 = audioBuffer.toString("base64");
  const mimeType = getMimeType(audioPath);

  // Main transcription request
  const response = await ai.models.generateContent({
    model: TRANSCRIPTION_MODEL,
    contents: [
      {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      },
    ],
    config: {
      audioTranscriptionConfig: {
        mode: "VERBATIM",
        wordTimestamp: true,
      },
    },
  });

  const parts: any[] =
    (response as any).candidates?.[0]?.content?.parts ??
    (response as any).parts ??
    [];

  let transcript = "";
  let detectedLanguageCode: string | null = null;

  const words: any[] = [];

  for (const part of parts) {
    const audioTranscription = part.audioTranscription;

    if (audioTranscription) {
      if (audioTranscription.text) {
        transcript += audioTranscription.text + " ";
      }

      if (audioTranscription.languageCode) {
        detectedLanguageCode = audioTranscription.languageCode;
      }

      for (const item of audioTranscription.words ?? []) {
        const startSeconds = parseTimestamp(item.startOffset);
        const endSeconds = parseTimestamp(item.endOffset);

        words.push({
          word: item.word ?? "",
          start: item.startOffset ?? 0,
          end: item.endOffset ?? 0,
          startSeconds,
          endSeconds,
          durationSeconds: Math.max(0, endSeconds - startSeconds),
        });
      }
    }

    if (part.text && !transcript) {
      transcript += part.text;
    }
  }

  transcript = transcript.trim();

  if (!transcript && words.length === 0) {
    throw new Error("No transcription was returned by the AI model.");
  }

  // Sort words by original audio timestamp
  words.sort((a, b) => a.startSeconds - b.startSeconds);

  // Duration from the last recognized word
  const duration = words.reduce(
    (max, word) => Math.max(max, word.endSeconds),
    0
  );

  const languageVerification = await verifyAudioLanguage(
    audioBase64,
    mimeType,
    transcript
  );

  const timestampWarnings = words
    .filter((word) =>
      word.durationSeconds > 3 ||
      word.durationSeconds <= 0 ||
      word.endSeconds < word.startSeconds
    )
    .map((word) => ({
      word: word.word,
      start: word.start,
      end: word.end,
      durationSeconds: word.durationSeconds,
      issue: "Check this word's timestamp against the original audio.",
    }));

  // Create 10-second transcript intervals
  const segments: Array<{
    start: number;
    end: number;
    text: string;
    wordCount: number;
    words: any[];
  }> = [];

  if (duration > 0) {
    for (
      let start = 0;
      start < duration;
      start += SEGMENT_DURATION
    ) {
      const end = Math.min(start + SEGMENT_DURATION, duration);

      const segmentWords = words.filter(
        (word) =>
          word.startSeconds >= start &&
          word.startSeconds < end
      );

      segments.push({
        start,
        end,
        text: segmentWords.map((word) => word.word).join(" "),
        wordCount: segmentWords.length,
        words: segmentWords,
      });
    }
  }

  return {
    transcript,
    languageCode: detectedLanguageCode,
    languageVerification,
    duration,
    words,
    segments,
    timestampWarnings,
    mimeType,
  };
}
