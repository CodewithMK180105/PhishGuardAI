import { api } from "@/lib/api";
import { ScanResult } from "@/types";

export const PredictService = {
  scanUrl: (url: string): Promise<ScanResult> =>
    api.post("/predict", { url }),
};

export const HealthService = {
  checkHealth: () => api.get("/health"),
};
