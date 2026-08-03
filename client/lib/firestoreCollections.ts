import { collection, type CollectionReference, type Firestore, doc, type DocumentReference } from "firebase/firestore";
import { getDb } from "./firebase";

// Admin/Teacher/Student can all read their own dashboard data.
// We keep the schema generic so you can fill it in from Firebase Console.

export type DashboardDocId = string;

export function colRef<T>(path: string, db: Firestore = getDb()) {
  return collection(db, path) as CollectionReference<T>;
}

export function docRef<T>(path: string, id: DashboardDocId, db: Firestore = getDb()) {
  return doc(db, path, id) as DocumentReference<T>;
}

// Suggested collections:
// - schedule/{roleDocId}/items/{itemId}
// - completion/{roleDocId}/items/{itemId}
// - performance/{roleDocId}/series/{pointId}
// - todaysessions/{roleDocId}/items/{itemId}
// - upcomingactivities/{roleDocId}/items/{itemId}
// - messages/{roleDocId}/items/{messageId}
// - topperformers/{roleDocId}/items/{performerId}

export const COLLECTIONS = {
  schedule: (roleDocId: string) => `schedule/${roleDocId}/items`,
  completion: (roleDocId: string) => `completion/${roleDocId}/items`,
  performance: (roleDocId: string) => `performance/${roleDocId}/series`,
  todaysessions: (roleDocId: string) => `todaysessions/${roleDocId}/items`,
  upcomingactivities: (roleDocId: string) => `upcomingactivities/${roleDocId}/items`,
  messages: (roleDocId: string) => `messages/${roleDocId}/items`,
  topperformers: (roleDocId: string) => `topperformers/${roleDocId}/items`,
};

