import {
  FaDownload,
  FaEdit,
  FaTrash,
  FaInfoCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { useDirectoryContext } from "../context/DirectoryContext";

function ContextMenu({ item, isUploadingItem }) {
  const {
    handleCancelUpload,
    setDeleteItem,
    openRenameModal,
    openDetailsPopup,
    openPdfAssistant,
    closeContextMenu,
    BASE_URL,
  } = useDirectoryContext();

  const isPdf = !item.isDirectory && item.name?.toLowerCase().endsWith(".pdf");

  const menuClass =
    "absolute right-3 top-9 w-52 bg-[#0E1523] border border-slate-700/80 shadow-2xl rounded-xl text-sm z-[100] overflow-hidden py-1.5 animate-fade-up";
  const itemClass =
    "px-3.5 py-2 hover:bg-slate-800/90 text-slate-200 flex items-center gap-2.5 cursor-pointer transition text-xs font-medium";

  if (item.isDirectory) {
    return (
      <div className={menuClass} onClick={(e) => e.stopPropagation()}>
        <div
          className={itemClass}
          onClick={() => {
            closeContextMenu();
            openRenameModal("directory", item.id, item.name);
          }}
        >
          <FaEdit className="text-cyan-400" /> Rename
        </div>
        <div
          className={itemClass}
          onClick={() => {
            closeContextMenu();
            openDetailsPopup(item);
          }}
        >
          <FaInfoCircle className="text-slate-400" /> Details
        </div>
        <div className="my-1 border-t border-slate-800" />
        <div
          className={`${itemClass} text-rose-400 hover:bg-rose-500/10`}
          onClick={() => {
            closeContextMenu();
            setDeleteItem(item);
          }}
        >
          <FaTrash /> Delete
        </div>
      </div>
    );
  }

  if (isUploadingItem && item.isUploading) {
    return (
      <div className={menuClass} onClick={(e) => e.stopPropagation()}>
        <div
          className={`${itemClass} text-rose-400 hover:bg-rose-500/10`}
          onClick={() => {
            closeContextMenu();
            handleCancelUpload(item.id);
          }}
        >
          <FaTimesCircle /> Cancel Upload
        </div>
      </div>
    );
  }

  return (
    <div className={menuClass} onClick={(e) => e.stopPropagation()}>
      {isPdf && (
        <>
          <div
            className={`${itemClass} text-violet-300 bg-violet-500/10 hover:bg-violet-500/20`}
            onClick={() => {
              closeContextMenu();
              openPdfAssistant(item);
            }}
          >
            <HiSparkles className="text-violet-400" /> PDF Assistant (Summary)
          </div>
          <div className="my-1 border-t border-slate-800" />
        </>
      )}
      <div
        className={itemClass}
        onClick={() => {
          closeContextMenu();
          window.location.href = `${BASE_URL}/file/${item.id}?action=download`;
        }}
      >
        <FaDownload className="text-emerald-400" /> Download
      </div>
      <div
        className={itemClass}
        onClick={() => {
          closeContextMenu();
          openRenameModal("file", item.id, item.name);
        }}
      >
        <FaEdit className="text-cyan-400" /> Rename
      </div>
      <div
        className={itemClass}
        onClick={() => {
          closeContextMenu();
          openDetailsPopup(item);
        }}
      >
        <FaInfoCircle className="text-slate-400" /> Details
      </div>
      <div className="my-1 border-t border-slate-800" />
      <div
        className={`${itemClass} text-rose-400 hover:bg-rose-500/10`}
        onClick={() => {
          closeContextMenu();
          setDeleteItem(item);
        }}
      >
        <FaTrash /> Delete
      </div>
    </div>
  );
}

export default ContextMenu;
