
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { access, stat, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";
import { extractVideoClip } from "@/lib/ffmpeg";

export const runtime = "nodejs";

const VIDEO_ID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov|avi|mkv|mpeg|mpg)$/i;

async function getUploadedVideoPath(videoId: string) {
  if (!VIDEO_ID_REGEX.test(videoId)) {
    throw new Error("Invalid video ID.");
  }

  const uploadDirectory = path.resolve(
    process.cwd(),
    "storage",
    "uploads"
  );

  const videoPath = path.resolve(uploadDirectory, videoId);

  if (!videoPath.startsWith(uploadDirectory + path.sep)) {
    throw new Error("Invalid video path.");
  }

  await access(videoPath);

  return videoPath;
}

export async function POST(request: NextRequest) {
  let generatedOutputPath: string | undefined;

  try {
    const body = await request.json();

    const { projectId, selectedChunks } = body;

    // Validate project ID
    if (
      typeof projectId !== "string" ||
      !mongoose.Types.ObjectId.isValid(projectId)
    ) {
      return NextResponse.json(
        { success: false, message: "Valid projectId is required." },
        { status: 400 }
      );
    }

    // Validate selected chunks
    if (
      !Array.isArray(selectedChunks) ||
      selectedChunks.length === 0 ||
      selectedChunks.length > 20 ||
      !selectedChunks.every(
        (number: unknown) =>
          Number.isInteger(number) && Number(number) > 0
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Select between 1 and 20 valid transcript chunks.",
        },
        { status: 400 }
      );
    }

    const uniqueChunks = [...new Set(selectedChunks)];

    if (uniqueChunks.length !== selectedChunks.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Duplicate chunk selections are not allowed.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Find project
    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    // Only uploaded videos are supported in this API
    if (
      project.sourceType !== "upload" ||
      !project.source?.videoId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid uploaded video is required.",
        },
        { status: 400 }
      );
    }

    // Read saved AI timeline
    const timeline = project.aiAnalysis?.timeline as
      | Array<{
          chunkNumber: number;
          start: number;
          end: number;
          text?: string;
        }>
      | undefined;

    if (!timeline || timeline.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No saved transcript timeline found. Analyze the video first.",
        },
        { status: 400 }
      );
    }

    // Find selected chunks from MongoDB
    const selected = uniqueChunks
      .map((number: number) =>
        timeline.find((chunk) => chunk.chunkNumber === number)
      )
      .filter((chunk) => chunk !== undefined)
      .sort((a, b) => a.chunkNumber - b.chunkNumber);

    if (selected.length !== uniqueChunks.length) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more selected chunks do not exist.",
        },
        { status: 400 }
      );
    }

    // Require consecutive chunks to avoid including unselected sections.
    for (let i = 1; i < selected.length; i++) {
      if (
        selected[i].chunkNumber !==
        selected[i - 1].chunkNumber + 1
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Please select consecutive transcript chunks.",
          },
          { status: 400 }
        );
      }
    }

    const start = selected[0].start;
    const end = selected[selected.length - 1].end;

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid clip timestamps." },
        { status: 400 }
      );
    }

    // Get original uploaded video from trusted server-side path
    const inputPath = await getUploadedVideoPath(
      project.source.videoId
    );

    // Generate actual MP4 clip
    const clipId = randomUUID();

    const generated = await extractVideoClip({
      inputPath,
      start,
      end,
      clipId,
    });

    generatedOutputPath = generated.outputPath;

    const outputStats = await stat(generated.outputPath);

    const fileName = `${generated.clipId}.mp4`;

    const storagePath = path
      .relative(process.cwd(), generated.outputPath)
      .replace(/\\/g, "/");

    // Save generated clip metadata in MongoDB
    const newClip = {
      clipId: generated.clipId,
      title: `Clip ${project.generatedClips.length + 1}`,
      start,
      end,
      duration: generated.duration,
      fileName,
      storagePath,
      mimeType: "video/mp4",
      size: outputStats.size,
      createdAt: new Date(),
    };

    project.generatedClips.push(newClip);
    project.clips = project.generatedClips.length;

    await project.save();

    generatedOutputPath = undefined;

    return NextResponse.json(
      {
        success: true,
        message: "MP4 clip generated and saved successfully.",
        clip: {
          ...newClip,
          projectId: project.id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Clip Generation Error:", error);

    // Remove generated file if MongoDB save failed.
    if (generatedOutputPath) {
      try {
        await unlink(generatedOutputPath);
      } catch (cleanupError) {
        console.error("Generated clip cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: "Clip generation failed.",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error.",
      },
      { status: 500 }
    );
  }
}
