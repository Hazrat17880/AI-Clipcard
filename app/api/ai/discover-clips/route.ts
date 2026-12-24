
import { NextRequest, NextResponse } from "next/server";
import { discoverClips } from "@/lib/clip-discovery";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { importantMoments, words, duration, maxClips } = body;

    if (!Array.isArray(importantMoments)) {
      return NextResponse.json(
        {
          success: false,
          message: "Important moments must be an array.",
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

    const result = discoverClips({
      importantMoments,
      words,
      duration,
      maxClips,
    });

    return NextResponse.json({
      success: true,
      message: "AI clip discovery completed.",
      result,
    });
  } catch (error) {
    console.error("Clip Discovery Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "AI clip discovery failed.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error.",
      },
      { status: 500 }
    );
  }
}
