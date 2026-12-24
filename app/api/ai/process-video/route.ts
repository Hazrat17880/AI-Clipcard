
import { NextRequest, NextResponse } from "next/server";

import { transcribeAudio } from "@/lib/transcription";
import { analyzeTranscript } from "@/lib/transcript-analysis";
import { discoverClips } from "@/lib/clip-discovery";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // Step 1: Read request settings
    let body = {};

    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const maxClips =
      typeof body === "object" &&
      body !== null &&
      "maxClips" in body &&
      typeof body.maxClips === "number"
        ? body.maxClips
        : 10;

    // Step 2: Transcribe audio
    console.log("Step 1: Starting audio transcription...");

    const transcription = await transcribeAudio();

    if (
      !transcription.transcript?.trim() ||
      !transcription.words?.length
    ) {
      throw new Error(
        "Transcription did not return sufficient text or timestamps."
      );
    }

    console.log("Step 1: Transcription completed.");

    // Step 3: Analyze transcript
    console.log("Step 2: Starting transcript analysis...");

    const analysis = await analyzeTranscript({
      transcript: transcription.transcript,
      words: transcription.words,
      duration: transcription.duration,
    });

    console.log("Step 2: Transcript analysis completed.");

    // Step 4: Discover clips
    console.log("Step 3: Starting AI clip discovery...");

    const discovery = discoverClips({
      importantMoments: analysis.importantMoments,
      words: transcription.words,
      duration: transcription.duration,
      maxClips,
    });

    console.log("Step 3: AI clip discovery completed.");

    // Step 5: Return complete result
    return NextResponse.json({
      success: true,
      message: "Video processing completed successfully.",

      transcription: {
        transcript: transcription.transcript,
        languageCode: transcription.languageCode,
        languageVerification:
          transcription.languageVerification,
        duration: transcription.duration,
        words: transcription.words,
        segments: transcription.segments,
        timestampWarnings:
          transcription.timestampWarnings,
        mimeType: transcription.mimeType,
      },

      analysis,

      discovery,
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
