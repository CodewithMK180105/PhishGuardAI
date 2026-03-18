export const API_BASE = "http://localhost:5000"; // Fixed for local dev to avoid blank API_BASE issues
// export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const FEATURE_DISPLAY_NAMES: Record<string, string> = {
  url_length: "URL Length",
  dot_count: "Dot Count",
  has_https: "HTTPS",
  has_ip: "IP Address",
  is_shortened: "URL Shortener",
  slash_count: "Slash Count",
};

export const THREAT_LEVEL_COLORS: Record<string, string> = {
  CRITICAL: "danger",
  HIGH: "warning",
  MEDIUM: "accent-amber",
  LOW: "success",
  SAFE: "success",
};
