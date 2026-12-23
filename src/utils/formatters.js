/**
 * Format raw bytes into human-readable units (B, KB, MB, GB).
 */
export function formatBytes(bytes = 0) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

/**
 * Format an ISO timestamp into a concise readable string.
 */
export function formatTimestamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Safely extract a readable error message from Axios / Zod error payloads.
 */
export function extractApiError(err, fallback = "Something went wrong.") {
  const payload = err?.response?.data?.error ?? err?.response?.data?.message;
  if (!payload) return err?.message || fallback;
  if (typeof payload === "string") return payload;
  if (typeof payload === "object") {
    const firstList = Object.values(payload).find(
      (v) => Array.isArray(v) && v.length > 0
    );
    if (firstList) return firstList[0];
  }
  return fallback;
}

/**
 * Map a filename to a semantic file type category.
 */
export function getFileCategory(filename = "") {
  const ext = filename.split(".").pop().toLowerCase();
  if (ext === "pdf") return "pdf";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "image";
  if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) return "video";
  if (["zip", "rar", "tar", "gz", "7z"].includes(ext)) return "archive";
  if (
    ["js", "jsx", "ts", "tsx", "html", "css", "py", "java", "json", "md", "txt"].includes(
      ext
    )
  ) {
    return "code";
  }
  return "alt";
}
