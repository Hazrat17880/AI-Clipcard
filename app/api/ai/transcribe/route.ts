
import { NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/transcription";

export const runtime = "nodejs";

export async function POST() {
  try {
    const result = await transcribeAudio();

    return NextResponse.json({
      success: true,
      message: "Audio transcription completed.",

      transcript: result.transcript,
      languageCode: result.languageCode,
      languageVerification: result.languageVerification,

      duration: result.duration,
      segments: result.segments,
      words: result.words,

      timestampWarnings: result.timestampWarnings,
      mimeType: result.mimeType,
    });
  } catch (error) {
    console.error("Transcription Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Audio transcription failed.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown transcription error.",
      },
      { status: 500 }
    );
  }
}
