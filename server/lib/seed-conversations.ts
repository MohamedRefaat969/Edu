import { db } from "./firebase.js";

const COLORS = [
  "hsl(25, 95%, 53%)",
  "hsl(330, 81%, 60%)",
  "hsl(160, 84%, 39%)",
  "hsl(210, 80%, 50%)",
  "hsl(280, 60%, 55%)",
];

const DEFAULT_CONVOS: { name: string; messages: { sender: string; text: string; time: string }[] }[] = [
  {
    name: "Mr. Ahmed",
    messages: [
      { sender: "Mr. Ahmed", text: "Hello! How are your studies going?", time: "10:30 AM" },
      { sender: "You", text: "Good, thank you!", time: "10:32 AM" },
      { sender: "Mr. Ahmed", text: "Don't forget to submit the assignment by Friday", time: "10:35 AM" },
      { sender: "Mr. Ahmed", text: "Let me know if you need any help", time: "10:38 AM" },
    ],
  },
  {
    name: "Dr. Sara",
    messages: [
      { sender: "Dr. Sara", text: "Your lab report looks good overall", time: "2:00 PM" },
      { sender: "You", text: "Thank you! Any corrections needed?", time: "2:05 PM" },
      { sender: "Dr. Sara", text: "Just fix the conclusion section", time: "2:10 PM" },
    ],
  },
  {
    name: "System Notifications",
    messages: [
      { sender: "System", text: "Welcome to Edulog! Your account is active.", time: "9:00 AM" },
      { sender: "System", text: "New class schedule has been published", time: "9:05 AM" },
      { sender: "System", text: "Reminder: Parent-teacher meeting next week", time: "9:10 AM" },
    ],
  },
];

export async function seedUserConversations(email: string) {
  const existing = await db.collection("conversations").where("userEmail", "==", email).get();
  if (!existing.empty) return;

  for (let i = 0; i < DEFAULT_CONVOS.length; i++) {
    const dc = DEFAULT_CONVOS[i];
    const convId = `${email.replace(/[^a-zA-Z0-9]/g, "_")}_conv_${i}`;
    await db.collection("conversations").doc(convId).set({
      id: convId,
      name: dc.name,
      avatar: dc.name.split(" ").map((s) => s[0]).join(""),
      avatarColor: COLORS[i % COLORS.length],
      userEmail: email,
      unread: dc.messages.length,
      online: false,
    });
    await db.collection("messages").doc(convId).set({
      messages: dc.messages,
    });
  }
}

export async function seedAllUsersConversations() {
  const usersSnap = await db.collection("users").get();
  for (const doc of usersSnap.docs) {
    await seedUserConversations(doc.id);
  }
}
