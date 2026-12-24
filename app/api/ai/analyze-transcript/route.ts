
import { NextRequest, NextResponse } from "next/server";
import { analyzeTranscript } from "@/lib/transcript-analysis";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { transcript, words, duration } = body;

    if (
      typeof transcript !== "string" ||
      !transcript.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Transcript is required.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(words) || words.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Word timestamps are required.",
        },
        { status: 400 }
      );
    }

    if (
      typeof duration !== "number" ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid video duration is required.",
        },
        { status: 400 }
      );
    }

    const analysis = await analyzeTranscript({
      transcript,
      words,
      duration,
    });

    return NextResponse.json({
      success: true,
      message: "Transcript analysis completed.",
      analysis,
    });
  } catch (error) {
    console.error("Transcript Analysis Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Transcript analysis failed.",
      },
      { status: 500 }
    );
  }
}
