"use client";

import { useState, useMemo } from "react";
import { ScanEntry, ScanResult, Stats, ThreatDistribution } from "@/types";

export function useScanHistory() {
  const [scanHistory, setScanHistory] = useState<ScanEntry[]>([]);

  const stats = useMemo<Stats>(() => {
    const risks = scanHistory.map(s => s.risk_score);
    return {
      total: scanHistory.length,
      threats: scanHistory.filter(s => s.is_phishing).length,
      safe: scanHistory.filter(s => !s.is_phishing).length,
      riskScores: risks,
    };
  }, [scanHistory]);

  const threatDistribution = useMemo<ThreatDistribution>(() => {
    const dist = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    scanHistory.forEach(s => {
      const level = s.threat_level as keyof ThreatDistribution;
      if (dist[level] !== undefined) dist[level]++;
    });
    return dist;
  }, [scanHistory]);

  const addToHistory = (result: ScanResult) => {
    const entry: ScanEntry = {
      url: result.url,
      prediction: result.prediction,
      is_phishing: result.is_phishing,
      confidence: result.confidence,
      threat_level: result.threat_level,
      risk_score: result.risk_score,
      time: result.detection_time,
    };
    setScanHistory(prev => [entry, ...prev]);
  };

  const setHistory = (entries: ScanEntry[]) => {
    setScanHistory(entries);
  };

  const clearHistory = () => {
    setScanHistory([]);
  };

  return { 
    scanHistory, 
    stats, 
    threatDistribution,
    addToHistory, 
    setHistory,
    clearHistory 
  };
}
