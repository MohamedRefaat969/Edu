import { useEffect, useState } from "react";
import { getDocs, query, orderBy, limit, collection, type QueryConstraint } from "firebase/firestore";
import { getDb } from "./firebase";

export type DashboardItem<T> = T & { id?: string };

async function readCollection<T>(path: string, constraints: QueryConstraint[] = []) {
  const db = getDb();
  const colRef = collection(db, path);
  const q = constraints.length ? query(colRef, ...constraints) : query(colRef);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) })) as DashboardItem<T>[];
}

export function useDashboardCollection<T>(
  path: string,
  options?: { orderField?: string; limitCount?: number }
) {
  const [data, setData] = useState<DashboardItem<T>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const constraints: QueryConstraint[] = [];
        if (options?.orderField) constraints.push(orderBy(options.orderField));
        if (options?.limitCount) constraints.push(limit(options.limitCount));

        const items = await readCollection<T>(path, constraints);
        if (!cancelled) setData(items);
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [path, options?.orderField, options?.limitCount]);

  return { data, loading, error };
}


