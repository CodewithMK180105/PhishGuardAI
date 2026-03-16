"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

export function useHealthCheck() {
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const data = await api.get("/health");
        setStatus("online");
        setModelLoaded(data.model_loaded);
      } catch (err) {
        setStatus("offline");
        setModelLoaded(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return { status, modelLoaded };
}
