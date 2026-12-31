
import path from "path";
import { extractVideoClip } from "@/lib/ffmpeg";

interface DiscoveredClip {
  clipId: string;
  start: number;
  end: number;
  title: string;
  reason: string;
  score: number;
  category: string;
  rank: number;
}

interface GenerateClipsInput {
  inputPath: string;
  clips: DiscoveredClip[];
}

export async function generateClips({
  inputPath,
  clips,
}: GenerateClipsInput) {
  if (!Array.isArray(clips) || clips.length === 0) {
    throw new Error("No clips available for generation.");
  }

  const generatedClips = [];

  for (const clip of clips) {
    console.log(
      `Generating clip ${clip.clipId}: ${clip.start}s - ${clip.end}s`
    );

    const result = await extractVideoClip({
      inputPath,
      start: clip.start,
      end: clip.end,
      clipId: clip.clipId,
    });

    generatedClips.push({
      ...clip,
      outputPath: result.outputPath,
      duration: result.duration,
      fileName: `${result.clipId}.mp4`,
    });

    console.log(`Clip generated: ${result.clipId}`);
  }

  return {
    totalGenerated: generatedClips.length,
    clips: generatedClips,
  };
}
