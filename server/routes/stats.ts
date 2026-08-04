import { RequestHandler } from "express";
import { db } from "../lib/firebase.js";

const KNOWN_GENDERS: Record<string, string> = {
  "admin@edulog.com": "male",
  "ahmed@edulog.com": "male",
  "sara@edulog.com": "female",
  "mahmoud@edulog.com": "male",
  "mohamed@edulog.com": "male",
  "omar@edulog.com": "male",
};

export const getStats: RequestHandler = async (_req, res) => {
  const usersSnap = await db.collection("users").get();
  const classesSnap = await db.collection("classes").get();
  const docsSnap = await db.collection("documents").get();

  let totalStudents = 0;
  let totalTeachers = 0;
  let totalAdmins = 0;
  let totalAssignments = 0;
  let totalMales = 0;
  let totalFemales = 0;

  usersSnap.forEach((doc) => {
    const data = doc.data();
    const role = data.role;
    if (role === "student") totalStudents++;
    else if (role === "teacher") totalTeachers++;
    else if (role === "admin") totalAdmins++;
    const g = KNOWN_GENDERS[doc.id] || data.gender || "male";
    if (g === "male") totalMales++;
    else if (g === "female") totalFemales++;
  });

  docsSnap.forEach((doc) => {
    if (doc.data().type === "assignment") totalAssignments++;
  });

  const totalRevenue = usersSnap.size * 15;

  res.json({
    success: true,
    data: {
      totalStudents,
      totalTeachers,
      totalAdmins,
      totalUsers: usersSnap.size,
      totalClasses: classesSnap.size,
      totalDocuments: docsSnap.size,
      totalAssignments,
      totalRevenue,
      totalMales,
      totalFemales,
    },
  });
};
