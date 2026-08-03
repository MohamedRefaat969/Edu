import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  BookOpen,
  FileText,
  MessageCircle,
  Settings,
  LogOut,
  X,
  Languages,
  BotMessageSquare,
  CalendarDays,
  Video,
  BarChart3,
  Star,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

interface NavItem {
  name: string;
  key: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number; 
}

type NavSection = { label?: string; items: Omit<NavItem, "badge">[] };

const navSections: NavSection[] = [
  { items: [{ name: "Home", key: "nav.home", href: "/", icon: Home }] },
  {
    label: "nav.learning",
    items: [
      { name: "Classes", key: "nav.classes", href: "/classes", icon: BookOpen },
      { name: "Documents", key: "nav.documents", href: "/documents", icon: FileText },
      { name: "Progress", key: "nav.progress", href: "/progress", icon: BarChart3 },
      { name: "Videos", key: "nav.videos", href: "/videos", icon: Video },
    ],
  },
  {
    label: "nav.tools",
    items: [
      { name: "Translate", key: "nav.translate", href: "/Translate", icon: Languages },
      { name: "Ai", key: "nav.ai", href: "/Ai", icon: BotMessageSquare },
    ],
  },
  {
    items: [
      { name: "Upcoming", key: "nav.upcoming", href: "/upcoming", icon: CalendarDays },
      { name: "Messages", key: "nav.messages", href: "/messages", icon: MessageCircle },
      { name: "Settings", key: "nav.settings", href: "/settings", icon: Settings },
    ],
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

function getHomeHref() {
  const role = localStorage.getItem("role");
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  if (role === "student") return "/student";
  return "/login";
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();
  const [messagesBadge, setMessagesBadge] = useState(() =>
    Number(localStorage.getItem("messagesBadge") || "0")
  );

  const [openSection, setOpenSection] = useState<number | null>(() => {
    const path = location.pathname;
    for (let i = 0; i < navSections.length; i++) {
      if (navSections[i].items.some((item) => {
        if (item.name === "Home") return path === "/admin" || path === "/teacher" || path === "/student";
        return path === item.href;
      })) return i;
    }
    return null;
  });
  const [points, setPoints] = useState(0);
  const role = localStorage.getItem("role");
  const [upcoming, setUpcoming] = useState<{ id: string; title: string; dayOfMonth: number; color: string }[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/points", { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((res) => { if (res.success) setPoints(res.points); })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    fetch("/api/activities")
      .then((r) => r.json())
      .then((json) => { if (json.success) setUpcoming(json.data.slice(0, 3)); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchBadge = () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      fetch("/api/messages", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            const total = res.data.reduce((sum: number, c: any) => sum + (c.unread || 0), 0);
            localStorage.setItem("messagesBadge", String(total));
            setMessagesBadge(total);
          }
        })
        .catch(() => {});
    };
    fetchBadge();
    const interval = setInterval(fetchBadge, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = () => {
      setMessagesBadge(Number(localStorage.getItem("messagesBadge") || "0"));
    };
    window.addEventListener("messagesBadgeUpdate", handler);
    return () => window.removeEventListener("messagesBadgeUpdate", handler);
  }, []);

  const getBadge = (name: string): number | undefined => {
    if (name === "Messages" && messagesBadge > 0) return messagesBadge;
    return undefined;
  };

  const getHref = (item: Omit<NavItem, "badge">) => {
    if (item.name === "Home") {
      return getHomeHref();
    }
    return item.href;
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen z-50 transition-transform duration-300",
          "lg:sticky lg:top-0 lg:translate-x-0",
          "fixed top-0 left-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground">Edulog</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-sidebar-accent rounded-lg"
          >
            <X className="w-5 h-5 text-sidebar-foreground" />
          </button>
        </div>

        {role === "student" && (
        <div className="mx-3 mb-3 px-3 py-2.5 bg-sidebar-accent/50 rounded-lg flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm font-semibold text-sidebar-foreground">{points.toLocaleString()}</span>
          <span className="text-xs text-sidebar-foreground/60">points</span>
        </div>
        )}

        <nav className="flex-1 px-2 space-y-0">
          {navSections.map((section, si) => {
            const isOpen = openSection === si;
            const hasLabel = !!section.label;
            return (
              <div key={si} className={cn(si > 0 && "pt-2 border-t border-sidebar-border")}>
                {hasLabel ? (
                  <button
                    onClick={() => setOpenSection(isOpen ? null : si)}
                    className="flex items-center gap-3 px-3 py-3 w-full text-left rounded-lg hover:bg-sidebar-accent/50 transition-colors"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-sidebar-foreground/40" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-sidebar-foreground/40" />
                    )}
                    <span className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
                      {t(section.label)}
                    </span>
                  </button>
                ) : null}
                {(!hasLabel || isOpen) && (
                  <div className={cn(hasLabel && "ml-1 pl-3 border-l-2 border-sidebar-border/50")}>
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const href = getHref(item);
                      const isActive = location.pathname === href;
                      const badge = getBadge(item.name);
                      return (
                        <Link
                          key={item.key}
                          to={href}
                          onClick={onClose}
                          className={cn(
                            "flex items-center gap-4 px-3 py-3 rounded-lg transition-colors relative",
                            isActive
                              ? "bg-sidebar-accent text-sidebar-accent-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                          )}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="font-medium text-base">{t(item.key)}</span>
                          {badge && (
                            <span className="ml-auto bg-primary text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                              {badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {upcoming.length > 0 && (
          <div className="px-4 py-3 border-t border-sidebar-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">{t("nav.upcoming")}</span>
              <Link to="/upcoming" className="text-xs text-primary hover:underline" onClick={onClose}>
                {t("nav.seeall") || "See all"}
              </Link>
            </div>
            <div className="space-y-1.5">
              {upcoming.map((a) => (
                <Link
                  key={a.id}
                  to="/upcoming"
                  onClick={onClose}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors group"
                >
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center text-[10px] text-white font-bold flex-shrink-0"
                    style={{ backgroundColor: a.color }}
                  >
                    {a.dayOfMonth}
                  </div>
                  <span className="text-xs truncate flex-1">{a.title}</span>
                  <ChevronRight className="w-3 h-3 text-sidebar-foreground/40 group-hover:text-primary transition-colors flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="p-3">
          <button
            onClick={() => {
              const token = localStorage.getItem("token");
              fetch("/api/auth/logout", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
              }).finally(() => {
                localStorage.clear();
                window.location.href = "/login";
              });
            }}
            className="flex items-center gap-3 px-3 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">{t("nav.signout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
