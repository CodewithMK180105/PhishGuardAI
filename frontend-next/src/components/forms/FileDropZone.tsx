"use client";

import { useState, useRef } from "react";
import { formatBytes } from "@/lib/utils";

interface FileDropZoneProps {
  onFileSelect: (file: File) => void;
  acceptedTypes?: string;
}

export function FileDropZone({ onFileSelect, acceptedTypes }: FileDropZoneProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFile = (file: File) => {
    if (file.type.startsWith("audio")) {
      alert("Audio files are currently not supported for direct forensic analysis.");
      return;
    }
    setSelectedFile(file);
    onFileSelect(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer group rounded-2xl border-2 border-dashed transition-all duration-300 p-12 text-center overflow-hidden
          ${isDragging ? "border-primary bg-primary/5 glow-blue" : "border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 hover:border-primary/30"}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          accept={acceptedTypes}
          className="hidden" 
        />
        
        <div className="space-y-4 relative z-10">
          <div className="flex justify-center">
            <span className={`material-symbols-outlined text-5xl transition-transform duration-300 ${isDragging ? "translate-y-[-10px] text-primary" : "text-gray-400 dark:text-gray-500 group-hover:text-primary"}`}>
              cloud_upload
            </span>
          </div>
          <div>
            <div className="text-sm font-display font-medium text-gray-900 dark:text-gray-300">
              Drag & Drop Forensic Targets
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-500 font-mono mt-1">
              Supports JPEG, PNG, WEBP, MP4, MOV (Limit 20MB)
            </div>
          </div>
        </div>

        {isDragging && <div className="scanning-bar" />}
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20 slide-up">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">
              {selectedFile.type.startsWith("video") ? "movie" : "image"}
            </span>
            <div>
              <div className="text-xs font-medium text-gray-900 dark:text-gray-200 truncate max-w-[200px]">{selectedFile.name}</div>
              <div className="text-[10px] font-mono text-gray-500 uppercase">{formatBytes(selectedFile.size)} | {selectedFile.type.split("/")[1]}</div>
            </div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); clearFile(); }}
            className="p-2 text-gray-500 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}
    </div>
  );
}
