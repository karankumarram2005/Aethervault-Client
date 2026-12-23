import {
  FaFolder,
  FaFilePdf,
  FaFileImage,
  FaFileVideo,
  FaFileArchive,
  FaFileCode,
  FaFileAlt,
} from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { HiSparkles } from "react-icons/hi2";
import ContextMenu from "./ContextMenu";
import { useDirectoryContext } from "../context/DirectoryContext";
import { formatBytes } from "../utils/formatters";

function formatShortDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getIconTheme(category, compact = false) {
  const iconSize = compact ? "text-sm" : "text-lg";
  switch (category) {
    case "pdf":
      return {
        icon: <FaFilePdf className={`text-rose-400 ${iconSize}`} />,
        badge: "bg-violet-500/15 text-violet-300",
        box: "bg-rose-500/15",
      };
    case "image":
      return {
        icon: <FaFileImage className={`text-cyan-400 ${iconSize}`} />,
        badge: "bg-cyan-500/15 text-cyan-300",
        box: "bg-cyan-500/15",
      };
    case "video":
      return {
        icon: <FaFileVideo className={`text-indigo-400 ${iconSize}`} />,
        badge: "bg-indigo-500/15 text-indigo-300",
        box: "bg-indigo-500/15",
      };
    case "archive":
      return {
        icon: <FaFileArchive className={`text-amber-400 ${iconSize}`} />,
        badge: "bg-amber-500/15 text-amber-300",
        box: "bg-amber-500/15",
      };
    case "code":
      return {
        icon: <FaFileCode className={`text-emerald-400 ${iconSize}`} />,
        badge: "bg-emerald-500/15 text-emerald-300",
        box: "bg-emerald-500/15",
      };
    default:
      return {
        icon: <FaFileAlt className={`text-slate-300 ${iconSize}`} />,
        badge: "bg-slate-700/60 text-slate-300",
        box: "bg-slate-800/80",
      };
  }
}

