
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { videoUrl, source } = body;

    if (!videoUrl || typeof videoUrl !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Video URL is required.",
        },
        { status: 400 }
      );
    }

    if (!source || typeof source !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Video source is required.",
        },
        { status: 400 }
      );
    }

    const supportedSources = [
      "youtube",
      "twitch",
      "kick",
      "direct",
    ];

    if (!supportedSources.includes(source)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported video source.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      status: "pending",
      source,
      videoUrl,
      message:
        "Transcript request received. Transcript provider integration is not configured yet.",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request body.",
      },
      { status: 400 }
    );
  }
}
