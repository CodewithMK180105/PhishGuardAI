import { api } from "@/lib/api";
import { DeepfakeResult } from "@/types";

export const DeepfakeService = {
  analyzeFile: (formData: FormData): Promise<DeepfakeResult> =>
    api.post("/deepfake-analyze", formData),
};
