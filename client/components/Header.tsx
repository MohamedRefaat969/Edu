import { useState, useRef, useEffect } from "react";
import { Search, Sun, Moon, Menu, LogOut, Settings } from "lucide-react";
import { useTheme } from "next-themes";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  onMenuClick?: () => void;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Header({ onMenuClick }: HeaderProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const displayName = localStorage.getItem("displayName") || "User";
  const initials = getInitials(displayName);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ documents: any[]; classes: any[] } | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const doSearch = (q: string) => {
    setSearchQuery(q);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!q.trim()) { setSearchResults(null); setShowSearch(false); return; }
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        if (json.success) { setSearchResults(json.data); setShowSearch(true); }
      } catch {}
    }, 300);
  };

  const handleSignOut = () => {
    const token = localStorage.getItem("token");
    fetch("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).finally(() => {
      localStorage.clear();
      window.location.href = "/login";
    });
  };

  return (
    <header className="h-16 border-b border-border bg-background px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-card transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </button>

        <div className="flex-1 max-w-xl relative" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => doSearch(e.target.value)}
              placeholder="Search Courses, Documents, Activities..."
              className="w-full bg-card border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {showSearch && searchResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-xl z-50 max-h-80 overflow-y-auto">
              {searchResults.documents.length === 0 && searchResults.classes.length === 0 && (
                <p className="px-4 py-3 text-sm text-muted-foreground">No results found</p>
              )}
              {searchResults.documents.length > 0 && (
                <div className="px-4 py-2 border-b border-border">
                  <p className="text-xs text-muted-foreground font-medium mb-1">Documents</p>
                  {searchResults.documents.map((d: any) => (
                    <button
                      key={d.id}
                      onClick={() => { setShowSearch(false); setSearchQuery(""); navigate("/documents"); }}
                      className="w-full text-left px-2 py-1.5 rounded-lg text-sm text-foreground hover:bg-secondary/50 transition-colors"
                    >
                      {d.icon || "📄"} {d.title}
                    </button>
                  ))}
                </div>
              )}
              {searchResults.classes.length > 0 && (
                <div className="px-4 py-2">
                  <p className="text-xs text-muted-foreground font-medium mb-1">Classes</p>
                  {searchResults.classes.map((c: any) => (
                    <button
                      key={c.id}
                      onClick={() => { setShowSearch(false); setSearchQuery(""); navigate("/classes"); }}
                      className="w-full text-left px-2 py-1.5 rounded-lg text-sm text-foreground hover:bg-secondary/50 transition-colors"
                    >
                      📚 {c.name} {c.subject && `- ${c.subject}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4 ml-4">
        <button
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="p-2 rounded-lg hover:bg-card transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-foreground" />
          ) : (
            <Moon className="w-5 h-5 text-foreground" />
          )}
        </button>

        <NotificationsDropdown />

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 ml-2 cursor-pointer"
          >
            <div className="hidden sm:flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {initials}
              </div>
              <div className="hidden md:flex items-center gap-1">
                <span className="text-sm font-medium text-foreground">
                  {displayName}
                </span>
                <svg
                  className="w-4 h-4 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
            <div className="sm:hidden w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              {initials}
            </div>
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-medium text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground">{localStorage.getItem("email") || ""}</p>
              </div>
              <button
                onClick={() => { setShowMenu(false); navigate("/settings"); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-secondary/50 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
