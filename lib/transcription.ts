
import { GoogleGenAI } from "@google/genai";
import { readFile, mkdir, rm } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import { randomUUID } from "crypto";
import { getVideoInfo } from "@/lib/ffmpeg";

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

// const TRANSCRIPTION_MODEL = "gemini-3.5-transcribe";
const TRANSCRIPTION_MODEL = "gemini-transcribe-1";
const VERIFICATION_MODEL = "gemini-3.5-flash-lite";

const CHUNK_DURATION = 30;
const SEGMENT_DURATION = 10;

// Gemini free-tier rate limit ke liye gap
const REQUEST_INTERVAL = 25_000;

// Retry settings
const MAX_RETRIES = 5;
const DEFAULT_RETRY_DELAY = 40_000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Error se Gemini ka suggested retry time nikalna
function getRetryDelay(error: unknown): number {
  const errorText =
    error instanceof Error
      ? error.message
      : JSON.stringify(error);

  const match = errorText.match(
    /retry in ([\d.]+)s/i
  );

  if (match) {
    return Math.ceil(Number(match[1]) * 1000) + 2000;
  }

  const jsonMatch = errorText.match(
    /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i
  );

  if (jsonMatch) {
    return Math.ceil(Number(jsonMatch[1]) * 1000) + 2000;
  }

  return DEFAULT_RETRY_DELAY;
}

// Gemini API request with automatic retry
async function generateContentWithRetry(
  request: () => Promise<any>,
  label: string
): Promise<any> {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await request();
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : JSON.stringify(error);

      const isRateLimit =
        errorText.includes("429") ||
        errorText.includes("RESOURCE_EXHAUSTED") ||
        errorText.toLowerCase().includes("quota");

      if (!isRateLimit || attempt === MAX_RETRIES) {
        throw error;
      }

      const delay = getRetryDelay(error);

      console.warn(
        `${label}: Rate limit reached. Retry ${attempt}/${MAX_RETRIES}. Waiting ${Math.ceil(delay / 1000)} seconds...`
      );

      await sleep(delay);
    }
  }

  throw new Error(`${label}: Maximum retries exceeded.`);
}

function parseTimestamp(
  value: string | number | undefined
): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function cleanJsonResponse(text: string): string {
  return text
    .split("```json").join("")
    .split("```").join("")
    .trim();
}

function getExecutablePath(variable: string): string {
  const executablePath = process.env[variable];

  if (!executablePath) {
    throw new Error(`${variable} is missing in .env.local`);
  }

  return executablePath;
}

// Run FFmpeg command
function runFFmpeg(args: string[]): Promise<void> {
  const ffmpegPath = getExecutablePath("FFMPEG_PATH");

  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, {
      windowsHide: true,
      shell: false,
    });

    let stderr = "";

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("error", reject);

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(`FFmpeg failed: ${stderr.slice(-3000)}`)
        );
      }
    });
  });
}

// Extract one audio chunk from original video
async function extractAudioChunk(
  videoPath: string,
  outputPath: string,
  start: number,
  duration: number
): Promise<void> {
  await runFFmpeg([
    "-y",
    "-i",
    videoPath,
    "-ss",
    start.toFixed(3),
    "-t",
    duration.toFixed(3),
    "-map",
    "0:a:0",
    "-vn",
    "-ac",
    "1",
    "-ar",
    "16000",
    "-b:a",
    "128k",
    outputPath,
  ]);
}

