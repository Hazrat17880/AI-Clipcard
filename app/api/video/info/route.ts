
import { NextResponse } from "next/server";
import path from "path";
import { getVideoInfo } from "@/lib/ffmpeg";

export const runtime = "nodejs";

export async function GET() {
  try {
    const videoPath = path.join(
      process.cwd(),
      "storage",
      "test-video",
      "sample.mp4"
    );

    const videoInfo = await getVideoInfo(videoPath);

    return NextResponse.json({
      success: true,
      message: "Video information retrieved successfully.",
      video: {
        fileName: "sample.mp4",
        duration: videoInfo.duration,
        width: videoInfo.width,
        height: videoInfo.height,
        format: videoInfo.format,
      },
    });
  } catch (error) {
    console.error("Video Information Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve video information.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error.",
      },
      { status: 500 }
    );
  }
}
