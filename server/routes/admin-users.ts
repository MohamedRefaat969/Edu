import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

export const requireAdmin: RequestHandler = async (req, res, next) => {
  const user = (req as any).user as { role: string; displayName: string; email: string };
  if (!user || user.role !== "admin") {
    res.status(403).json({ success: false, error: "Admin access required" });
    return;
  }
  next();
};

export const listUsers: RequestHandler = async (_req, res) => {
  const snap = await db.collection("users").get();
  const users = snap.docs.map((doc) => {
    const data = doc.data();
    return {
      email: doc.id,
      displayName: data.displayName || "",
      role: data.role || "student",
      createdAt: data.createdAt || "",
    };
  });
  res.json({ success: true, data: users });
};

export const addUser: RequestHandler = async (req, res) => {
  const { email, password, displayName, role, gender } = req.body;

  if (!email || !password || !displayName || !role) {
    res.status(400).json({ success: false, error: "All fields are required" });
    return;
  }
  if (role !== "student" && role !== "teacher") {
    res.status(400).json({ success: false, error: "Role must be 'student' or 'teacher'" });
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
  });

  res.status(201).json({ success: true, data: { email: email.toLowerCase().trim(), displayName, role } });
};

export const deleteUser: RequestHandler = async (req, res) => {
  const email = (req.params.email as string)?.toLowerCase().trim();
  if (!email) {
    res.status(400).json({ success: false, error: "Email is required" });
    return;
  }

  const existing = await db.collection("users").doc(email).get();
  if (!existing.exists) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }

  await db.collection("users").doc(email).delete();

  const sessionsSnap = await db.collection("sessions").where("email", "==", email).get();
  const batch = db.batch();
  sessionsSnap.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  res.json({ success: true, message: "User deleted" });
};