// Verify audio language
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
  "language": "Pashto",
  "languageCode": "ps",
  "script": "Arabic",
  "confidence": "high",
  "reason": "Brief explanation",
  "otherLanguages": []
}
`;

    const response = await generateContentWithRetry(
      () =>
        ai.models.generateContent({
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
        }),
      "Language verification"
    );

    const resultText = response.text?.trim();

    if (!resultText) {
      throw new Error(
        "Language verification returned an empty response."
      );
    }

    const parsed = JSON.parse(
      cleanJsonResponse(resultText)
    );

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

// Transcribe one audio chunk
async function transcribeChunk(
  audioBase64: string,
  mimeType: string,
  chunkStart: number,
  videoDuration: number
) {
  const response = await generateContentWithRetry(
    () =>
      ai.models.generateContent({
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
      }),
    `Transcription at ${chunkStart}s`
  );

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
        detectedLanguageCode =
          audioTranscription.languageCode;
      }

      for (const item of audioTranscription.words ?? []) {
        const localStart = parseTimestamp(item.startOffset);
        const localEnd = parseTimestamp(item.endOffset);

        const startSeconds = Number(
          (chunkStart + localStart).toFixed(3)
        );

        const endSeconds = Number(
          Math.min(
            videoDuration,
            chunkStart + localEnd
          ).toFixed(3)
        );

        words.push({
          word: item.word ?? "",
          start: `${startSeconds.toFixed(3)}s`,
          end: `${endSeconds.toFixed(3)}s`,
          startSeconds,
          endSeconds,
          durationSeconds: Math.max(
            0,
            endSeconds - startSeconds
          ),
        });
      }
    }

    if (part.text && !transcript) {
      transcript += part.text;
    }
  }

  return {
    transcript: transcript.trim(),
    languageCode: detectedLanguageCode,
    words,
  };
}

// Main transcription function
export async function transcribeAudio(videoPath: string) {

  const tempDirectory = path.join(
    process.cwd(),
    "storage",
    "temp-audio"
  );

  await mkdir(tempDirectory, { recursive: true });

  const temporaryFiles: string[] = [];

  try {
    // Get original video duration
    const videoInfo = await getVideoInfo(videoPath);
    const duration = videoInfo.duration;

    const allWords: any[] = [];
    const transcripts: string[] = [];

    let detectedLanguageCode: string | null = null;

    let firstChunkBase64 = "";
    let firstChunkTranscript = "";

    let chunkNumber = 0;

    // Process video in 30-second chunks
    for (
      let start = 0;
      start < duration;
      start += CHUNK_DURATION
    ) {
      chunkNumber++;

      const chunkDuration = Math.min(
        CHUNK_DURATION,
        duration - start
      );

      const audioPath = path.join(
        tempDirectory,
        `${randomUUID()}.mp3`
      );

      temporaryFiles.push(audioPath);

      console.log(
        `Processing chunk ${chunkNumber}: ${start.toFixed(2)}s - ${(start + chunkDuration).toFixed(2)}s`
      );

      // Extract audio chunk
      await extractAudioChunk(
        videoPath,
        audioPath,
        start,
        chunkDuration
      );

      const audioBuffer = await readFile(audioPath);
      const audioBase64 = audioBuffer.toString("base64");
      const mimeType = "audio/mpeg";

      // Save first chunk for language verification
      if (chunkNumber === 1) {
        firstChunkBase64 = audioBase64;
      }

      // Wait between transcription API requests
      if (chunkNumber > 1) {
        console.log(
          `Waiting ${REQUEST_INTERVAL / 1000} seconds before next transcription request...`
        );

        await sleep(REQUEST_INTERVAL);
      }

      // Transcribe current chunk
      const result = await transcribeChunk(
        audioBase64,
        mimeType,
        start,
        duration
      );

      if (result.transcript) {
        transcripts.push(result.transcript);
      }

      if (!detectedLanguageCode && result.languageCode) {
        detectedLanguageCode = result.languageCode;
      }

      if (chunkNumber === 1) {
        firstChunkTranscript = result.transcript;
      }

      allWords.push(...result.words);

      console.log(
        `Chunk ${chunkNumber} completed. Words: ${result.words.length}`
      );
    }

    const transcript = transcripts.join(" ").trim();

    // Sort words by original video timeline
    allWords.sort(
      (a, b) => a.startSeconds - b.startSeconds
    );

    if (!transcript && allWords.length === 0) {
      throw new Error(
        "No transcription was returned by the AI model."
      );
    }

    // Verify language using first audio chunk
    const languageVerification = await verifyAudioLanguage(
      firstChunkBase64,
      "audio/mpeg",
      firstChunkTranscript
    );

    // Check timestamp warnings
    const timestampWarnings = allWords
      .filter(
        (word) =>
          word.durationSeconds > 3 ||
          word.durationSeconds <= 0 ||
          word.endSeconds < word.startSeconds ||
          word.endSeconds > duration
      )
      .map((word) => ({
        word: word.word,
        start: word.start,
        end: word.end,
        durationSeconds: word.durationSeconds,
        issue:
          "Check this word's timestamp against the original video.",
      }));

    // Create 10-second transcript intervals
    const segments: Array<{
      start: number;
      end: number;
      text: string;
      wordCount: number;
      words: any[];
    }> = [];

    for (
      let start = 0;
      start < duration;
      start += SEGMENT_DURATION
    ) {
      const end = Math.min(
        start + SEGMENT_DURATION,
        duration
      );

      const segmentWords = allWords.filter(
        (word) =>
          word.startSeconds >= start &&
          word.startSeconds < end
      );

      segments.push({
        start,
        end,
        text: segmentWords
          .map((word) => word.word)
          .join(" "),
        wordCount: segmentWords.length,
        words: segmentWords,
      });
    }

    return {
      transcript,
      languageCode:
        detectedLanguageCode ??
        languageVerification.languageCode,
      languageVerification,
      duration,
      words: allWords,
      segments,
      timestampWarnings,
      mimeType: "audio/mpeg",
    };
  } finally {
    // Delete temporary audio files
    await Promise.all(
      temporaryFiles.map((file) =>
        rm(file, { force: true }).catch((error) => {
          console.error(
            "Temporary audio cleanup failed:",
            error
          );
        })
      )
    );

    console.log("Temporary audio cleanup completed.");
  }
}
