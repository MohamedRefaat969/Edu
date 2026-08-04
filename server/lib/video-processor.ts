import ffmpeg from "fluent-ffmpeg";
import path from "path";
import fs from "fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { videosDir } from "./paths.js";

let ffmpegReady: boolean | null = null;

function resolveInstallerPath(pkg: "ffmpeg" | "ffprobe"): string | null {
  try {
    const req = createRequire(pathToFileURL(import.meta.url).href);
    const spec = "@" + pkg + "-installer/" + pkg;
    const mod = req(spec) as { path?: string } | undefined;
    return mod && typeof mod.path === "string" ? mod.path : null;
  } catch {
    return null;
  }
}

function configureFfmpeg(): boolean {
  if (ffmpegReady !== null) return ffmpegReady;
  try {
    const ffmpegBin = resolveInstallerPath("ffmpeg");
    if (!ffmpegBin) {
      ffmpegReady = false;
      return false;
    }
    ffmpeg.setFfmpegPath(ffmpegBin);
    const ffprobeBin = resolveInstallerPath("ffprobe");
    if (ffprobeBin) ffmpeg.setFfprobePath(ffprobeBin);
    ffmpegReady = true;
  } catch {
    ffmpegReady = false;
  }
  return ffmpegReady;
}

const RESOLUTIONS = [
  { label: "360p", width: 640, height: 360, bitrate: "500k", audioBitrate: "64k" },
  { label: "480p", width: 854, height: 480, bitrate: "1000k", audioBitrate: "96k" },
  { label: "720p", width: 1280, height: 720, bitrate: "2000k", audioBitrate: "128k" },
  { label: "1080p", width: 1920, height: 1080, bitrate: "4000k", audioBitrate: "192k" },
  { label: "1440p", width: 2560, height: 1440, bitrate: "8000k", audioBitrate: "256k" },
  { label: "4K", width: 3840, height: 2160, bitrate: "16000k", audioBitrate: "320k" },
];

function getSourceResolution(inputPath: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    if (!configureFfmpeg()) {
      reject(new Error("ffmpeg is not available in this environment"));
      return;
    }
    ffmpeg.ffprobe(inputPath, (err, data) => {
      if (err) return reject(err);
      const stream = data.streams.find((s) => s.codec_type === "video");
      if (!stream) return reject(new Error("No video stream found"));
      resolve({ width: stream.width || 0, height: stream.height || 0 });
    });
  });
}

function getApplicableResolutions(sourceHeight: number) {
  return RESOLUTIONS.filter((r) => r.height <= sourceHeight);
}

function transcodeToHls(inputPath: string, outputDir: string, resolution: { label: string; width: number; height: number; bitrate: string; audioBitrate: string }): Promise<string> {
  return new Promise((resolve, reject) => {
    const resDir = path.join(outputDir, resolution.label);
    if (!fs.existsSync(resDir)) fs.mkdirSync(resDir, { recursive: true });

    const segPath = path.join(resDir, "seg_%03d.ts").replace(/\\/g, "/");
    ffmpeg(inputPath)
      .outputOptions([
        `-vf scale=${resolution.width}:${resolution.height}:force_original_aspect_ratio=decrease,pad=${resolution.width}:${resolution.height}:(ow-iw)/2:(oh-ih)/2`,
        `-c:v libx264`,
        `-b:v ${resolution.bitrate}`,
        `-maxrate ${resolution.bitrate}`,
        `-bufsize ${parseInt(resolution.bitrate) * 2}k`,
        `-c:a aac`,
        `-b:a ${resolution.audioBitrate}`,
        `-ar 44100`,
        `-ac 2`,
        `-f hls`,
        `-hls_time 6`,
        `-hls_playlist_type vod`,
        `-hls_list_size 0`,
        `-hls_segment_filename`, segPath,
        `-preset fast`,
        `-profile:v main`,
        `-pix_fmt yuv420p`,
        `-threads 2`,
      ])
      .output(path.join(resDir, "index.m3u8").replace(/\\/g, "/"))
      .on("end", () => resolve(path.join(resDir, "index.m3u8")))
      .on("error", reject)
      .run();
  });
}

function generateMasterPlaylist(outputDir: string, renditions: { label: string; width: number; height: number; bitrate: string }[]) {
  const lines = ["#EXTM3U"];
  for (const r of renditions) {
    const bitrateNum = parseInt(r.bitrate) * 1000;
    lines.push(`#EXT-X-STREAM-INF:BANDWIDTH=${bitrateNum},RESOLUTION=${r.width}x${r.height},NAME="${r.label}"`);
    lines.push(`${r.label}/index.m3u8`);
  }
  fs.writeFileSync(path.join(outputDir, "master.m3u8"), lines.join("\n") + "\n");
}

function generateThumbnail(inputPath: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .screenshots({
        timemarks: ["00:00:01"],
        filename: path.basename(outputPath),
        folder: path.dirname(outputPath),
        size: "640x360",
      })
      .on("end", () => resolve())
      .on("error", reject);
  });
}

export interface ProcessedVideo {
  status: "processing" | "ready" | "error";
  masterPlaylist: string;
  thumbnail: string;
  resolutions: { label: string; width: number; height: number }[];
  sourceWidth: number;
  sourceHeight: number;
}

export async function processVideo(videoId: string, inputPath: string): Promise<ProcessedVideo> {
  const outputDir = path.join(videosDir, videoId);
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  try {
    const { width: srcW, height: srcH } = await getSourceResolution(inputPath);
    const applicable = getApplicableResolutions(srcH);

    const renditions: { label: string; width: number; height: number; bitrate: string; audioBitrate: string }[] = [];

    for (const res of applicable) {
      if (res.height === srcH || (res.height <= srcH && res.height >= 360)) {
        renditions.push(res);
      }
    }

    if (renditions.length === 0) {
      renditions.push({
        label: `${srcH}p`,
        width: srcW,
        height: srcH,
        bitrate: "2000k",
        audioBitrate: "128k",
      });
    }

    await Promise.all(renditions.map((r) => transcodeToHls(inputPath, outputDir, r)));

    generateMasterPlaylist(outputDir, renditions);

    const thumbPath = path.join(outputDir, "thumbnail.jpg");
    await generateThumbnail(inputPath, thumbPath).catch(() => {});

    return {
      status: "ready",
      masterPlaylist: `/uploads/videos/${videoId}/master.m3u8`,
      thumbnail: `/uploads/videos/${videoId}/thumbnail.jpg`,
      resolutions: renditions.map((r) => ({ label: r.label, width: r.width, height: r.height })),
      sourceWidth: srcW,
      sourceHeight: srcH,
    };
  } catch (err) {
    console.error(`Video processing failed for ${videoId}:`, err);
    return {
      status: "error",
      masterPlaylist: "",
      thumbnail: "",
      resolutions: [],
      sourceWidth: 0,
      sourceHeight: 0,
    };
  }
}
