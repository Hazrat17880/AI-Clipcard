
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffprobe from "ffprobe-static";

const execFileAsync = promisify(execFile);

const ffprobePath =
  process.env.FFPROBE_PATH ||
  (ffprobe as unknown as { path: string }).path;

export async function getVideoMetadata(filePath: string) {
  if (!ffprobePath) {
    throw new Error("FFprobe binary was not found.");
  }

  const { stdout } = await execFileAsync(
    ffprobePath,
    [
      "-v", "error",
      "-show_entries",
      "format=duration,format_name,size:stream=codec_type,width,height,codec_name",
      "-of", "json",
      filePath,
    ],
    { maxBuffer: 10 * 1024 * 1024 }
  );

  const result = JSON.parse(stdout);

  const videoStream = result.streams?.find(
    (stream: { codec_type?: string }) =>
      stream.codec_type === "video"
  );

  if (!videoStream) {
    throw new Error("No video stream found in this file.");
  }

  return {
    duration: Number(result.format?.duration || 0),
    width: videoStream.width || 0,
    height: videoStream.height || 0,
    format: result.format?.format_name || "",
    size: Number(result.format?.size || 0),
    codec: videoStream.codec_name || "",
  };
}
