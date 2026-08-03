import { useEffect } from "react";

export function ActivityHeartbeat() {
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const beat = async () => {
      try {
        await fetch("/api/stats/heartbeat", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore
      }
    };

    const timer = setTimeout(beat, 5000);
    const interval = setInterval(beat, 30000);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, []);

  return null;
}
