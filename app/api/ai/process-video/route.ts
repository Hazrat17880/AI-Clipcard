
import { NextRequest, NextResponse } from "next/server";

import { transcribeAudio } from "@/lib/transcription";
import { analyzeTranscript } from "@/lib/transcript-analysis";
import { discoverClips } from "@/lib/clip-discovery";
import { access } from "fs/promises";
import path from "path";

export const runtime = "nodejs";

const ALLOWED_EXTENSIONS = [
  ".mp4",
  ".webm",
  ".mov",
  ".avi",
  ".mkv",
  ".mpeg",
  ".mpg",
];

async function getUploadedVideoPath(
  videoId: unknown
): Promise<string> {
  if (
    typeof videoId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(videoId)
  ) {
    throw new Error("Invalid videoId.");
  }

  const uploadDirectory = path.resolve(
    process.cwd(),
    "storage",
    "uploads"
  );

  for (const extension of ALLOWED_EXTENSIONS) {
    const videoPath = path.resolve(
      uploadDirectory,
      `${videoId}${extension}`
    );

    if (!videoPath.startsWith(uploadDirectory + path.sep)) {
      throw new Error("Invalid video path.");
    }

    try {
      await access(videoPath);
      return videoPath;
    } catch {
      // Try the next allowed extension.
    }
  }

  throw new Error("Uploaded video not found.");
}

type TranscriptionResult = Awaited<
  ReturnType<typeof transcribeAudio>
>;

type TranscriptionWord = TranscriptionResult["words"][number];

type TimelineSection = {
  chunkNumber: number;
  start: number;
  end: number;
  text: string;
  wordCount: number;
  words: TranscriptionWord[];
  importantMoments: Array<{
    start: number;
    end: number;
    script: string;
    reason: string;
    score: number | null;
  }>;
};

type ImportantMomentWithScript = {
  start: number;
  end: number;
  script: string;
  words: TranscriptionWord[];
  reason: string;
  score: number | null;
  category: string | null;
};

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown> = {};

    try {
      const parsedBody = await request.json();

      if (
        typeof parsedBody === "object" &&
        parsedBody !== null &&
        !Array.isArray(parsedBody)
      ) {
        body = parsedBody as Record<string, unknown>;
      }
    } catch {
      body = {};
    }

    const maxClips =
      typeof body.maxClips === "number"
        ? Math.min(20, Math.max(1, Math.floor(body.maxClips)))
        : 10;

        const videoId = body.videoId;

if (typeof videoId !== "string") {
  return NextResponse.json(
    {
      success: false,
      message: "videoId is required.",
    },
    { status: 400 }
  );
}

    // Step 1: Transcription
   // Step 1: Transcription
console.log("Step 1: Starting transcription...");

const videoPath = await getUploadedVideoPath(videoId);

console.log("Processing uploaded video:", videoId);

const transcription = await transcribeAudio(videoPath);

if (
  !transcription.transcript?.trim() ||
  !transcription.words?.length
) {
  throw new Error(
    "Transcription did not return sufficient text or timestamps."
  );
}


    console.log("Step 1: Transcription completed.");

    // Step 2: Create complete transcript chunks
    console.log("Step 2: Building complete transcript chunks...");

    const interval = 10;
    const timeline: TimelineSection[] = [];

    for (
      let start = 0;
      start < transcription.duration;
      start += interval
    ) {
      const end = Math.min(
        start + interval,
        transcription.duration
      );

      const sectionWords = transcription.words.filter(
        (word) =>
          word.startSeconds >= start &&
          word.startSeconds < end
      );

      const text = sectionWords
        .map((word) => word.word)
        .join(" ")
        .trim();

      timeline.push({
        chunkNumber: timeline.length + 1,
        start,
        end,
        text,
        wordCount: sectionWords.length,
        words: sectionWords,
        importantMoments: [],
      });
    }

    console.log(
      `Step 2: Created ${timeline.length} transcript chunks.`
    );

    // Step 3: Analyze complete transcript
    console.log("Step 3: Starting transcript analysis...");

    const analysis = await analyzeTranscript({
      transcript: transcription.transcript,
      words: transcription.words,
      duration: transcription.duration,
    });

    console.log("Step 3: Analysis completed.");

    // Step 4: Attach exact spoken script to important moments
    console.log("Step 4: Preparing important moments with scripts...");

    const importantMoments: ImportantMomentWithScript[] =
      analysis.importantMoments.map((moment) => {
        const momentStart =
          Number(moment.start ?? moment.startSeconds ?? 0);

        const momentEnd =
          Number(moment.end ?? moment.endSeconds ?? 0);

        const momentWords = transcription.words.filter(
          (word) =>
            word.startSeconds >= momentStart &&
            word.startSeconds < momentEnd
        );

        const script = momentWords
          .map((word) => word.word)
          .join(" ")
          .trim();

        return {
          start: momentStart,
          end: momentEnd,
          script,
          words: momentWords,
          reason: moment.reason ?? "",
          score:
            typeof moment.score === "number"
              ? moment.score
              : null,
          category: moment.category ?? null,
        };
      });

    // Step 5: Add important moments to their relevant chunks
    console.log("Step 5: Connecting moments with transcript chunks...");

    for (const chunk of timeline) {
      chunk.importantMoments = importantMoments
        .filter(
          (moment) =>
            moment.start < chunk.end &&
            moment.end > chunk.start
        )
        .map((moment) => ({
          start: moment.start,
          end: moment.end,
          script: moment.script,
          reason: moment.reason,
          score: moment.score,
        }));
    }

    // Step 6: Discover suggested clips
    console.log("Step 6: Discovering suggested clips...");

    const discovery = discoverClips({
      importantMoments: analysis.importantMoments,
      words: transcription.words,
      duration: transcription.duration,
      maxClips,
    });

    console.log("Step 6: Clip discovery completed.");

    // Step 7: Return complete results
    return NextResponse.json({
      success: true,
      message:
        "Complete transcript, transcript chunks, and important moments generated successfully.",

      transcription: {
        // Original complete A-Z transcript
        fullScript: transcription.transcript,

        languageCode: transcription.languageCode,

        languageVerification:
          transcription.languageVerification,

        duration: transcription.duration,

        // Complete transcript divided into 10-second chunks
        totalChunks: timeline.length,
        chunkDuration: interval,
        timeline,

        // Word-level timestamps
        words: transcription.words,

        // Original transcription segments
        segments: transcription.segments,

        timestampWarnings:
          transcription.timestampWarnings,

        mimeType: transcription.mimeType,
      },

      // Important moments with their exact spoken scripts
      importantMoments: {
        total: importantMoments.length,
        items: importantMoments,
      },

      // AI analysis result
      analysis,

      // Suggested clips (actual video generation is separate)
      discovery,

      generation: null,
    });
  } catch (error) {
    console.error("Video Processing Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Video processing failed.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error.",
      },
      { status: 500 }
    );
  }
}
