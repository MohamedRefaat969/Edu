const REAL_TIME_SOURCES: Array<() => Promise<number>> = [
  async () => {
    const r = await fetch("https://worldtimeapi.org/api/ip", { signal: AbortSignal.timeout(6000) });
    const d = await r.json();
    return Date.parse(d.datetime);
  },
  async () => {
    const r = await fetch("https://www.google.com", { signal: AbortSignal.timeout(6000) });
    const header = r.headers.get("date");
    return header ? Date.parse(header) : NaN;
  },
  async () => {
    const r = await fetch("https://timeapi.io/api/time/current/zone?timeZone=UTC", { signal: AbortSignal.timeout(6000) });
    const d = await r.json();
    return Date.parse(d.dateTime + "Z");
  },
];

async function getRealTimeMs(): Promise<number | null> {
  for (const src of REAL_TIME_SOURCES) {
    try {
      const ms = await src();
      if (!Number.isNaN(ms) && ms > 0) return ms;
    } catch {
      // try next source
    }
  }
  return null;
}

export function patchClock(offsetMs: number): void {
  if (Math.abs(offsetMs) < 60000) return;
  const RealDate = Date;
  const realNow = () => RealDate.now() + offsetMs;

  function PatchedDate(this: unknown, ...args: any[]): any {
    if (new.target) {
      if (args.length === 0) {
        return new RealDate(realNow());
      }
      return Reflect.construct(RealDate, args);
    }
    return new RealDate(realNow()).toString();
  }
  (PatchedDate as any).now = () => realNow();
  (PatchedDate as any).parse = RealDate.parse;
  (PatchedDate as any).UTC = RealDate.UTC;
  PatchedDate.prototype = RealDate.prototype;
  Object.setPrototypeOf(PatchedDate, RealDate);
  globalThis.Date = PatchedDate as any;
}

export async function ensureClockCorrect(): Promise<void> {
  try {
    const real = await getRealTimeMs();
    if (real === null) {
      console.warn("[clock] Could not determine real time; assuming system clock is correct.");
      return;
    }
    const offset = real - Date.now();
    if (Math.abs(offset) >= 60000) {
      console.log(`[clock] System clock off by ${Math.round(offset / 1000)}s. Patching global Date offset.`);
      patchClock(offset);
    } else {
      console.log(`[clock] System clock OK (offset ${Math.round(offset / 1000)}s).`);
    }
  } catch (e) {
    console.warn("[clock] Clock check failed:", (e as Error)?.message);
  }
}
