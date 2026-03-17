"use client";

import { useState } from "react";
import { UrlInput } from "@/components/forms/UrlInput";
import { ThreatBanner } from "@/components/ui/ThreatBanner";
import { ConfidenceBar } from "@/components/ui/ConfidenceBar";
import { FeatureMatrix } from "@/components/ui/FeatureMatrix";
import { ExplanationPanel } from "@/components/ui/ExplanationPanel";
import { RecommendationsPanel } from "@/components/ui/RecommendationsPanel";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { PredictService } from "@/services/api/predict";
import { ScanResult } from "@/types";
import { useScanHistory } from "@/hooks/useScanHistory";

export default function ScannerPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { addToHistory } = useScanHistory();

  const handleScan = async (url: string) => {
    setIsScanning(true);
    setResult(null);
    setError(null);
    
    try {
      const data = await PredictService.scanUrl(url);
      setResult(data);
      addToHistory(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Neural extraction failed. Please verify API connectivity.");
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
          <span className="material-symbols-outlined text-primary text-4xl">radar</span>
          REAL-TIME NEURAL SCANNER
        </h2>
        <p className="text-sm font-mono text-gray-600 dark:text-gray-500 uppercase tracking-widest font-bold">Deploying DQN Agent for Deep Packet URL Inspection</p>
      </div>

      <div className="dark:glass bg-white dark:bg-transparent p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-xl dark:shadow-glow-blue relative overflow-hidden">
        {isScanning && <div className="scanning-bar" />}
        <UrlInput onScan={handleScan} isScanning={isScanning} />
      </div>

      {error && <StatusMessage type="error" message={error} />}

      {isScanning && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4 fade-in">
          <div className="relative h-24 w-24">
            <span className="material-symbols-outlined text-primary text-8xl animate-pulse opacity-10 dark:opacity-20">shield_lock</span>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-4xl scan-pulse">security</span>
            </div>
          </div>
          <div className="text-center space-y-1">
            <div className="text-sm font-display font-black text-primary animate-pulse tracking-widest">EXTRACTING FEATURES...</div>
            <div className="text-[10px] font-mono text-gray-600 dark:text-gray-500 font-bold uppercase">CONSULTING NEURAL NETWORKS V4.2</div>
          </div>
        </div>
      )}

      {!isScanning && !result && !error && (
        <div className="flex flex-col items-center justify-center py-20 opacity-20 hover:opacity-40 transition-opacity grayscale hover:grayscale-0 duration-1000">
          <span className="material-symbols-outlined text-9xl text-primary">security</span>
          <div className="text-center mt-4">
            <div className="text-lg font-display font-black tracking-widest">DEFENSIVE GRID ACTIVE</div>
            <div className="text-xs font-mono uppercase">Waiting for extraction target</div>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-6 slide-up">
          <ThreatBanner 
            isPhishing={result.is_phishing} 
            prediction={result.prediction} 
            confidenceLabel={result.confidence_label} 
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <ConfidenceBar 
                confidence={result.confidence} 
                isPhishing={result.is_phishing} 
                threatLevel={result.threat_level} 
                riskScore={result.risk_score} 
              />
              <FeatureMatrix features={result.features} />
            </div>
            
            <div className="space-y-6">
              <ExplanationPanel 
                summary={result.explanation.summary} 
                sentences={result.explanation.sentences} 
              />
              <RecommendationsPanel 
                isPhishing={result.is_phishing}
                primaryActions={result.recommendation.primary_actions}
                secondaryActions={result.recommendation.secondary_actions}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
