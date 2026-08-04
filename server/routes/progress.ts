import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

const subjects = [
  { id: "tcs", name: "TCS", chapter: "Chapter 1", total: 8, color: "hsl(25, 95%, 53%)", link: "/m/TCS/index.html" },
  { id: "specialization", name: "Specialization", chapter: "Module 1", total: 6, color: "hsl(330, 81%, 60%)", link: "/m/Specialization/index.html" },
  { id: "math", name: "Math Study", chapter: "Module 2", total: 8, color: "hsl(160, 84%, 39%)", link: "/m/Math Study/index.html" },
  { id: "english", name: "English Study", chapter: "Unit 1", total: 5, color: "hsl(217, 91%, 60%)", link: "/m/English Study/dist/index.html" },
  { id: "physics", name: "Physics", chapter: "Chapter 1", total: 4, color: "hsl(270, 80%, 55%)", link: "/m/pyiscs study/index.html" },
];

export const getProgress: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string };
  if (!user) {
    res.status(401).json({ success: false, error: "Not authenticated" });
    return;
  }

  try {
    const snap = await db.collection("users").doc(user.email.toLowerCase().trim()).get();
    const progressData = snap.data()?.subjectProgress || {};

    const data = subjects.map((s) => {
      const completed = progressData[s.id] || 0;
      const percentage = Math.round((completed / s.total) * 100);
      return {
        name: s.name,
        chapter: `${s.chapter} (${completed}/${s.total})`,
        percentage,
        color: s.color,
        link: s.link,
        subjectId: s.id,
      };
    });

    res.json({ success: true, data });
  } catch {
    res.status(500).json({ success: false, error: "Failed to fetch progress" });
  }
};

export const updateProgress: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string };
  if (!user) {
    res.status(401).json({ success: false, error: "Not authenticated" });
    return;
  }

  const { subjectId, completed } = req.body;
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) {
    res.status(400).json({ success: false, error: "Invalid subject" });
    return;
  }

  try {
    const ref = db.collection("users").doc(user.email.toLowerCase().trim());
    const snap = await ref.get();
    const current = snap.data()?.subjectProgress?.[subjectId] || 0;
    const newVal = Math.max(0, Math.min(subject.total, completed ?? current + 1));

    await ref.set({ subjectProgress: { [subjectId]: newVal } }, { merge: true });

    const percentage = Math.round((newVal / subject.total) * 100);
    res.json({ success: true, data: { subjectId, completed: newVal, total: subject.total, percentage } });
  } catch {
    res.status(500).json({ success: false, error: "Failed to update progress" });
  }
};
