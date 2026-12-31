
import { spawn } from "child_process";
import { mkdir, stat } from "fs/promises";
import path from "path";

export interface VideoInfo {
  duration: number;
  width: number;
  height: number;
  format: string;
}

export interface ExtractClipInput {
  inputPath: string;
  start: number;
  end: number;
  clipId: string;
}

function getExecutablePath(variable: string): string {
  const executablePath = process.env[variable];

  if (!executablePath) {
    throw new Error(`${variable} is missing in .env.local`);
  }

  return executablePath;
}

function runCommand(
  executable: string,
  args: string[]
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      windowsHide: true,
      shell: false,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("error", (error) => {
      reject(error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(
          new Error(
            `FFmpeg process failed: ${stderr || `Exit code ${code}`}`
          )
        );
      }
    });
  });
}


export async function getVideoInfo(
  inputPath: string
): Promise<VideoInfo> {
  const fullPath = path.resolve(inputPath);

  const file = await stat(fullPath);

  if (!file.isFile()) {
    throw new Error("Input video file is invalid.");
  }

  const ffprobePath = getExecutablePath("FFPROBE_PATH");

  const output = await runCommand(ffprobePath, [
    "-v",
    "error",
    "-show_entries",
    "stream=codec_type,width,height,duration:format=duration,format_name",
    "-of",
    "json",
    fullPath,
  ]);

  const data = JSON.parse(output);

  const videoStream = data.streams?.find(
    (stream: { codec_type?: string }) =>
      stream.codec_type === "video"
  );

  const duration = Number(data.format?.duration);

  if (
    !videoStream ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    throw new Error("Unable to read valid video information.");
  }

  return {
    duration,
    width: Number(videoStream.width),
    height: Number(videoStream.height),
    format: data.format?.format_name || "unknown",
  };
}


export async function extractVideoClip({
  inputPath,
  start,
  end,
  clipId,
}: ExtractClipInput): Promise<{
  clipId: string;
  outputPath: string;
  duration: number;
}> {
  const fullInputPath = path.resolve(inputPath);

  const videoInfo = await getVideoInfo(fullInputPath);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end <= start ||
    end > videoInfo.duration + 0.05
  ) {
    throw new Error("Invalid clip timestamps.");
  }

  const safeClipId = clipId.replace(/[^a-zA-Z0-9_-]/g, "");

  if (!safeClipId) {
    throw new Error("Invalid clip ID.");
  }

  const clipDuration = Number((end - start).toFixed(2));

  const outputDirectory = path.join(
    process.cwd(),
    "storage",
    "generated-clips"
  );

  await mkdir(outputDirectory, { recursive: true });

  const outputPath = path.join(
    outputDirectory,
    `${safeClipId}.mp4`
  );

  const ffmpegPath = getExecutablePath("FFMPEG_PATH");

  await runCommand(ffmpegPath, [
    "-y",
    "-i",
    fullInputPath,
    "-ss",
    start.toFixed(3),
    "-t",
    clipDuration.toFixed(3),
    "-map",
    "0:v:0",
    "-map",
    "0:a?",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    "-movflags",
    "+faststart",
    outputPath,
  ]);

  const outputStats = await stat(outputPath);

  if (!outputStats.isFile() || outputStats.size === 0) {
    throw new Error("Generated video clip is empty.");
  }

  return {
    clipId: safeClipId,
    outputPath,
    duration: clipDuration,
  };
}
