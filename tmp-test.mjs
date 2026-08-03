import { initializeApp, cert } from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";

const sa = JSON.parse(readFileSync("./server/firebase-service-account.json", "utf-8"));
initializeApp({ credential: cert(sa) });
const db = getFirestore();

try {
  const snap = await db.collection("users").where("role", "==", "student").get();
  console.log("Success, docs:", snap.size);
  snap.forEach(d => console.log(" ", d.id, "-> points:", d.data().points));
} catch (e) {
  console.error("Error:", e.message, e.code || "");
}
process.exit(0);