function DirectoryItem({ item, uploadProgress, viewMode = "grid" }) {
  const {
    handleRowClick,
    activeContextMenu,
    handleContextMenu,
    getFileIcon,
    openPdfAssistant,
    isUploading,
  } = useDirectoryContext();

  const isUploadingItem = String(item.id).startsWith("temp-");
  const isMenuOpen = activeContextMenu === item.id;
  const category = item.isDirectory ? "folder" : getFileIcon(item.name);
  const isPdf = !item.isDirectory && category === "pdf" && !isUploadingItem;
  const ext = item.isDirectory
    ? "Folder"
    : (item.name.split(".").pop() || "FILE").toUpperCase().slice(0, 6);
  const theme = getIconTheme(category, viewMode === "list");

  if (viewMode === "list") {
    return (
      <div
        className={`vault-row ${
          item.isDirectory
            ? "vault-row-folder"
            : isPdf
              ? "vault-row-pdf"
              : ""
        } px-3 py-1.5 cursor-pointer relative ${isMenuOpen ? "z-40 bg-slate-800/45" : "z-0"}`}
        onClick={() =>
          !(activeContextMenu || isUploading) &&
          handleRowClick(item.isDirectory ? "directory" : "file", item.id)
        }
        onContextMenu={(e) => handleContextMenu(e, item.id)}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Left: Icon + Name */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                item.isDirectory ? "bg-amber-500/15" : theme.box
              }`}
            >
              {item.isDirectory ? (
                <FaFolder className="text-amber-400 text-sm" />
              ) : (
                theme.icon
              )}
            </div>
            <span
              className="text-[13px] font-medium text-slate-100 truncate"
              title={item.name}
            >
              {item.name}
            </span>
            {isPdf && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openPdfAssistant(item);
                }}
                className="ml-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-violet-500/15 hover:bg-violet-500/30 text-violet-200 flex items-center gap-1 shrink-0 transition cursor-pointer"
              >
                <HiSparkles className="text-violet-400 text-xs" />
                <span className="hidden sm:inline">AI Summary</span>
              </button>
            )}
          </div>

          {/* Right: Side-by-side Format, Size, Date & Menu */}
          <div className="flex items-center gap-4 shrink-0 text-xs">
            <span
              className={`w-16 text-center text-[10px] font-mono-tech font-semibold px-1.5 py-0.5 rounded hidden sm:inline-block ${
                item.isDirectory
                  ? "bg-amber-500/10 text-amber-300"
                  : theme.badge
              }`}
            >
              {ext}
            </span>
            <span className="w-16 text-right text-[11px] text-slate-400 font-mono-tech">
              {isUploadingItem
                ? `${Math.floor(uploadProgress)}%`
                : item.isDirectory
                  ? "—"
                  : formatBytes(item.size || 0)}
            </span>
            <span className="w-32 text-right text-[11px] text-slate-500 hidden md:inline-block">
              {formatShortDate(item.updatedAt || item.createdAt)}
            </span>
            <button
              type="button"
              className="text-slate-400 hover:text-white cursor-pointer hover:bg-slate-700/70 p-1.5 rounded-lg transition"
              onClick={(e) => handleContextMenu(e, item.id)}
              aria-label="Item options"
            >
              <BsThreeDotsVertical />
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <ContextMenu item={item} isUploadingItem={isUploadingItem} />
        )}

        {isUploadingItem && (
          <div className="mt-1.5 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>
    );
  }

  // Spatial Bento Card View (compact, borderless until bottom hover)
  return (
    <div
      className={`vault-card ${
        item.isDirectory
          ? "vault-card-folder"
          : isPdf
            ? "vault-card-pdf"
            : ""
      } rounded-xl px-3.5 py-3 cursor-pointer relative flex flex-col justify-between min-h-[102px] ${
        isMenuOpen ? "z-40" : "z-0"
      }`}
      onClick={() =>
        !(activeContextMenu || isUploading) &&
        handleRowClick(item.isDirectory ? "directory" : "file", item.id)
      }
      onContextMenu={(e) => handleContextMenu(e, item.id)}
    >
      {/* Top Row: Icon + Name + Menu */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              item.isDirectory ? "bg-amber-500/15" : theme.box
            }`}
          >
            {item.isDirectory ? (
              <FaFolder className="text-amber-400 text-lg" />
            ) : (
              theme.icon
            )}
          </div>
          <h3
            className="text-[13px] font-semibold text-slate-100 truncate"
            title={item.name}
          >
            {item.name}
          </h3>
        </div>

        <button
          type="button"
          className="text-slate-400 hover:text-white cursor-pointer hover:bg-slate-800/90 p-1.5 rounded-lg transition shrink-0"
          onClick={(e) => handleContextMenu(e, item.id)}
          aria-label="Item options"
        >
          <BsThreeDotsVertical />
        </button>
      </div>

      {/* Bottom Row: Side-by-side Format & Size / AI Summary */}
      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-400">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
              item.isDirectory
                ? "bg-amber-500/10 text-amber-300"
                : theme.badge
            }`}
          >
            {ext}
          </span>
          <span className="truncate">
            {isUploadingItem
              ? `${Math.floor(uploadProgress)}%`
              : item.isDirectory
                ? formatShortDate(item.updatedAt || item.createdAt)
                : formatBytes(item.size || 0)}
          </span>
        </div>

        {isPdf && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openPdfAssistant(item);
            }}
            className="px-2 py-1 rounded-lg text-[11px] font-sans font-semibold bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 flex items-center gap-1 shrink-0 transition cursor-pointer"
          >
            <HiSparkles className="text-violet-400 text-xs" />
            <span>Summary</span>
          </button>
        )}
      </div>

      {isUploadingItem && (
        <div className="mt-2 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {isMenuOpen && (
        <ContextMenu item={item} isUploadingItem={isUploadingItem} />
      )}
    </div>
  );
}

export default DirectoryItem;
