import path from "path";
import fs from "fs";
import { db } from "./firebase.js";
import { processVideo } from "./video-processor.js";
import { videosDir } from "./paths.js";

const USERS = [
  { email: "admin@edulog.com", password: "admin123", role: "admin", displayName: "Admin User", gender: "male" },
  { email: "ahmed@edulog.com", password: "teacher123", role: "teacher", displayName: "Ahmed", gender: "male" },
  { email: "sara@edulog.com", password: "teacher123", role: "teacher", displayName: "Sara", gender: "female" },
  { email: "mahmoud@edulog.com", password: "teacher123", role: "teacher", displayName: "Mahmoud", gender: "male" },
  { email: "mohamed@edulog.com", password: "student123", role: "student", displayName: "Mohamed", gender: "male" },
  { email: "omar@edulog.com", password: "student123", role: "student", displayName: "Omar", gender: "male" },
];

const SEED_CLASSES = [
  { id: "1", name: "F-11", code: "F11-2026", instructor: "Dr. Smith", students: 24, schedule: "Mon/Wed 10:00 AM", description: "Advanced Mathematics — covering calculus, linear algebra, and statistics." },
  { id: "2", name: "F-16", code: "F16-2026", instructor: "Prof. Johnson", students: 18, schedule: "Tue/Thu 2:00 PM", description: "Computer Science fundamentals — algorithms, data structures, and programming." },
  { id: "3", name: "F-22", code: "F22-2026", instructor: "Dr. Williams", students: 30, schedule: "Mon/Wed/Fri 8:00 AM", description: "Physics — mechanics, thermodynamics, and wave theory." },
];

const SEED_DOCUMENTS = [
  { title: "Mathematics Textbook", fileName: "math.pdf", fileSize: 5200000, type: "book", uploadDate: "2026-03-01", status: "unsolved" },
  { title: "IT Exam Prep", fileName: "it-exam.pdf", fileSize: 2100000, type: "exam", uploadDate: "2026-03-10", status: "unsolved" },
  { title: "Physics Assignment", fileName: "physics-notes.pdf", fileSize: 1500000, type: "assignment", uploadDate: "2026-04-01", status: "unsolved" },
  { title: "Chemistry Lab Report", fileName: "chem-lab.pdf", fileSize: 3200000, type: "other", uploadDate: "2026-04-15", status: "done" },
];

const SEED_BOOKMARKS = [
  { title: "Mathematics Textbook", url: "/documents", type: "document", createdAt: "2026-03-01" },
  { title: "IT Exam Prep", url: "/documents", type: "document", createdAt: "2026-03-10" },
  { title: "F-11 Class Page", url: "/classes", type: "class", createdAt: "2026-03-15" },
  { title: "Physics Notes", url: "https://example.com/physics-notes", type: "link", createdAt: "2026-04-01" },
];

export async function seedFirestore() {
  try {
    const adminSnap = await db.collection("users").doc("admin@edulog.com").get();
    if (adminSnap.exists && adminSnap.data()?.password) {
      await backfillGender();
      await ensureTestVideo();
      await seedSampleMessages();
      await seedActivities();
      return;
    }

    // Seed users
      for (const u of USERS) {
      await db.collection("users").doc(u.email).set({
        displayName: u.displayName,
        role: u.role,
        password: u.password,
        gender: u.gender || "male",
        createdAt: new Date().toISOString(),
      });
    }

    // Seed classes
    for (const cls of SEED_CLASSES) {
      await db.collection("classes").doc(cls.id).set(cls);
    }

    // Seed documents
    for (const doc of SEED_DOCUMENTS) {
      await db.collection("documents").add(doc);
    }

    // Seed bookmarks
    for (const bm of SEED_BOOKMARKS) {
      await db.collection("bookmarks").add(bm);
    }

    await seedVideos();
    await seedActivities();

    // Seed revenue
    await db.collection("revenue").add({ amount: 12500, label: "Tuition Fees", date: "2026-06-01" });
    await db.collection("revenue").add({ amount: 8300, label: "Lab Fees", date: "2026-06-05" });
    await db.collection("revenue").add({ amount: 4200, label: "Registration", date: "2026-06-10" });

    await seedSampleMessages();

    console.log("Firestore seeded with initial data");
  } catch (e) {
    console.warn("Seed skipped (quota exceeded or Firestore unavailable):", (e as Error)?.message || e);
  }
}

async function ensureTestVideo() {
  const snap = await db.collection("videos").where("fileName", "==", "test-4k.mp4").get();
  if (!snap.empty) return;

  const videoId = "test-4k";
  const docRef = await db.collection("videos").add({
    id: videoId,
    fileName: "test-4k.mp4",
    storedName: "test-4k.mp4",
    size: 2848208,
    mimetype: "video/mp4",
    uploadedBy: "admin@edulog.com",
    uploadDate: new Date().toISOString(),
    url: "/uploads/videos/test-4k.mp4",
    processingStatus: "processing",
    masterPlaylist: "",
    thumbnail: "",
    resolutions: [],
    sourceWidth: 0,
    sourceHeight: 0,
  });

  const testVideoPath = path.join(videosDir, "test-4k.mp4");
  if (!fs.existsSync(testVideoPath)) return;
  processVideo(videoId, testVideoPath)
    .then(async (result) => {
      await docRef.update({
        processingStatus: result.status,
        masterPlaylist: result.masterPlaylist,
        thumbnail: result.thumbnail,
        resolutions: result.resolutions,
        sourceWidth: result.sourceWidth,
        sourceHeight: result.sourceHeight,
      });
    })
    .catch((err) => console.warn("Test video processing failed:", (err as Error)?.message || err));
}

