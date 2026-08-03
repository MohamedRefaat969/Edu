import { useEffect, useRef, useState } from "react";
import { Bell, X, MessageSquare } from "lucide-react";
import type { ConversationItem } from "@shared/api";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

interface NotificationsDropdownProps {
  onNavigate?: () => void;
}

export function NotificationsDropdown({ onNavigate }: NotificationsDropdownProps) {
  const [open, setOpen] = useState(false);
  const [convs, setConvs] = useState<ConversationItem[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/messages", { headers: authHeaders() })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) setConvs(res.data);
      });
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unread = convs.filter((c) => c.unread > 0);
  const total = unread.reduce((s, c) => s + c.unread, 0);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-lg hover:bg-card transition-colors relative"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-foreground" />
        {total > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center">
            {total > 9 ? "9+" : total}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="font-semibold text-foreground text-sm">Notifications</h3>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {unread.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No new notifications
              </div>
            ) : (
              unread.map((c) => (
                <a
                  key={c.id}
                  href="/messages"
                  onClick={onNavigate}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors border-b border-border last:border-0"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{c.lastMessage}</p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{c.lastTime}</span>
                </a>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
