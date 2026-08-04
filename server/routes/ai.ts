import { RequestHandler } from "express";
import type { ChatRequest, ChatResponse } from "../../shared/api.js";

const OPENROUTER_API = "https://openrouter.ai/api/v1/chat/completions";
const HF_API = "https://router.huggingface.co/v1/chat/completions";
const TEXT_MODEL = "nex-agi/nex-n2-pro:free";

interface FileData {
  name: string;
  type: string;
  data: string;
  size: number;
}

function buildOpenRouterMessages(messages: ChatRequest["messages"], files?: FileData[]) {
  if (!files || files.length === 0) {
    return messages.map((m) => ({ role: m.role, content: m.content }));
  }

  const result: { role: string; content: any }[] = [];

  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (i === messages.length - 1 && m.role === "user") {
      const parts: { type: string; text?: string; image_url?: { url: string } }[] = [];
      if (m.content && m.content !== "(file attached)") {
        parts.push({ type: "text", text: m.content });
      }
      for (const f of files) {
        if (f.type.startsWith("image/")) {
          parts.push({ type: "image_url", image_url: { url: f.data } });
        } else {
          parts.push({ type: "text", text: `[Attached file: ${f.name} (${f.type}, ${(f.size / 1024).toFixed(1)}KB)]` });
        }
      }
      result.push({ role: m.role, content: parts });
    } else {
      result.push({ role: m.role, content: m.content });
    }
  }

  return result;
}

async function callHF(messages: ChatRequest["messages"], files?: FileData[]) {
  const apiKey = process.env.HF_API_KEY;
  if (!apiKey) throw new Error("Hugging Face API key not configured. Set HF_API_KEY in .env");

  const model = files?.length ? "Qwen/Qwen3-VL-8B-Instruct" : "Qwen/Qwen2.5-72B-Instruct";
  const system = files?.length
    ? "You are Aseta AI, a helpful educational assistant. You help students and teachers with their studies. Be concise, clear, and supportive. Answer in the same language the user writes in. When given images, analyze them and answer questions about them."
    : "You are Aseta AI, a helpful educational assistant. Be concise, clear, and supportive. Answer in the same language the user writes in.";

  const response = await fetch(HF_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, ...buildOpenRouterMessages(messages, files)],
      max_tokens: 4096,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || data.error?.code || "Hugging Face request failed");
  }
  return data.choices?.[0]?.message?.content || "No response";
}

async function callOpenRouter(messages: ChatRequest["messages"]) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error("AI API key not configured");

  const response = await fetch(OPENROUTER_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.SITE_URL || "http://localhost:8080",
      "X-Title": "Aseta EduLog",
    },
    body: JSON.stringify({
      model: TEXT_MODEL,
      messages: [
        { role: "system", content: "You are Aseta AI, a helpful educational assistant. You help students and teachers with their studies. Be concise, clear, and supportive. Answer in the same language the user writes in." },
        ...buildOpenRouterMessages(messages),
      ],
      max_tokens: 4096,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "AI request failed");
  }
  return data.choices[0].message.content;
}

export const handleChat: RequestHandler = async (req, res) => {
  try {
    const { messages, files } = req.body as ChatRequest & { files?: FileData[] };

    if (files?.length) {
      const text = await callHF(messages || [], files);
      const reply: ChatResponse = { message: { role: "assistant", content: text } };
      res.json({ success: true, data: reply });
      return;
    }

    if (!process.env.AI_API_KEY) {
      res.status(500).json({ success: false, error: "AI API key not configured. Set AI_API_KEY in .env" });
      return;
    }

    try {
      const text = await callOpenRouter(messages || []);
      const reply: ChatResponse = { message: { role: "assistant", content: text } };
      res.json({ success: true, data: reply });
    } catch (orError) {
      if (process.env.HF_API_KEY) {
        try {
          const text = await callHF(messages || []);
          const reply: ChatResponse = { message: { role: "assistant", content: text } };
          res.json({ success: true, data: reply });
        } catch {
          res.status(503).json({ success: false, error: "AI providers unavailable. Try again later." });
        }
      } else {
        res.status(503).json({
          success: false,
          error: "AI is temporarily unavailable (free tier rate-limited). To fix: get a free key at https://huggingface.co/settings/tokens and add HF_API_KEY to .env",
        });
      }
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const handleTranslate: RequestHandler = async (req, res) => {
  try {
    const { text, targetLang, sourceLang } = req.body;
    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      res.status(500).json({ success: false, error: "AI API key not configured. Set AI_API_KEY in .env" });
      return;
    }

    if (!text || !targetLang) {
      res.status(400).json({ success: false, error: "Missing required fields: text, targetLang" });
      return;
    }

    const source = sourceLang || "auto";
    const response = await fetch(OPENROUTER_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.SITE_URL || "http://localhost:8080",
        "X-Title": "Aseta EduLog",
      },
      body: JSON.stringify({
        model: TEXT_MODEL,
        messages: [
          { role: "system", content: `You are a translator. Translate the following text from ${source} to ${targetLang}. Respond with ONLY the translated text, no explanations.` },
          { role: "user", content: text },
        ],
        max_tokens: 2000,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      res.status(response.status).json({ success: false, error: data.error?.message || "Translation failed" });
      return;
    }

    res.json({ success: true, data: { translatedText: data.choices[0].message.content.trim(), sourceLang: source, targetLang } });
  } catch (error) {
    res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Unknown error" });
  }
};
