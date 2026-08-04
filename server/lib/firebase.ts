import { initializeApp, cert, getApps } from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "fs";
import { resolve } from "path";
import { ensureClockCorrect } from "./clock.js";

ensureClockCorrect().catch(() => {});

const serviceAccountPath = resolve("server/firebase-service-account.json");

function loadServiceAccount(): any {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_B64) {
    return JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_B64, "base64").toString("utf-8"));
  }
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
    const unquoted =
      raw.startsWith('"') && raw.endsWith('"')
        ? JSON.parse(raw)
        : raw;
    return typeof unquoted === "string" ? JSON.parse(unquoted) : unquoted;
  }
  return JSON.parse(readFileSync(serviceAccountPath, "utf-8"));
}

let app: any;
function initApp() {
  if (app) return app;
  const serviceAccount = loadServiceAccount();
  app = initializeApp({ credential: cert(serviceAccount) });
  return app;
}

const firestore = getFirestore(initApp());
export const auth = getAuth(initApp());

const readCache = new Map<string, { data: any; expiry: number }>();
const TTL = 60000;

let cacheId = 0;

function wrapQueryGet(query: any): any {
  const origGet = query.get.bind(query);
  const key = `q${++cacheId}`;
  query.get = async () => {
    const cached = readCache.get(key);
    if (cached && Date.now() < cached.expiry) return cached.data;
    const snap = await origGet();
    readCache.set(key, { data: snap, expiry: Date.now() + TTL });
    return snap;
  };
  return query;
}

const chainableMethods = new Set(["where", "orderBy", "limit", "offset", "select", "startAt", "startAfter", "endAt", "endAfter"]);

const queryHandler = {
  get(target: any, prop: string) {
    if (prop === "get") {
      const origGet = target.get.bind(target);
      const key = `q${++cacheId}`;
      return async () => {
        const cached = readCache.get(key);
        if (cached && Date.now() < cached.expiry) return cached.data;
        const snap = await origGet();
        readCache.set(key, { data: snap, expiry: Date.now() + TTL });
        return snap;
      };
    }
    if (chainableMethods.has(prop)) {
      return (...args: any[]) => wrapQueryGet(target[prop](...args));
    }
    if (typeof target[prop] === "function") {
      return target[prop].bind(target);
    }
    return target[prop];
  },
};

const collectionHandler = {
  get(target: any, prop: string) {
    if (prop === "doc") {
      return (docPath: string) => {
        const docRef = target.doc(docPath);
        const key = `doc:${docPath}`;
        const origGet = docRef.get.bind(docRef);
        docRef.get = async () => {
          const cached = readCache.get(key);
          if (cached && Date.now() < cached.expiry) return cached.data;
          const snap = await origGet();
          readCache.set(key, { data: snap, expiry: Date.now() + TTL });
          return snap;
        };
        return docRef;
      };
    }
    if (chainableMethods.has(prop)) {
      return (...args: any[]) => {
        const query = target[prop](...args);
        return new Proxy(query, queryHandler);
      };
    }
    if (typeof target[prop] === "function") {
      return target[prop].bind(target);
    }
    return target[prop];
  },
};

const rootHandler = {
  get(target: any, prop: string) {
    if (prop === "collection") {
      return (name: string) => {
        const collRef = target.collection(name);
        return new Proxy(collRef, collectionHandler);
      };
    }
    if (typeof target[prop] === "function") {
      return target[prop].bind(target);
    }
    return target[prop];
  },
};

export const db = new Proxy(firestore, rootHandler as any);
