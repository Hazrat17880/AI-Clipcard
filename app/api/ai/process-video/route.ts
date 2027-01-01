
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { access } from "fs/promises";
import path from "path";

import { transcribeAudio } from "@/lib/transcription";
import { analyzeTranscript } from "@/lib/transcript-analysis";
import { discoverClips } from "@/lib/clip-discovery";
import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";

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
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov|avi|mkv|mpeg|mpg)$/i.test(videoId)
  ) {
    throw new Error("Invalid videoId.");
  }

  const uploadDirectory = path.resolve(
    process.cwd(),
    "storage",
    "uploads"
  );

  const videoPath = path.resolve(
    uploadDirectory,
    videoId
  );

  if (!videoPath.startsWith(uploadDirectory + path.sep)) {
    throw new Error("Invalid video path.");
  }

  try {
    await access(videoPath);
    return videoPath;
  } catch {
    throw new Error("Uploaded video not found.");
  }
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
  let projectId: string | undefined;

  try {
    // Step 0: Read request body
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
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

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

    if (
      typeof body.projectId !== "string" ||
      !mongoose.Types.ObjectId.isValid(body.projectId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid projectId is required.",
        },
        { status: 400 }
      );
    }

    projectId = body.projectId;

    const maxClips =
      typeof body.maxClips === "number" &&
      Number.isFinite(body.maxClips)
        ? Math.min(20, Math.max(1, Math.floor(body.maxClips)))
        : 10;

    // Step 1: Find project in MongoDB
    console.log("Step 0: Connecting to MongoDB...");

    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found.",
        },
        { status: 404 }
      );
    }

    if (
      project.sourceType !== "upload" ||
      project.source.videoId !== videoId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Video does not belong to this project.",
        },
        { status: 403 }
      );
    }

    // Step 2: Update processing status
    project.status = "Processing";
    await project.save();

    console.log("Project status updated to Processing.");

    // Step 3: Transcription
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

    // Step 4: Create 10-second transcript chunks
    console.log("Step 2: Building transcript chunks...");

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

    // Step 5: Analyze complete transcript
    console.log("Step 3: Starting transcript analysis...");

    const analysis = await analyzeTranscript({
      transcript: transcription.transcript,
      words: transcription.words,
      duration: transcription.duration,
    });

    console.log("Step 3: Analysis completed.");

    // Step 6: Attach exact spoken scripts to important moments
    console.log("Step 4: Preparing important moments...");

    const importantMoments: ImportantMomentWithScript[] =
      analysis.importantMoments.map((moment) => {
        const momentStart = Number(
          moment.start ?? moment.startSeconds ?? 0
        );

        const momentEnd = Number(
          moment.end ?? moment.endSeconds ?? 0
        );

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

    // Step 7: Connect important moments with timeline chunks
    console.log("Step 5: Connecting moments with chunks...");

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

    // Step 8: Discover suggested clips
    console.log("Step 6: Discovering suggested clips...");

    const discovery = discoverClips({
      importantMoments: analysis.importantMoments,
      words: transcription.words,
      duration: transcription.duration,
      maxClips,
    });

    console.log("Step 6: Clip discovery completed.");

    // Step 9: Save AI analysis to MongoDB
    console.log("Step 7: Saving AI analysis to MongoDB...");

    project.aiAnalysis = {
      fullScript: transcription.transcript,
      languageCode: transcription.languageCode,
      languageVerification: transcription.languageVerification,
      duration: transcription.duration,
      totalChunks: timeline.length,
      chunkDuration: interval,
      timeline,
      words: transcription.words,
      segments: transcription.segments,
      timestampWarnings: transcription.timestampWarnings,
      mimeType: transcription.mimeType,

      importantMoments: {
        total: importantMoments.length,
        items: importantMoments,
      },

      analysis,
      discovery,

      analyzedAt: new Date(),
    };

    project.status = "Completed";

    // Keep existing clips count until actual clips are generated.
    await project.save();

    console.log("AI analysis successfully saved to MongoDB.");

    // Step 10: Return results
    return NextResponse.json(
      {
        success: true,
        message:
          "Complete transcript and AI analysis saved successfully.",

        projectId: project.id,

        transcription: {
          // fullScript: transcription.transcript,
          // languageCode: transcription.languageCode,
          // languageVerification:
            // transcription.languageVerification,
          // duration: transcription.duration,
          // totalChunks: timeline.length,
          // chunkDuration: interval,
          timeline,
          // words: transcription.words,
          segments: transcription.segments,
          timestampWarnings:
            transcription.timestampWarnings,
          mimeType: transcription.mimeType,
        },

        importantMoments: {
          // total: importantMoments.length,
          // items: importantMoments,
        },

        analysis,
        discovery,

        generation: null,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Video Processing Error:", error);

    // Mark project as failed if processing fails.
    try {
      if (projectId) {
        await connectDB();

        await Project.findByIdAndUpdate(projectId, {
          $set: {
            status: "Failed",
          },
        });
      }
    } catch (statusError) {
      console.error(
        "Failed to update project status:",
        statusError
      );
    }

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
