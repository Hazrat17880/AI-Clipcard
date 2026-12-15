
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import fs from "node:fs/promises";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";
import { downloadVideo } from "@/lib/video/download";
import { getVideoMetadata } from "@/lib/video/metaData";

export const runtime = "nodejs";
export const maxDuration = 600;

export async function POST(request: NextRequest) {
  let projectId: string | null = null;
  let projectCreated = false;

  try {
    const body = await request.json();

    const videoUrl = body.url?.trim();
    const title = body.title?.trim();

    if (!videoUrl) {
      return NextResponse.json(
        { success: false, message: "Video URL is required." },
        { status: 400 }
      );
    }

    const parsedUrl = new URL(videoUrl);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { success: false, message: "Invalid video URL." },
        { status: 400 }
      );
    }

    // This import endpoint currently supports direct video URLs.
    // YouTube watch URLs need a separate authorized import workflow.
    if (
      parsedUrl.hostname === "youtube.com" ||
      parsedUrl.hostname.endsWith(".youtube.com") ||
      parsedUrl.hostname === "youtu.be"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "YouTube preview is supported, but direct video import requires an authorized video source or an uploaded original file.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    projectId = new mongoose.Types.ObjectId().toString();

    await Project.create({
      _id: projectId,
      title: title || "Untitled Video",
      source: "direct",
      originalUrl: videoUrl,
      status: "importing",
    });

    projectCreated = true;

    // Download the actual video to local storage.
    const downloaded = await downloadVideo(
      videoUrl,
      projectId
    );

    // Extract actual video information using FFprobe.
    const metadata = await getVideoMetadata(
      downloaded.filePath
    );

    const project = await Project.findByIdAndUpdate(
      projectId,
      {
        $set: {
          title: title || "Imported Video",
          video: {
            fileName: downloaded.fileName,
            storagePath: downloaded.storagePath,
            mimeType: downloaded.mimeType,
            size: downloaded.size,
            duration: metadata.duration,
            width: metadata.width,
            height: metadata.height,
            format: metadata.format,
          },
          status: "ready",
          errorMessage: "",
        },
      },
      { new: true }
    ).select("-__v");

    return NextResponse.json({
      success: true,
      message: "Video imported successfully.",
      project,
      projectId,
    });
  } catch (error) {
    console.error("VIDEO IMPORT ERROR:", error);

    if (projectId && projectCreated) {
      await connectDB().catch(() => null);

      await Project.findByIdAndUpdate(projectId, {
        $set: {
          status: "failed",
          errorMessage:
            error instanceof Error
              ? error.message
              : "Video import failed.",
        },
      }).catch(() => null);

      await fs.rm(
        `storage/videos/${projectId}`,
        { recursive: true, force: true }
      ).catch(() => null);
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to import video.",
      },
      { status: 500 }
    );
  }
}
