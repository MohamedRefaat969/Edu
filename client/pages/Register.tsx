import { useState } from "react";
import { BookOpen, UserPlus, Loader2, Mail, User, GraduationCap, Presentation, Info, Mars, Venus } from "lucide-react";
import type { ApiResponse, LoginResponse } from "@shared/api";

const PASSWORD_MAP = { student: "student123", teacher: "teacher123" } as const;

const Register = () => {
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const password = PASSWORD_MAP[role];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !displayName.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, displayName: displayName.trim(), role, gender }),
      });
      const json: ApiResponse<LoginResponse> = await res.json();

      if (json.success && json.data) {
        localStorage.setItem("token", json.data.token);
        localStorage.setItem("role", json.data.role);
        localStorage.setItem("displayName", json.data.displayName);
        localStorage.setItem("email", json.data.email);
        const route = json.data.role === "admin" ? "/admin" : json.data.role === "teacher" ? "/teacher" : "/student";
        window.location.href = route;
      } else {
        setError(json.error || "Registration failed");
      }
    } catch {
      setError("Connection error. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
          <BookOpen className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-foreground tracking-tight">
          Edu<span className="text-primary">Log</span>
        </h1>
      </div>

      <div className="bg-card border border-border rounded-3xl p-8 w-full max-w-sm shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
          <p className="text-muted-foreground text-sm mt-1">Join EduLog today</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Your full name"
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setError(""); }}
                className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                placeholder="you@edulog.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Gender</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGender("male")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  gender === "male"
                    ? "bg-primary text-white border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                <Mars className="w-4 h-4" />
                Male
              </button>
              <button
                type="button"
                onClick={() => setGender("female")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  gender === "female"
                    ? "bg-primary text-white border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                <Venus className="w-4 h-4" />
                Female
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  role === "student"
                    ? "bg-primary text-white border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("teacher")}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  role === "teacher"
                    ? "bg-primary text-white border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50"
                }`}
              >
                <Presentation className="w-4 h-4" />
                Teacher
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20">
            <Info className="w-4 h-4 text-primary shrink-0" />
            <p className="text-xs text-muted-foreground">
              Your password is: <span className="text-primary font-mono font-semibold">{password}</span>
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-400 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !email.trim() || !displayName.trim()}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : "Create Account"}
          </button>

          <div className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <a href="/login" className="text-primary hover:underline">Sign in</a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
