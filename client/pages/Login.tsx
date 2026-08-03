import { useState, useEffect, useRef } from "react";
import { BookOpen, LogIn, Eye, EyeOff, Loader2, Mail, Lock, UserPlus } from "lucide-react";
import type { ApiResponse, LoginResponse } from "@shared/api";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "your-google-client-id.apps.googleusercontent.com";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: { theme?: string; size?: string; width?: string }) => void;
        };
      };
    };
  }
}

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const afterLogin = (data: LoginResponse) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("displayName", data.displayName);
    localStorage.setItem("email", data.email);
    const route = data.role === "admin" ? "/admin" : data.role === "teacher" ? "/teacher" : "/student";
    window.location.href = route;
  };

  // Load Google Sign-In
  useEffect(() => {
    if (GOOGLE_CLIENT_ID.startsWith("your-google")) return;
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      if (!window.google || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          setGoogleLoading(true);
          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential }),
            });
            const json: ApiResponse<LoginResponse> = await res.json();
            if (json.success && json.data) afterLogin(json.data);
            else setError(json.error || "Google sign-in failed");
          } catch {
            setError("Connection error");
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, { theme: "outline", size: "large", width: "280" });
    };
    document.body.appendChild(script);
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.trim() || !password.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json: ApiResponse<LoginResponse> = await res.json();

      if (json.success && json.data) {
        if (remember) localStorage.setItem("rememberedEmail", email.trim());
        else localStorage.removeItem("rememberedEmail");
        afterLogin(json.data);
      } else {
        setError(json.error || "Invalid email or password");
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
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Welcome Back</h2>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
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
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                className="w-full bg-background border border-border rounded-xl pl-10 pr-10 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !email.trim() || !password.trim()}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : "Sign In"}
          </button>

          <div className="text-center text-xs text-muted-foreground mt-2">
            <a href="#" className="hover:text-primary transition-colors">Forgot password?</a>
          </div>

          <a
            href="/register"
            className="w-full py-3 rounded-xl border border-primary text-primary font-semibold hover:bg-primary/10 transition-colors flex items-center justify-center gap-2 mt-3"
          >
            <UserPlus className="w-4 h-4" />
            Sign Up
          </a>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          {GOOGLE_CLIENT_ID.startsWith("your-google") ? (
            <p className="text-xs text-muted-foreground text-center">
              Google Sign-In — set <code className="text-primary">VITE_GOOGLE_CLIENT_ID</code> in .env
            </p>
          ) : (
            <div className="flex justify-center">
              {googleLoading ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : <div ref={googleBtnRef} />}
            </div>
          )}
        </form>

      </div>
    </div>
  );
};

export default Login;
