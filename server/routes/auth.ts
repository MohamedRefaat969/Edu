import { RequestHandler } from "express";
import crypto from "crypto";
import { db } from "../lib/firebase.js";
import { recordActivity } from "../lib/activity.js";

export async function getSession(token: string) {
  const snap = await db.collection("sessions").doc(token).get();
  if (!snap.exists) return null;
  return snap.data() as { role: string; displayName: string; email: string };
}

export const handleLogin: RequestHandler = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, error: "Email and password are required" });
    return;
  }

  const userSnap = await db.collection("users").doc(email.toLowerCase().trim()).get();
  if (!userSnap.exists) {
    res.status(401).json({ success: false, error: "Invalid email or password" });
    return;
  }

  const user = userSnap.data()!;
  if (user.password !== password) {
    res.status(401).json({ success: false, error: "Invalid email or password" });
    return;
  }

  await db.collection("users").doc(email.toLowerCase().trim()).update({ lastActive: new Date().toISOString() });
  recordActivity(email);

  const token = crypto.randomUUID();
  const sessionData = { role: user.role, displayName: user.displayName, email: email.toLowerCase().trim() };
  await db.collection("sessions").doc(token).set(sessionData);

  res.json({
    success: true,
    data: { ...sessionData, token },
  });
};

export const handleLogout: RequestHandler = async (req, res) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7);
    await db.collection("sessions").doc(token).delete();
  }
  res.json({ success: true });
};

export const handleRegister: RequestHandler = async (req, res) => {
  const { email, password, displayName, role, gender } = req.body;

  if (!email || !password || !displayName || !role) {
    res.status(400).json({ success: false, error: "All fields are required" });
    return;
  }
  if (role !== "student" && role !== "teacher") {
    res.status(400).json({ success: false, error: "Role must be 'student' or 'teacher'" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ success: false, error: "Password must be at least 6 characters" });
    return;
  }

  const existing = await db.collection("users").doc(email.toLowerCase().trim()).get();
  if (existing.exists) {
    res.status(409).json({ success: false, error: "Email already registered" });
    return;
  }

  await db.collection("users").doc(email.toLowerCase().trim()).set({
    displayName,
    role,
    password,
    gender: gender || "male",
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  });

  const token = crypto.randomUUID();
  const sessionData = { role, displayName, email: email.toLowerCase().trim() };
  await db.collection("sessions").doc(token).set(sessionData);

  res.status(201).json({
    success: true,
    data: { ...sessionData, token },
  });
};

export const requireAuth: RequestHandler = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ success: false, error: "Not authenticated" });
    return;
  }
  const token = auth.slice(7);
  const session = await getSession(token);
  if (!session) {
    res.status(401).json({ success: false, error: "Invalid or expired session" });
    return;
  }
  (req as any).user = session;
  next();
};
