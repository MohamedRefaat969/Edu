import { RequestHandler } from "express";
import crypto from "crypto";
import { db } from "../lib/firebase.js";

const GOOGLE_USER_MAP: Record<string, { role: string; displayName: string }> = {};

export const handleGoogleLogin: RequestHandler = async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    res.status(400).json({ success: false, error: "Google credential is required" });
    return;
  }

  try {
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
    if (!verifyRes.ok) {
      res.status(401).json({ success: false, error: "Invalid Google token" });
      return;
    }

    const payload: any = await verifyRes.json();
    const expectedAud = process.env.GOOGLE_CLIENT_ID;
    if (expectedAud && expectedAud !== "your-google-client-id.apps.googleusercontent.com" && payload.aud !== expectedAud) {
      res.status(401).json({ success: false, error: "Token audience mismatch" });
      return;
    }

    const googleEmail: string = payload.email;
    const googleName: string = payload.name || googleEmail.split("@")[0];
    const knownUser = GOOGLE_USER_MAP[googleEmail];
    const role = knownUser?.role || "student";
    const displayName = knownUser?.displayName || googleName;

    await db.collection("users").doc(googleEmail).set({
      displayName,
      role,
      email: googleEmail,
      lastActive: new Date().toISOString(),
    }, { merge: true });

    const token = crypto.randomUUID();
    const sessionData = { role, displayName, email: googleEmail };
    await db.collection("sessions").doc(token).set(sessionData);

    res.json({
      success: true,
      data: { ...sessionData, token },
    });
  } catch {
    res.status(500).json({ success: false, error: "Failed to verify Google token" });
  }
};
