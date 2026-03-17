"use client";

import { useState } from "react";
import { FileDropZone } from "@/components/forms/FileDropZone";
import { VerdictBanner } from "@/components/ui/VerdictBanner";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { DeepfakeService } from "@/services/api/deepfake";
import { DeepfakeResult } from "@/types";

export default function DeepfakePage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DeepfakeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const data = await DeepfakeService.analyzeFile(formData);
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Forensic analysis failed. Media limits or API error.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 fade-in">
      <div className="space-y-2">
        <h2 className="text-3xl font-display font-black tracking-tight flex items-center gap-3 text-gray-900 dark:text-gray-100">
          <span className="material-symbols-outlined text-primary text-4xl">face_retouching_off</span>
          MEDIA FORENSICS
        </h2>
        <p className="text-sm font-mono text-gray-600 dark:text-gray-500 uppercase tracking-widest font-bold">Generative AI Detection and Pixel Consistency Analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="text-xs font-mono text-gray-500 tracking-widest uppercase">Target Acquisition</div>
            <FileDropZone onFileSelect={handleFileSelect} />
          </div>

          <StatusMessage 
            type="info" 
            message="Media analysis uses Sightengine and Resemble AI protocols. Video analysis may take up to 60 seconds." 
          />
        </div>

        <div className="space-y-6">
          {error && <StatusMessage type="error" message={error} />}

          {isAnalyzing && (
            <div className="glass p-12 rounded-3xl border border-white/10 flex flex-col items-center justify-center space-y-6">
               <div className="relative">
                <div className="h-20 w-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-primary text-3xl scan-pulse">biometric_setup</span>
              </div>
              <div className="text-center">
                <div className="text-sm font-display font-medium text-primary animate-pulse uppercase tracking-[0.2em]">Analyzing Media Entropy...</div>
                <div className="text-[10px] font-mono text-gray-500 mt-2">PEER-REVIEWING GENERATIVE MARKERS</div>
              </div>
            </div>
          )}

          {!isAnalyzing && !result && !error && (
            <div className="glass p-20 rounded-3xl border border-white/10 flex flex-col items-center justify-center opacity-30 grayscale">
              <span className="material-symbols-outlined text-7xl text-gray-500">photo_library</span>
              <div className="text-center mt-4 uppercase tracking-widest font-mono text-xs">Awaiting Forensic Target</div>
            </div>
          )}

          {result && (
            <div className="space-y-6 slide-up">
              <VerdictBanner 
                verdict={result.verdict} 
                mediaType={result.media_type} 
                filename={result.filename} 
              />
              
              <div className="glass p-6 rounded-3xl border border-white/10 space-y-6">
                <div className="text-xs font-mono text-gray-500 tracking-widest uppercase">Forensic Evidence</div>
                
                <div className="space-y-6">
                  {result.deepfake_score !== undefined && (
                    <ScoreBar 
                      label="DEEPFAKE PROBABILITY" 
                      sublabel="Sightengine Forensics v2.0"
                      percentage={Math.round(result.deepfake_score * 100)} 
                    />
                  )}
                  
                  {result.genai_score !== undefined && (
                    <ScoreBar 
                      label="GENERATIVE AI SIGNAL" 
                      sublabel="Synthetic Content Classifier"
                      percentage={Math.round(result.genai_score * 100)} 
                    />
                  )}

                  {result.media_type === "audio" && result.audio_fake_pct !== undefined && (
                    <ScoreBar 
                      label="AUDIO CLONING SCORE" 
                      sublabel={`Resemble AI Analysis [${result.audio_label}]`}
                      percentage={Math.round(result.audio_fake_pct)} 
                    />
                  )}
                </div>

                {result.frame_count && (
                  <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-gray-500">
                    <span>FRAMES ANALYZED: {result.frame_count}</span>
                    <span className="text-accent-cyan">PIXEL-LEVEL CONSISTENCY: {result.consistency || "N/A"}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
