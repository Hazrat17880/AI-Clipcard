
import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ clipId: string }> }
) {
  try {
    const { clipId } = await context.params;
    console.log("DEBUG CLIP ID:", JSON.stringify(clipId));
console.log("DEBUG CLIP ID LENGTH:", clipId?.length);
    const projectId = request.nextUrl.searchParams.get("projectId");
    const download = request.nextUrl.searchParams.get("download") === "1";

    // Validate input
if (
  !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clipId)
) {      return NextResponse.json(
        { success: false, message: "Invalid clip ID" },
        { status: 400 }
      );
    }

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // Find clip inside the requested project
    const project = await Project.findById(projectId).select("generatedClips");

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

    const clip = project.generatedClips.find(
      (item: { clipId: string }) => item.clipId === clipId
    );

    if (!clip) {
      return NextResponse.json(
        { success: false, message: "Clip not found" },
        { status: 404 }
      );
    }

    // Resolve and validate storage path
    const generatedDir = path.resolve(
      process.cwd(),
      "storage",
      "generated-clips"
    );

    const filePath = path.resolve(
      generatedDir,
      `${clipId}.mp4`
    );

    if (!filePath.startsWith(generatedDir + path.sep)) {
      return NextResponse.json(
        { success: false, message: "Invalid file path" },
        { status: 400 }
      );
    }

    const fileStats = await stat(filePath);

    if (!fileStats.isFile()) {
      return NextResponse.json(
        { success: false, message: "Clip file not found" },
        { status: 404 }
      );
    }

    const fileSize = fileStats.size;
    const range = request.headers.get("range");

    const headers: Record<string, string> = {
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    };

    if (download) {
      headers["Content-Disposition"] =
        `attachment; filename="${path.basename(clip.fileName)}"`;
    }

    // Full file response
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

    // Range request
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
    console.error("Generated Clip Streaming Error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return NextResponse.json(
        { success: false, message: "Clip file not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to stream clip" },
      { status: 500 }
    );
  }
}
