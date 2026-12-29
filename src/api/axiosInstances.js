import axios from "axios";

function normalizeBackendUrl(raw = "") {
  const cleaned = String(raw)
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/\/+$/, "");

  if (!cleaned) return "";
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleaned)) {
    return `http://${cleaned}`;
  }
  return `https://${cleaned}`;
}

export const BACKEND_BASE_URL = normalizeBackendUrl(
  import.meta.env.VITE_BACKEND_BASE_URL
);

export const axiosWithCreds = axios.create({
  baseURL: BACKEND_BASE_URL,
  withCredentials: true,
});

export const axiosWithoutCreds = axios.create({
  baseURL: BACKEND_BASE_URL,
});
