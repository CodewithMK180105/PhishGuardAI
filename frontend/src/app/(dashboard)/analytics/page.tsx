"use client";

import { useEffect, useState } from "react";
import { StatCard } from "@/components/cards/StatCard";
import { ThreatDistribution } from "@/components/charts/ThreatDistribution";
import { ScanHistoryTable } from "@/components/tables/ScanHistoryTable";
import { HistoryService } from "@/services/api/history";
import { useScanHistory } from "@/hooks/useScanHistory";
import { StatusMessage } from "@/components/ui/StatusMessage";

export default function AnalyticsPage() {
  const { scanHistory, stats, threatDistribution, setHistory, clearHistory } = useScanHistory();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await HistoryService.getHistory();
        setHistory(data.history);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to retrieve history logs");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [setHistory]);

  const avgRisk = stats.riskScores.length > 0 
    ? Math.round(stats.riskScores.reduce((a, b) => a + b, 0) / stats.riskScores.length) 
    : 0;

  const distribution = [
    { label: "Critical Threats", percentage: Math.round((threatDistribution.CRITICAL / (stats.total || 1)) * 100), color: "#ef4444" },
    { label: "High Risk", percentage: Math.round((threatDistribution.HIGH / (stats.total || 1)) * 100), color: "#f59e0b" },
    { label: "Medium Risk", percentage: Math.round((threatDistribution.MEDIUM / (stats.total || 1)) * 100), color: "#fbbf24" },
    { label: "Safe verified", percentage: Math.round((stats.safe / (stats.total || 1)) * 100), color: "#22c55e" },
  ];

  return (
    <div className="space-y-8 fade-in">
       <div className="space-y-2">
        <h2 className="text-3xl font-display font-black tracking-tight flex items-center gap-3 text-gray-900 dark:text-gray-100">
          <span className="material-symbols-outlined text-primary text-4xl">analytics</span>
          SECURITY ANALYTICS
        </h2>
        <p className="text-sm font-mono text-gray-600 dark:text-gray-500 uppercase tracking-widest font-bold">Historical Telemetry and Neural Signal Distribution</p>
      </div>

      {error && <StatusMessage type="error" message={error} />}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Scans" value={stats.total} icon="manage_search" trend="+12% VS LAST SESSION" color="primary" />
        <StatCard label="Threats Detected" value={stats.threats} icon="dangerous" color="danger" />
        <StatCard label="Safe URLs" value={stats.safe} icon="verified" color="success" />
        <StatCard label="Avg Risk Score" value={`${avgRisk}/100`} icon="speed" color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ThreatDistribution categories={distribution.filter(c => c.percentage > 0 || c.label === "Safe verified")} />
        </div>
        <div className="lg:col-span-2">
          <ScanHistoryTable history={scanHistory} onClear={clearHistory} />
        </div>
      </div>
    </div>
  );
}
