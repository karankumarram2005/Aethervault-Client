import { useNavigate } from "react-router-dom";
import {
  FaFolder,
  FaFilePdf,
  FaImages,
  FaCode,
  FaLayerGroup,
  FaUsers,
  FaShieldAlt,
  FaTimes,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import NewActionMenu from "./NewActionMenu";
import { formatBytes } from "../utils/formatters";

const FILTERS = [
  { id: "all", label: "All Vault Items", icon: FaLayerGroup },
  { id: "folders", label: "Folders", icon: FaFolder },
  { id: "pdf", label: "PDF Documents", icon: FaFilePdf, isAi: true },
  { id: "media", label: "Images & Video", icon: FaImages },
  { id: "code", label: "Code & Archives", icon: FaCode },
];

function VaultSidebar({
  activeFilter,
  setActiveFilter,
  counts,
  telemetry,
  user,
  onNewFolder,
  onFileUpload,
  onFolderUpload,
  onNewNote,
  onPdfSummarizeUpload,
  onOpenFirstPdf,
  disabled,
  mobileOpen,
  setMobileOpen,
}) {
  const navigate = useNavigate();

  const totalBytes = telemetry.totalBytes || 0;
  const pdfPct = totalBytes ? (telemetry.pdfBytes / totalBytes) * 100 : 0;
  const mediaPct = totalBytes ? (telemetry.mediaBytes / totalBytes) * 100 : 0;
  const otherPct = Math.max(0, 100 - pdfPct - mediaPct);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 gap-5">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              navigate("/");
              setMobileOpen(false);
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-violet-500 p-[1.5px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full rounded-[10px] bg-[#080B13] flex items-center justify-center">
                <FaShieldAlt className="text-cyan-300 text-lg" />
              </div>
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                AetherVault
                <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  OS
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Neural Spatial Storage
              </div>
            </div>
          </div>

          <button
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            onClick={() => setMobileOpen(false)}
          >
            <FaTimes />
          </button>
        </div>

        {/* Single + New Dropdown Button */}
        <NewActionMenu
          onNewFolder={() => {
            setMobileOpen(false);
            onNewFolder();
          }}
          onFileUpload={() => {
            setMobileOpen(false);
            onFileUpload();
          }}
          onFolderUpload={() => {
            setMobileOpen(false);
            onFolderUpload();
          }}
          onNewNote={() => {
            setMobileOpen(false);
            onNewNote();
          }}
          onPdfSummarizeUpload={() => {
            setMobileOpen(false);
            onPdfSummarizeUpload();
          }}
          disabled={disabled}
        />

        {/* Vault Telemetry Card */}
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Folder Telemetry
            </span>
            <span className="text-xs font-mono-tech text-cyan-300 font-semibold">
              {formatBytes(totalBytes)}
            </span>
          </div>

          {/* Segmented Storage Bar */}
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex gap-0.5">
            {totalBytes > 0 ? (
              <>
                {pdfPct > 0 && (
                  <div
                    className="h-full bg-violet-500 transition-all"
                    style={{ width: `${pdfPct}%` }}
                    title="PDFs"
                  />
                )}
                {mediaPct > 0 && (
                  <div
                    className="h-full bg-cyan-400 transition-all"
                    style={{ width: `${mediaPct}%` }}
                    title="Media"
                  />
                )}
                {otherPct > 0 && (
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${otherPct}%` }}
                    title="Other Files"
                  />
                )}
              </>
            ) : (
              <div className="h-full w-full bg-slate-800" />
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-violet-500" /> PDFs
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400" /> Media
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Other
            </span>
          </div>
        </div>

        {/* Smart Lens Filters */}
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Smart Lenses
          </div>
          {FILTERS.map((f) => {
            const Icon = f.icon;
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setActiveFilter(f.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-cyan-500/15 text-cyan-200 border border-cyan-500/35"
                    : "text-slate-300 hover:bg-slate-800/70 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={
                      f.id === "folders"
                        ? "text-amber-400"
                        : f.id === "pdf"
                          ? "text-violet-400"
                          : active
                            ? "text-cyan-300"
                            : "text-slate-400"
                    }
                  />
                  <span>{f.label}</span>
                  {f.isAi && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                      AI
                    </span>
                  )}
                </span>
                <span className="font-mono-tech text-[11px] text-slate-400">
                  {counts[f.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick AI PDF Assistant Trigger */}
        {counts.pdf > 0 && (
          <button
            onClick={() => {
              onOpenFirstPdf();
              setMobileOpen(false);
            }}
            className="w-full p-3 rounded-2xl bg-gradient-to-r from-violet-600/25 via-fuchsia-600/15 to-cyan-600/25 border border-violet-500/35 hover:border-violet-400/60 text-left transition group cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
              <HiSparkles className="text-violet-400 group-hover:scale-110 transition" />
              <span>PDF Assistant Ready</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Click to summarize & explore any PDF in one glance.
            </p>
          </button>
        )}

        {/* Admin / Team Users Console */}
        {user.loggedIn && user.role && user.role !== "User" && (
          <button
            onClick={() => {
              navigate("/users");
              setMobileOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition cursor-pointer"
          >
            <FaUsers />
            <span>Team & User Console</span>
          </button>
        )}
      </div>

      <div className="px-2 py-2 rounded-xl bg-slate-900/50 border border-slate-800/70 text-[11px] text-slate-500 font-mono-tech flex items-center justify-between">
        <span>VAULT STATUS</span>
        <span className="text-emerald-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          ONLINE
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rail */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-800/80 bg-[#080B12]/90 backdrop-blur-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (opens from right to match top-right hamburger) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden flex justify-end"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 h-full bg-[#080B12] border-l border-slate-800 animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default VaultSidebar;
