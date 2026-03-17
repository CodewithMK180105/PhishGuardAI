"use client";

import { useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useAuth } from "@/hooks/useAuth";
import { AuthService } from "@/services/api/auth";
import { StatusMessage } from "@/components/ui/StatusMessage";

export function AuthForm() {
  const { login } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success" | "warning"; message: string } | null>(null);
  const [captchaRequired, setCaptchaRequired] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (mode === "signup" && password !== confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match" });
      return;
    }

    setLoading(true);
    try {
      const payload = { email, password, captcha_token: captchaToken || undefined };
      
      if (mode === "login") {
        const data = await AuthService.login(payload);
        if (data.token) {
          login(data.token, data.email);
          setStatus({ type: "success", message: "Neural Access Granted. Redirecting..." });
        }
      } else {
        await AuthService.signup(payload);
        setStatus({ type: "success", message: "Registration successful. Please sign in." });
        setMode("login");
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Authentication failed";
      if (errorMessage === "captcha_required") {
        setCaptchaRequired(true);
        setStatus({ type: "warning", message: "Neural Verification Required: Please complete the CAPTCHA." });
      } else if (errorMessage === "ip_throttled") {
        setStatus({ type: "error", message: "IP Blocked: Too many failed attempts. Try again in 1 hour." });
      } else {
        setStatus({ type: "error", message: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 glass p-8 rounded-3xl border border-white/10">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-display font-black tracking-tighter gradient-text">PHISHGUARD AI</h1>
        <p className="text-xs font-mono text-gray-500 tracking-[0.2em] uppercase">Neural Defense Protocol v4.0</p>
      </div>

      <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
        <button
          onClick={() => setMode("login")}
          className={`flex-1 py-2 text-xs font-mono rounded-lg transition-all ${mode === "login" ? "bg-primary text-white shadow-lg" : "text-gray-500 hover:text-gray-300"}`}
        >
          SIGN IN
        </button>
        <button
          onClick={() => setMode("signup")}
          className={`flex-1 py-2 text-xs font-mono rounded-lg transition-all ${mode === "signup" ? "bg-primary text-white shadow-lg" : "text-gray-500 hover:text-gray-300"}`}
        >
          REGISTER
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ENTER SYSTEM IDENTIFIER"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
            />
          </div>

          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="ENTER DECRYPTION KEY"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
            />
          </div>

          {mode === "signup" && (
            <div className="relative group slide-up">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
              </div>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="RE-VERIFY DECRYPTION KEY"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
              />
            </div>
          )}
        </div>

        {captchaRequired && (
          <div className="flex justify-center slide-up">
            <ReCAPTCHA
              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"}
              onChange={setCaptchaToken}
              theme="dark"
            />
          </div>
        )}

        {status && <StatusMessage type={status.type} message={status.message} />}

        <button
          type="submit"
          disabled={loading || (captchaRequired && !captchaToken)}
          className="w-full py-4 bg-primary hover:bg-primary/80 disabled:opacity-50 text-white font-display font-bold rounded-xl transition-all shadow-xl flex justify-center items-center gap-2 overflow-hidden relative group"
        >
          {loading && <div className="scanning-bar opacity-50" />}
          <span className="relative z-10">{loading ? "PROCESSING..." : mode === "login" ? "INITIALIZE ACCESS" : "GENERATE PROTOCOL"}</span>
        </button>
      </form>
    </div>
  );
}
