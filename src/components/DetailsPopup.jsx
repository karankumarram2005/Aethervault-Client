import { useEffect, useState } from "react";
import { FaFolder, FaFileAlt, FaTimes } from "react-icons/fa";
import { getDirectoryDetails } from "../api/directoryApi";
import { getFileDetails } from "../api/fileApi";
import { formatBytes, formatTimestamp } from "../utils/formatters";

function DetailsPopup({ item, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!item) return;
    let active = true;
    setLoading(true);

    const request = item.isDirectory
      ? getDirectoryDetails(item.id)
      : getFileDetails(item.id);

    request
      .then((data) => {
        if (active) setDetails(data);
      })
      .catch(() => {
        if (active) {
          setDetails({
            name: item.name,
            path: "/",
            size: item.size || 0,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            numberOfFiles: 0,
            numberOfFolders: 0,
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      active = false;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="vault-glass rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-700/70 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                item.isDirectory
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  : "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
              }`}
            >
              {item.isDirectory ? <FaFolder /> : <FaFileAlt />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {item.isDirectory ? "Folder Telemetry" : "File Telemetry"}
              </h2>
              <p className="text-xs text-slate-400 truncate max-w-[240px]">
                {item.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-9 rounded-lg bg-slate-800/60 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-4 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <span className="text-slate-400">Name</span>
              <span className="text-slate-100 font-medium text-right truncate">
                {details?.name || item.name}
              </span>
            </div>
            <div className="flex justify-between gap-4 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <span className="text-slate-400">Vault Path</span>
              <span className="text-cyan-300 font-mono-tech text-xs text-right truncate">
                {details?.path || "/"}
              </span>
            </div>
            <div className="flex justify-between gap-4 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <span className="text-slate-400">Size</span>
              <span className="text-emerald-300 font-mono-tech text-xs">
                {formatBytes(details?.size || 0)}
              </span>
            </div>
            <div className="flex justify-between gap-4 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <span className="text-slate-400">Created</span>
              <span className="text-slate-200 text-xs">
                {formatTimestamp(details?.createdAt)}
              </span>
            </div>
            <div className="flex justify-between gap-4 px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <span className="text-slate-400">Modified</span>
              <span className="text-slate-200 text-xs">
                {formatTimestamp(details?.updatedAt)}
              </span>
            </div>
            {item.isDirectory && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-xs text-slate-400">Nested Files</div>
                  <div className="text-base font-bold text-white font-mono-tech">
                    {details?.numberOfFiles ?? 0}
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-xs text-slate-400">Nested Folders</div>
                  <div className="text-base font-bold text-amber-300 font-mono-tech">
                    {details?.numberOfFolders ?? 0}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end mt-5">
          <button
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition cursor-pointer"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default DetailsPopup;
