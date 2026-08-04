import os from "os";
import path from "path";
import fs from "fs";

export const writeRoot = process.env.VERCEL ? path.join(os.tmpdir(), "nova") : path.resolve(".");
export const uploadsDir = path.join(writeRoot, "uploads");
export const videosDir = path.join(uploadsDir, "videos");

export function ensureDir(dir: string): void {
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch {
    // read-only filesystem on serverless functions — ignore
  }
}
