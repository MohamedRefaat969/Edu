import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { recordActivity } from "../lib/activity.js";

function getConversationId(email1: string, email2: string) {
  const sorted = [email1.toLowerCase().trim(), email2.toLowerCase().trim()].sort();
  const safe = (e: string) => e.replace(/[^a-z0-9]/g, "_");
  return `chat_${safe(sorted[0])}_${safe(sorted[1])}`;
}

export const getConversations: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string; displayName: string; role: string };

  const oppositeRole = user.role === "student" ? "teacher" : user.role === "teacher" ? "student" : null;

  const result: any[] = [];

  if (oppositeRole) {
    const usersSnap = await db.collection("users").where("role", "==", oppositeRole).get();
    const oppositeUsers = usersSnap.docs.map((d) => ({ email: d.id, ...d.data() })) as any[];

    for (const other of oppositeUsers) {
      const convId = getConversationId(user.email, other.email);
      const msgSnap = await db.collection("messages").doc(convId).get();
      const msgs = msgSnap.data()?.messages || [];
      const last = msgs[msgs.length - 1];
      const convSnap = await db.collection("conversations").doc(convId).get();
      const convData = convSnap.data();
      const unread = convData?.unreads?.[user.email] || 0;

      if (!convSnap.exists) {
        await db.collection("conversations").doc(convId).set({
          participants: [user.email, other.email],
          unreads: { [user.email]: 0, [other.email]: 0 },
        });
      }

      result.push({
        id: convId,
        name: other.displayName || other.email,
        email: other.email,
        role: oppositeRole,
        avatar: (other.displayName || other.email).charAt(0).toUpperCase(),
        lastMessage: last?.text || "",
        lastTime: last?.time || "",
        unread,
        online: false,
      });
    }
  }

  result.sort((a, b) => {
    if (a.unread && !b.unread) return -1;
    if (!a.unread && b.unread) return 1;
    if (a.lastTime && b.lastTime) return b.lastTime.localeCompare(a.lastTime);
    return a.name.localeCompare(b.name);
  });

  res.json({ success: true, data: result });
};

export const getConversationMessages: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string; displayName: string };
  const convId = req.params.id as string;

  const msgSnap = await db.collection("messages").doc(convId).get();
  if (!msgSnap.exists) {
    res.json({ success: true, data: [] });
    return;
  }

  const raw = msgSnap.data()?.messages || [];

  await db.collection("conversations").doc(convId).set({
    [`unreads.${user.email}`]: 0,
  }, { merge: true });

  res.json({
    success: true,
    data: raw.map((m: any) => ({
      ...m,
      id: m.sender + m.time + m.text,
      conversationId: convId,
      isMe: m.sender === user.displayName,
    })),
  });
};

export const sendMessage: RequestHandler = async (req, res) => {
  const user = (req as any).user as { email: string; displayName: string; role: string };
  const convId = req.params.id as string;

  if (user.role === "student") {
    await db.collection("users").doc(user.email).update({ lastActive: new Date().toISOString() });
    recordActivity(user.email);
  }
  const { text } = req.body;

  if (!text?.trim()) {
    res.status(400).json({ success: false, error: "Message text is required" });
    return;
  }

  const newMsg = {
    sender: user.displayName,
    text: text.trim(),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  const msgRef = db.collection("messages").doc(convId);
  const msgSnap = await msgRef.get();

  if (msgSnap.exists) {
    await msgRef.update({
      messages: FieldValue.arrayUnion(newMsg),
    });
  } else {
    await msgRef.set({ messages: [newMsg] });
  }

  const convSnap = await db.collection("conversations").doc(convId).get();
  const convData = convSnap.data();
  let otherEmail: string | undefined;
  if (convData?.participants) {
    otherEmail = (convData.participants as string[]).find((e: string) => e !== user.email);
  }
  if (!otherEmail) {
    const usersSnap = await db.collection("users").get();
    const allUsers = usersSnap.docs.map((d) => d.id);
    otherEmail = allUsers.find((e) => e !== user.email && getConversationId(user.email, e) === convId);
  }
  if (otherEmail) {
    await db.collection("conversations").doc(convId).set({
      participants: [user.email, otherEmail],
      [`unreads.${otherEmail}`]: FieldValue.increment(1),
    }, { merge: true });
  }

  res.status(201).json({
    success: true,
    data: {
      ...newMsg,
      id: user.displayName + Date.now(),
      conversationId: convId,
      isMe: true,
    },
  });
};
