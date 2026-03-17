"use client";

import { useState } from "react";
import { ThreatBanner } from "@/components/ui/ThreatBanner";
import { ConfidenceBar } from "@/components/ui/ConfidenceBar";
import { FeatureMatrix } from "@/components/ui/FeatureMatrix";
import { ExplanationPanel } from "@/components/ui/ExplanationPanel";
import { RecommendationsPanel } from "@/components/ui/RecommendationsPanel";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { API_BASE } from "@/lib/constants";


interface MessageAnalysisResult {
  risk_score: number;
  risk_level: string;
  model_confidence: number;
  explanation: string;
  detected_threat_signals: string[];
  risky_phrases: string[];
  transformer_score?: number;
  tfidf_score?: number;
}

export default function MessageScannerPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<MessageAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsScanning(true);
    setResult(null);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE}/api/analyze-message`, {
        method: "POST",

        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() })
      });
      
      if (!response.ok) {
        throw new Error("Failed to analyze message");
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Message analysis failed. Please verify API connectivity.");
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-2">
        <h2 className="text-3xl font-display font-black tracking-tight flex items-center gap-3 text-gray-900 dark:text-gray-100">
          <span className="material-symbols-outlined text-primary text-4xl">chat_paste</span>
          AI MESSAGE ANALYZER
        </h2>
        <p className="text-sm font-mono text-gray-600 dark:text-gray-500 uppercase tracking-widest font-bold">
          DistilBERT Sequence Classification & Heuristic Scans
        </p>
      </div>

      <div className="dark:glass bg-white dark:bg-transparent p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-xl dark:shadow-glow-blue relative overflow-hidden">
        {isScanning && <div className="scanning-bar" />}
        
        <form onSubmit={handleScan} className="relative z-10">
          <div className="relative group">
            <textarea
              id="message-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste suspicious SMS, Email, or Social Media message here..."
              disabled={isScanning}
              rows={5}
              className="w-full bg-white dark:bg-black/40 border border-gray-300 dark:border-white/10 rounded-2xl px-6 py-4 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-600 focus:outline-none focus:border-primary/50 dark:focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all font-mono text-sm resize-none"
            />
            <button
              type="submit"
              disabled={!message.trim() || isScanning}
              className="mt-4 w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold tracking-widest text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group-hover:glow-blue float-right"
            >
              {isScanning ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-lg">sync</span>
                  ANALYZING
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">troubleshoot</span>
                  ANALYZE
                </>
              )}
            </button>
            <div className="clear-both"></div>
          </div>
        </form>
      </div>

      {error && <StatusMessage type="error" message={error} />}

      {isScanning && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4 fade-in">
          <div className="relative h-24 w-24">
            <span className="material-symbols-outlined text-primary text-8xl animate-pulse opacity-10 dark:opacity-20">memory</span>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-4xl scan-pulse">sync</span>
            </div>
          </div>
          <div className="text-center space-y-1">
            <div className="text-sm font-display font-black text-primary animate-pulse tracking-widest">RUNNING DISTILBERT INFERENCE...</div>
            <div className="text-[10px] font-mono text-gray-600 dark:text-gray-500 font-bold uppercase">CHECKING HEURISTICS & TF-IDF SCORE</div>
          </div>
        </div>
      )}

      {!isScanning && !result && !error && (
        <div className="flex flex-col items-center justify-center py-20 opacity-20 hover:opacity-40 transition-opacity grayscale hover:grayscale-0 duration-1000">
          <span className="material-symbols-outlined text-9xl text-primary">forum</span>
          <div className="text-center mt-4">
            <div className="text-lg font-display font-black tracking-widest">MESSAGE SCANNER READY</div>
            <div className="text-xs font-mono uppercase">Waiting for input text</div>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-6 slide-up">
          <ThreatBanner 
            isPhishing={result.risk_score > 50} 
            prediction={result.risk_score > 50 ? "phishing" : "safe"} 
            confidenceLabel={result.model_confidence > 0.8 ? "High" : result.model_confidence > 0.5 ? "Medium" : "Low"} 
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <ConfidenceBar 
                confidence={result.model_confidence || 0} 
                isPhishing={result.risk_score > 50} 
                threatLevel={result.risk_level === "UNKNOWN" || result.risk_level === "ERROR" ? "LOW" : result.risk_level.toUpperCase()} 
                riskScore={result.risk_score || 0} 
              />
              <FeatureMatrix features={{
                 "TF-IDF Match Score": result.tfidf_score || 0,
                 "DistilBERT Score": result.transformer_score || 0,
                 "Rule Signals Count": result.detected_threat_signals?.length || 0,
                 "Risky Phrases Found": result.risky_phrases?.length || 0
              }} />
            </div>
            
            <div className="space-y-6">
              <ExplanationPanel 
                summary={result.explanation} 
                sentences={result.detected_threat_signals?.length > 0 ? [`Threat Signals: ${result.detected_threat_signals.join(", ")}`] : []} 
              />
              
              <RecommendationsPanel 
                isPhishing={result.risk_score > 50}
                primaryActions={
                  result.risk_score > 60
                  ? ["Do not click any links in this message.", "Do not reply or call the sender.", "Delete the message immediately."]
                  : result.risk_score >= 35
                  ? ["Verify the sender's identity through official channels.", "Be cautious of any links or attachments."]
                  : ["No immediate threat detected.", "Normal precautions apply."]
                }
                secondaryActions={
                  result.risky_phrases?.length 
                  ? [`Avoided risky phrases: ${result.risky_phrases.join(", ")}`]
                  : ["No risky phrases detected."]
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
