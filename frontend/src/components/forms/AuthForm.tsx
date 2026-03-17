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
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm group-focus-within:text-primary transition-colors">alternate_email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@security.local"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
            />
          </div>

          <div className="relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm group-focus-within:text-primary transition-colors">lock</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Access Key"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
            />
          </div>

          {mode === "signup" && (
            <div className="relative group slide-up">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm group-focus-within:text-primary transition-colors">shield</span>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Access Key"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm font-mono text-gray-200 focus:outline-none focus:border-primary focus:glow-blue transition-all"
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
