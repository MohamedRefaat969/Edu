import { db } from "./firebase.js";
import { FieldValue } from "firebase-admin/firestore";

export function getWeekKey(date: Date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const year = d.getFullYear();
  const week = Math.ceil(((d.getTime() - new Date(year, 0, 4).getTime()) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export async function recordActivity(email: string, amount = 1) {
  try {
    const weekKey = getWeekKey();
    const ref = db.collection("users").doc(email.toLowerCase().trim());
    await ref.update({ [`activityLog.${weekKey}`]: FieldValue.increment(amount) });
  } catch {
    try {
      const weekKey = getWeekKey();
      const ref = db.collection("users").doc(email.toLowerCase().trim());
      await ref.set({ activityLog: { [weekKey]: amount } }, { merge: true });
    } catch {
      // silently fail
    }
  }
}
