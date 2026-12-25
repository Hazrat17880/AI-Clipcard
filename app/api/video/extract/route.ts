
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { extractVideoClip } from "@/lib/ffmpeg";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const start = Number(body.start);
    const end = Number(body.end);

    const clipId =
      typeof body.clipId === "string" ? body.clipId : "test-clip";

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid clip timestamps.",
        },
        { status: 400 }
      );
    }

    const inputPath = path.join(
      process.cwd(),
      "storage",
      "test-video",
      "sample.mp4"
    );

    const result = await extractVideoClip({
      inputPath,
      start,
      end,
      clipId,
    });

    return NextResponse.json({
      success: true,
      message: "Video clip extracted successfully.",
      clip: {
        clipId: result.clipId,
        start,
        end,
        duration: result.duration,
        outputPath: result.outputPath,
        fileName: `${result.clipId}.mp4`,
      },
    });
  } catch (error) {
    console.error("Video Clip Extraction Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Video clip extraction failed.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown extraction error.",
      },
      { status: 500 }
    );
  }
}
