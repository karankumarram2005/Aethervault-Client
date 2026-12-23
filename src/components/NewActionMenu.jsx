import { useEffect, useRef, useState } from "react";
import {
  FaPlus,
  FaFolderPlus,
  FaFileUpload,
  FaFolderOpen,
  FaFileAlt,
  FaFilePdf,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

function NewActionMenu({
  onNewFolder,
  onFileUpload,
  onFolderUpload,
  onNewNote,
  onPdfSummarizeUpload,
  disabled = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const itemClass =
    "w-full px-3.5 py-2.5 text-left text-[13px] text-slate-200 hover:bg-slate-800/90 flex items-center justify-between gap-4 transition cursor-pointer";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={
          compact
            ? "flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-40 cursor-pointer"
            : "w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        }
      >
        <FaPlus className="text-xs" />
        <span>New</span>
      </button>

      {open && (
        <div
          className={`absolute ${
            compact ? "right-0" : "left-0"
          } top-full mt-2 w-72 rounded-2xl bg-[#0D1320] border border-slate-700/80 shadow-2xl py-2 z-50 animate-fade-up`}
        >
          <button
            type="button"
            className={itemClass}
            onClick={() => {
              setOpen(false);
              onNewFolder();
            }}
          >
            <span className="flex items-center gap-3">
              <FaFolderPlus className="text-amber-400 text-base" />
              <span className="font-medium">New folder</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono-tech">
              Alt+C then F
            </span>
          </button>

          <div className="my-1.5 border-t border-slate-800" />

          <button
            type="button"
            className={itemClass}
            onClick={() => {
              setOpen(false);
              onFileUpload();
            }}
          >
            <span className="flex items-center gap-3">
              <FaFileUpload className="text-cyan-400 text-base" />
              <span className="font-medium">File upload</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono-tech">
              Alt+C then U
            </span>
          </button>

          <button
            type="button"
            className={itemClass}
            onClick={() => {
              setOpen(false);
              onFolderUpload();
            }}
          >
            <span className="flex items-center gap-3">
              <FaFolderOpen className="text-emerald-400 text-base" />
              <span className="font-medium">Folder upload</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono-tech">
              Alt+C then I
            </span>
          </button>

          <div className="my-1.5 border-t border-slate-800" />

          <button
            type="button"
            className={itemClass}
            onClick={() => {
              setOpen(false);
              onNewNote();
            }}
          >
            <span className="flex items-center gap-3">
              <FaFileAlt className="text-sky-400 text-base" />
              <span className="font-medium">New Vault Note</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 font-mono-tech">
              .md / .txt
            </span>
          </button>

          <button
            type="button"
            className={itemClass}
            onClick={() => {
              setOpen(false);
              onPdfSummarizeUpload();
            }}
          >
            <span className="flex items-center gap-3">
              <FaFilePdf className="text-rose-400 text-base" />
              <span className="font-medium">Upload & Summarize PDF</span>
            </span>
            <HiSparkles className="text-violet-400 text-sm" />
          </button>
        </div>
      )}
    </div>
  );
}

export default NewActionMenu;
