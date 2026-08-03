import serverless from "serverless-http";
import express from "express";

const app = express();

app.get("/api/ping", (_req, res) => {
  res.json({ message: process.env.PING_MESSAGE ?? "ping" });
});

app.get("/api/demo", (_req, res) => {
  res.json({ message: "Hello from Express server" });
});

export default serverless(app);