export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function scoreColor(score: number): string {
  if (score >= 70) return "danger";
  if (score >= 40) return "warning";
  return "success";
}

export function verdictStyle(verdict: string): string {
  switch (verdict) {
    case "LIKELY FAKE":
      return "text-danger glow-red";
    case "LIKELY AUTHENTIC":
      return "text-success glow-green";
    default:
      return "text-warning glow-amber";
  }
}

export function mediaTypeLabel(type: string): string {
  return type.toUpperCase();
}

export function mediaTypeBadgeClass(type: string): string {
  switch (type) {
    case "image":
      return "bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30";
    case "video":
      return "bg-primary/20 text-primary border-primary/30";
    case "audio":
      return "bg-accent-amber/20 text-accent-amber border-accent-amber/30";
    default:
      return "bg-white/10 text-white/50 border-white/20";
  }
}

export function formatDate(dateStr: string | number): string {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch (e) {
    return "N/A";
  }
}
