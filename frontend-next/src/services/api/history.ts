import { api } from "@/lib/api";
import { ScanEntry } from "@/types";

export const HistoryService = {
  getHistory: (): Promise<{ history: ScanEntry[] }> =>
    api.get("/history"),
};
