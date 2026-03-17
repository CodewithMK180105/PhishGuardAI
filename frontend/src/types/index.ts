export interface ScanResult {
  url: string;
  prediction: "phishing" | "safe";
  is_phishing: boolean;
  confidence: number;
  confidence_label: "High" | "Medium" | "Low";
  threat_level: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  risk_score: number;
  features: Record<string, string | number | boolean>;
  explanation: {
    sentences: string[];
    summary: string;
    explanation_count: number;
  };
  recommendation: {
    primary_actions: string[];
    secondary_actions: string[];
    escalate: boolean;
    badge_text: string;
    severity_color: string;
  };
  detection_time: string;
}

export interface ScanEntry {
  url: string;
  prediction: string;
  is_phishing: boolean;
  confidence: number;
  threat_level: string;
  risk_score: number;
  time: string;
}

export interface DeepfakeResult {
  media_type: "image" | "video" | "audio";
  deepfake_score?: number;
  genai_score?: number;
  verdict: "LIKELY FAKE" | "LIKELY AUTHENTIC" | "UNCERTAIN";
  filename?: string;
  frame_count?: number;
  audio_fake_pct?: number;
  audio_label?: string;
  consistency?: string;
}

export interface Stats {
  total: number;
  threats: number;
  safe: number;
  riskScores: number[];
}

export interface ThreatDistribution {
  CRITICAL: number;
  HIGH: number;
  MEDIUM: number;
  LOW: number;
}
