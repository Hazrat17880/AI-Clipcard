
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";
import { getVideoMetadata } from "@/lib/video/metaData";

export const runtime = "nodejs";
export const maxDuration = 600;

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB

const ALLOWED_EXTENSIONS = [
  ".mp4",
  ".mov",
  ".webm",
  ".mkv",
  ".mpeg",
  ".mpg",
];

export async function POST(request: NextRequest) {
  let projectId: string | null = null;
  let videoDirectory = "";

  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const title = formData.get("title");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a video file." },
        { status: 400 }
      );
    }

    if (!file.size || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Video size must be between 1 byte and 500 MB.",
        },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return NextResponse.json(
        {
          success: false,
          message: "Supported formats: MP4, MOV, WebM, MKV and MPEG.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    projectId = new mongoose.Types.ObjectId().toString();

    videoDirectory = path.join(
      process.cwd(),
      "storage",
      "videos",
      projectId
    );

    await fs.mkdir(videoDirectory, { recursive: true });

    const fileName = `original${extension}`;
    const filePath = path.join(videoDirectory, fileName);

    await pipeline(
      Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream),
      await fs.open(filePath, "w").then((handle) => {
        return handle.createWriteStream();
      })
    );

    const metadata = await getVideoMetadata(filePath);

    const project = await Project.create({
      _id: projectId,
      title:
        typeof title === "string" && title.trim()
          ? title.trim()
          : file.name,
      source: "upload",
      originalUrl: "",
      status: "ready",
      video: {
        fileName,
        storagePath: path.relative(process.cwd(), filePath),
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        duration: metadata.duration,
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Video uploaded successfully.",
      projectId,
      project,
    });
  } catch (error) {
    console.error("VIDEO UPLOAD ERROR:", error);

    if (videoDirectory) {
      await fs.rm(videoDirectory, {
        recursive: true,
        force: true,
      }).catch(() => null);
    }

    if (projectId) {
      await connectDB().catch(() => null);

      await Project.findByIdAndDelete(projectId).catch(() => null);
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload video.",
      },
      { status: 500 }
    );
  }
}
