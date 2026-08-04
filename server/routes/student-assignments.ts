import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { recordActivity } from "../lib/activity.js";

export const getStudentAssignments: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string; role: string };
    if (!user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }

    const docsSnap = await db.collection("documents").where("type", "==", "assignment").get();
    const studentSnap = await db.collection("studentAssignments").where("userId", "==", user.email).get();

    const studentStatus: Record<string, string> = {};
    studentSnap.forEach((doc) => {
      const data = doc.data();
      studentStatus[data.documentId] = data.status;
    });

    const items = docsSnap.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        fileName: data.fileName,
        fileSize: data.fileSize,
        type: data.type,
        uploadDate: data.uploadDate,
        icon: data.icon,
        status: studentStatus[doc.id] || "unsolved",
        createdBy: data.createdBy || "",
        createdByName: data.createdByName || "",
      };
    });

    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch assignments" });
  }
};

export const getPendingCount: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string };
    const docsSnap = await db.collection("documents").where("type", "==", "assignment").get();
    const totalAssignments = docsSnap.size;

    const studentSnap = await db.collection("studentAssignments").where("userId", "==", user.email).where("status", "==", "done").get();
    const doneCount = studentSnap.size;

    res.json({ success: true, data: { pending: totalAssignments - doneCount, total: totalAssignments } });
  } catch {
    res.status(500).json({ success: false, error: "Failed to count assignments" });
  }
};

export const updateStudentAssignmentStatus: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { email: string; role: string };
    if (!user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }

    const { documentId } = req.params;
    const { status } = req.body;

    if (!status || !["done", "unsolved"].includes(status)) {
      res.status(400).json({ success: false, error: "Invalid status" });
      return;
    }

    const docId = `${user.email}_${documentId}`;
    const existing = await db.collection("studentAssignments").doc(docId).get();
    const prevStatus = existing.exists ? existing.data()?.status : "unsolved";

    await db.collection("studentAssignments").doc(docId).set({
      userId: user.email,
      documentId,
      status,
      updatedAt: new Date().toISOString(),
    });

    if (user.role === "student") {
      await db.collection("users").doc(user.email).update({ lastActive: new Date().toISOString() });
      recordActivity(user.email);
      if (status === "done" && prevStatus !== "done") {
        await db.collection("users").doc(user.email.toLowerCase().trim()).update({
          points: FieldValue.increment(50),
        });
      }
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to update assignment status" });
  }
};