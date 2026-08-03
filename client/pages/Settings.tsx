import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Settings, User, Bell, Palette, Globe, Moon, Sun, LogOut, Shield, Mail, Save, Check, Users, Trash2, Plus, X, Clock } from "lucide-react";
import { useTheme } from "next-themes";
import { useLanguage } from "@/lib/i18n";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { t, language, setLanguage, isRtl } = useLanguage();
  const isDark = theme === "dark";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);
  const role = localStorage.getItem("role") || "";
  const storedName = localStorage.getItem("displayName") || "";
  const isAdmin = role === "admin";
  const isTeacher = role === "teacher";
  const [studentActivity, setStudentActivity] = useState<any[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [userList, setUserList] = useState<any[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"student" | "teacher">("student");
  const [newGender, setNewGender] = useState<"male" | "female">("male");
  const [userError, setUserError] = useState("");

  useEffect(() => {
    setDisplayName(storedName);
    setEmail(localStorage.getItem("email") || storedName.toLowerCase().replace(/\s+/g, ".") + "@edu.log");
    setNotifications(localStorage.getItem("notifications") !== "false");
    if (isAdmin) fetchUsers();
    if (isTeacher || isAdmin) fetchStudentActivity();
  }, []);

  const fetchStudentActivity = async () => {
    setActivityLoading(true);
    try {
      const res = await fetch("/api/teacher/student-activity", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const json = await res.json();
      if (json.success) setStudentActivity(json.data);
    } catch {}
    setActivityLoading(false);
  };

  const formatTimeAgo = (lastActive: string | null) => {
    if (!lastActive) return t("settings.neverActive");
    const diff = Date.now() - new Date(lastActive).getTime();
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days > 0) return `${days}d ${hours}h ${t("settings.ago")}`;
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (hours > 0) return `${hours}h ${minutes}m ${t("settings.ago")}`;
    if (minutes > 0) return `${minutes}m ${t("settings.ago")}`;
    return t("settings.justNow");
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const json = await res.json();
      if (json.success) setUserList(json.data);
    } catch {}
  };

  const handleAddUser = async () => {
    setUserError("");
    if (!newEmail || !newPassword || !newName) {
      setUserError("All fields are required");
      return;
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ email: newEmail, password: newPassword, displayName: newName, role: newRole, gender: newGender }),
      });
      const json = await res.json();
      if (json.success) {
        setShowAddUser(false);
        setNewEmail("");
        setNewPassword("");
        setNewName("");
        setNewRole("student");
        fetchUsers();
      } else {
        setUserError(json.error || "Failed to add user");
      }
    } catch {
      setUserError("Connection error");
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Delete user ${email}?`)) return;
    try {
      await fetch(`/api/admin/users/${encodeURIComponent(email)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      fetchUsers();
    } catch {}
  };

  const handleSave = () => {
    localStorage.setItem("displayName", displayName);
    localStorage.setItem("email", email);
    localStorage.setItem("notifications", String(notifications));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 max-w-3xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">{t("settings.title")}</h1>
              <p className="text-sm text-muted-foreground">{t("settings.subtitle")}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">{t("settings.profile")}</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground block mb-1.5">{t("settings.displayName")}</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1.5">{t("settings.email")}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted rounded-xl px-4 py-3">
                  <Shield className="w-4 h-4" />
                  <span>{t("settings.role")}: <strong className="text-foreground capitalize">{role}</strong></span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Palette className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">{t("settings.appearance")}</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isDark ? <Moon className="w-5 h-5 text-muted-foreground" /> : <Sun className="w-5 h-5 text-muted-foreground" />}
                    <span className="text-foreground">{t("settings.darkMode")}</span>
                  </div>
                  <button
                    onClick={() => setTheme(isDark ? "light" : "dark")}
                    className={`relative w-12 h-6 rounded-full transition-colors ${isDark ? "bg-primary" : "bg-muted"}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isDark ? "translate-x-6" : "translate-x-0.5"}`} />
                  </button>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-1.5">{t("settings.language")}</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as "english" | "arabic" | "french")}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="english">{t("lang.english")}</option>
                    <option value="arabic">{t("lang.arabic")}</option>
                    <option value="french">{t("lang.french")}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Bell className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">{t("settings.notifications")}</h2>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-foreground">{t("settings.pushNotifications")}</span>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${notifications ? "bg-primary" : "bg-muted"}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications ? "translate-x-6" : "translate-x-0.5"}`} />
                </button>
              </div>
            </div>

            {(isTeacher || isAdmin) && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">{t("settings.studentActivity")}</h2>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {activityLoading ? (
                    <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
                  ) : studentActivity.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("common.noData")}</p>
                  ) : (
                    studentActivity.map((s: any) => (
                      <div key={s.email} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">{s.displayName}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground truncate">{s.email}</p>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${s.role === "teacher" ? "bg-primary/20 text-primary" : "bg-muted-foreground/20 text-muted-foreground"}`}>
                              {s.role}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{formatTimeAgo(s.lastActive)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {isAdmin && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">{t("settings.userManagement")}</h2>
                  </div>
                  <button
                    onClick={() => setShowAddUser(!showAddUser)}
                    className="flex items-center gap-1 text-sm bg-primary text-white px-3 py-1.5 rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    {showAddUser ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {showAddUser ? t("settings.cancel") : t("settings.addUser")}
                  </button>
                </div>

                {showAddUser && (
                  <div className="mb-4 p-4 bg-muted rounded-xl space-y-3">
                      <input
                        type="text"
                        placeholder={t("settings.displayName")}
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <input
                        type="email"
                        placeholder={t("settings.email")}
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <input
                        type="password"
                        placeholder={t("settings.password")}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as "student" | "teacher")}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="student">{t("settings.student")}</option>
                        <option value="teacher">{t("settings.teacher")}</option>
                      </select>
                      <select
                        value={newGender}
                        onChange={(e) => setNewGender(e.target.value as "male" | "female")}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    {userError && <p className="text-xs text-destructive">{userError}</p>}
                    <button
                      onClick={handleAddUser}
                      className="w-full py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      {t("settings.addUser")}
                    </button>
                  </div>
                )}

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {userList.map((u: any) => (
                    <div key={u.email} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">{u.displayName}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email} · <span className="capitalize">{u.role}</span></p>
                      </div>
                      <button
                        onClick={() => handleDeleteUser(u.email)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors flex-shrink-0 ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleSave}
              className="w-full py-3 rounded-2xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
            >
              {saved ? <><Check className="w-4 h-4" /> {t("settings.saved")}</> : <><Save className="w-4 h-4" /> {t("settings.save")}</>}
            </button>

            <button
              onClick={handleSignOut}
              className="w-full py-3 rounded-2xl bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              {t("settings.signOut")}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
