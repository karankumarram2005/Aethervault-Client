import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaDownload,
  FaFileAlt,
  FaFilePdf,
  FaFileImage,
  FaFileVideo,
  FaFileCode,
  FaShieldAlt,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { axiosWithCreds } from "./api/axiosInstances";
import { getFileDetails } from "./api/fileApi";
import PdfAssistantDrawer from "./components/PdfAssistantDrawer";
import {
  extractApiError,
  formatBytes,
  getFileCategory,
} from "./utils/formatters";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

function FileViewer() {
  const { fileId } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [blobUrl, setBlobUrl] = useState("");
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl = "";

    async function loadFile() {
      setLoading(true);
      setError("");
      setTextContent("");

      try {
        const meta = await getFileDetails(fileId);
        if (!active) return;

        setDetails(meta);
        document.title = `${meta.name} — AetherVault`;

        const category = getFileCategory(meta.name);
        const ext = (meta.extension || "").toLowerCase();

        if (category === "pdf" || category === "image" || category === "video") {
          const res = await axiosWithCreds.get(`/file/${fileId}`, {
            responseType: "blob",
          });
          if (!active) return;
          const mimeType =
            category === "pdf" ? "application/pdf" : res.data?.type || undefined;
          const typedBlob = mimeType
            ? new Blob([res.data], { type: mimeType })
            : res.data;
          createdUrl = URL.createObjectURL(typedBlob);
          setBlobUrl(createdUrl);
        } else if (
          category === "code" ||
          [".txt", ".md", ".json", ".csv", ".log"].includes(ext)
        ) {
          const res = await axiosWithCreds.get(`/file/${fileId}`, {
            responseType: "text",
            transformResponse: [(data) => data],
          });
          if (!active) return;
          setTextContent(
            typeof res.data === "string"
              ? res.data
              : JSON.stringify(res.data, null, 2)
          );
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        setError(extractApiError(err, "Unable to open this file."));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFile();

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
      document.title = "AetherVault — Neural Spatial Storage";
    };
  }, [fileId, navigate]);

  const category = details ? getFileCategory(details.name) : "alt";
  const isPdf = category === "pdf";

  function renderIcon() {
    switch (category) {
      case "pdf":
        return <FaFilePdf className="text-rose-400 text-lg" />;
      case "image":
        return <FaFileImage className="text-cyan-400 text-lg" />;
      case "video":
        return <FaFileVideo className="text-indigo-400 text-lg" />;
      case "code":
        return <FaFileCode className="text-emerald-400 text-lg" />;
      default:
        return <FaFileAlt className="text-slate-300 text-lg" />;
    }
  }

  return (
    <div className="h-screen flex flex-col vault-aurora text-slate-100">
      {/* Branded Top Bar */}
      <header className="px-4 md:px-6 py-3 border-b border-slate-800/90 bg-[#080B12]/90 backdrop-blur-xl flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
            title="Back to Vault"
          >
            <FaArrowLeft className="text-xs" />
          </button>

          <div
            onClick={() => navigate("/")}
            className="hidden sm:flex w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-emerald-400 to-violet-500 p-[1.5px] cursor-pointer shrink-0"
            title="AetherVault"
          >
            <div className="w-full h-full rounded-[6px] bg-[#080B13] flex items-center justify-center">
              <FaShieldAlt className="text-cyan-300 text-xs" />
            </div>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            {renderIcon()}
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-white truncate">
                {details?.name || "Loading file..."}
              </h1>
              {details && (
                <p className="text-[11px] text-slate-400 font-mono-tech">
                  {(details.extension || "FILE").replace(".", "").toUpperCase()}{" "}
                  · {formatBytes(details.size)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPdf && details && (
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600/30 to-cyan-600/25 hover:from-violet-600/50 hover:to-cyan-600/40 text-violet-200 border border-violet-500/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <HiSparkles className="text-violet-400" />
              <span>AI Summary</span>
            </button>
          )}

          <a
            href={`${BASE_URL}/file/${fileId}?action=download`}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <FaDownload className="text-[11px]" />
            <span>Download</span>
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-2 md:p-4 overflow-auto">
        {loading ? (
          <div className="flex flex-col items-center gap-3 text-slate-400 text-sm">
            <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
            <span>Opening file in AetherVault...</span>
          </div>
        ) : error ? (
          <div className="vault-glass rounded-2xl p-8 max-w-md text-center border border-rose-500/30">
            <p className="text-rose-300 font-semibold text-sm">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              Return to Vault
            </button>
          </div>
        ) : isPdf && blobUrl ? (
          <iframe
            src={blobUrl}
            title={details?.name || "PDF Preview"}
            className="w-full h-full rounded-xl border border-slate-800 bg-slate-950 shadow-2xl"
          />
        ) : category === "image" && blobUrl ? (
          <div className="max-w-full max-h-full p-2 flex items-center justify-center">
            <img
              src={blobUrl}
              alt={details?.name}
              className="max-w-full max-h-[85vh] rounded-xl shadow-2xl border border-slate-800 object-contain"
            />
          </div>
        ) : category === "video" && blobUrl ? (
          <video
            src={blobUrl}
            controls
            className="max-w-full max-h-[85vh] rounded-xl shadow-2xl border border-slate-800 bg-black"
          />
        ) : textContent !== "" ? (
          <pre className="w-full max-w-5xl h-full overflow-auto vault-glass rounded-2xl p-5 text-xs md:text-sm font-mono-tech text-slate-200 whitespace-pre-wrap border border-slate-800">
            {textContent}
          </pre>
        ) : (
          <div className="vault-glass rounded-2xl p-10 max-w-md text-center space-y-4 border border-slate-800">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto">
              {renderIcon()}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {details?.name}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Inline preview is not available for this file format.
              </p>
            </div>
            <a
              href={`${BASE_URL}/file/${fileId}?action=download`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs"
            >
              <FaDownload /> Download File
            </a>
          </div>
        )}
      </main>

      {assistantOpen && details && (
        <PdfAssistantDrawer
          file={{ id: fileId, name: details.name }}
          baseUrl={BASE_URL}
          onClose={() => setAssistantOpen(false)}
        />
      )}
    </div>
  );
}

export default FileViewer;
