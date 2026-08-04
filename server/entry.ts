import type { Request, Response } from "express";
import { createServer } from "./index.js";

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

const app = createServer();

export default function handler(req: Request, res: Response) {
  return app(req, res);
}