async function seedVideos() {
  await ensureTestVideo();
}

function getConvId(email1: string, email2: string) {
  const sorted = [email1.toLowerCase().trim(), email2.toLowerCase().trim()].sort();
  const safe = (e: string) => e.replace(/[^a-z0-9]/g, "_");
  return `chat_${safe(sorted[0])}_${safe(sorted[1])}`;
}

const SAMPLE_MESSAGE_PAIRS: [string, string, { sender: string; text: string; time: string }[]][] = [
  [
    "ahmed@edulog.com", "mohamed@edulog.com",
    [
      { sender: "Ahmed", text: "Hello Mohamed! How is your math assignment going?", time: "9:00 AM" },
      { sender: "Mohamed", text: "Good morning! It's going well, just finishing the last problem", time: "9:05 AM" },
      { sender: "Ahmed", text: "Great! Let me know if you need any help", time: "9:10 AM" },
      { sender: "Mohamed", text: "Actually I have a question about problem 5", time: "9:15 AM" },
      { sender: "Ahmed", text: "Sure, I'll explain it in class tomorrow", time: "9:20 AM" },
    ],
  ],
  [
    "sara@edulog.com", "omar@edulog.com",
    [
      { sender: "Sara", text: "Hi Omar! How is your physics project?", time: "10:00 AM" },
      { sender: "Omar", text: "Hi Sara! Almost done with the report", time: "10:05 AM" },
      { sender: "Sara", text: "Excellent! Make sure to include the references", time: "10:10 AM" },
    ],
  ],
  [
    "mahmoud@edulog.com", "mohamed@edulog.com",
    [
      { sender: "Mahmoud", text: "Mohamed, please submit your lab report by Friday", time: "11:00 AM" },
      { sender: "Mohamed", text: "I will, Mr. Mahmoud. Almost finished", time: "11:05 AM" },
    ],
  ],
];

const SEED_ACTIVITIES = [
  { title: "Life Contingency Tutorials", date: "8th, 11th July 2026", time: "9 AM - 9 AM", location: "Omooba Olugbemiga Str, Life Estate...", dayOfMonth: 8, color: "hsl(217, 91%, 60%)", createdBy: "ahmed@edulog.com" },
  { title: "Social Insurance Test", date: "13th July 2026", time: "2 AM - 9 AM", location: "Samuel Irewi, Universitry Road, Akoka, Lagos State.", dayOfMonth: 13, color: "hsl(330, 81%, 60%)", createdBy: "ahmed@edulog.com" },
  { title: "Adv. Maths Assignment Due", date: "18th July 2026", time: "9 AM - 2 AM", location: "Kola Adesiyan Off street (UI Road)", dayOfMonth: 18, color: "hsl(160, 84%, 39%)", createdBy: "ahmed@edulog.com" },
  { title: "Dr. Dipo's Tutorial Class", date: "23rd July 2026", time: "8 AM - 12 PM", location: "Emiralty way Lekki, Emmanuel College, Rm 03, Lagos State...", dayOfMonth: 23, color: "hsl(25, 95%, 53%)", createdBy: "ahmed@edulog.com" },
  { title: "Mathematics Workshop", date: "5th August 2026", time: "10 AM - 1 PM", location: "Main Hall, Science Building", dayOfMonth: 5, color: "hsl(280, 61%, 50%)", createdBy: "ahmed@edulog.com" },
  { title: "Physics Lab Session", date: "12th August 2026", time: "2 PM - 5 PM", location: "Lab 3, Physics Department", dayOfMonth: 12, color: "hsl(190, 90%, 50%)", createdBy: "ahmed@edulog.com" },
];

async function seedActivities() {
  const existing = await db.collection("activities").get();
  if (!existing.empty) return;
  for (const a of SEED_ACTIVITIES) {
    await db.collection("activities").add({ ...a, createdAt: new Date().toISOString() });
  }
}

async function backfillGender() {
  const snap = await db.collection("users").get();
  const batch = db.batch();
  let count = 0;
  const genderMap: Record<string, string> = {};
  for (const u of USERS) genderMap[u.email] = u.gender || "male";
  snap.forEach((doc) => {
    const data = doc.data();
    if (!data.gender) {
      batch.update(doc.ref, { gender: genderMap[doc.id] || "male" });
      count++;
    }
  });
  if (count > 0) await batch.commit();
}

async function seedSampleMessages() {
  for (const [email1, email2, msgs] of SAMPLE_MESSAGE_PAIRS) {
    const convId = getConvId(email1, email2);
    const existing = await db.collection("messages").doc(convId).get();
    if (!existing.exists) {
      await db.collection("messages").doc(convId).set({ messages: msgs });
      const [sorted1, sorted2] = [email1.toLowerCase().trim(), email2.toLowerCase().trim()].sort();
      await db.collection("conversations").doc(convId).set({
        participants: [sorted1, sorted2],
        unreads: { [sorted1]: 0, [sorted2]: msgs.length },
      });
    }
  }
}
