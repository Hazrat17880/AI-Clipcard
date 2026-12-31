
import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska",
  ".mpeg": "video/mpeg",
  ".mpg": "video/mpeg",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ videoId: string }> }
) {
  try {
    const { videoId } = await context.params;

    // Validate filename
    if (
      !/^[a-f0-9-]{36}\.(mp4|webm|mov|avi|mkv|mpeg|mpg)$/i.test(
        videoId
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid video ID" },
        { status: 400 }
      );
    }

    const extension = path.extname(videoId).toLowerCase();

    const filePath = path.join(
      process.cwd(),
      "storage",
      "uploads",
      videoId
    );

    const fileStats = await stat(filePath);

    if (!fileStats.isFile()) {
      return NextResponse.json(
        { success: false, message: "Video not found" },
        { status: 404 }
      );
    }

    const fileSize = fileStats.size;
    const range = request.headers.get("range");

    const headers = {
      "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    };

    // Full video response
    if (!range) {
      const stream = createReadStream(filePath);

      return new NextResponse(
        Readable.toWeb(stream) as ReadableStream,
        {
          status: 200,
          headers: {
            ...headers,
            "Content-Length": String(fileSize),
          },
        }
      );
    }

    // Partial video response
    const match = range.match(/^bytes=(\d*)-(\d*)$/);

    if (!match) {
      return new NextResponse(null, {
        status: 416,
        headers: {
          ...headers,
          "Content-Range": `bytes */${fileSize}`,
        },
      });
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2]
      ? Number(match[2])
      : fileSize - 1;

    if (
      start >= fileSize ||
      end < start ||
      end >= fileSize
    ) {
      return new NextResponse(null, {
        status: 416,
        headers: {
          ...headers,
          "Content-Range": `bytes */${fileSize}`,
        },
      });
    }

    const stream = createReadStream(filePath, { start, end });

    return new NextResponse(
      Readable.toWeb(stream) as ReadableStream,
      {
        status: 206,
        headers: {
          ...headers,
          "Content-Length": String(end - start + 1),
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        },
      }
    );
  } catch (error) {
    console.error("Video Streaming Error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return NextResponse.json(
        { success: false, message: "Video file not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to stream video",
      },
      { status: 500 }
    );
  }
}
