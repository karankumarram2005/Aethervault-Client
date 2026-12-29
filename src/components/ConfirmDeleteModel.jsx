import { useEffect } from "react";
import { FaExclamationTriangle, FaTimes } from "react-icons/fa";

function ConfirmDeleteModal({ item, onConfirm, onCancel }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="vault-glass rounded-2xl shadow-2xl w-full max-w-md p-6 border border-rose-500/30 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <FaExclamationTriangle />
            </div>
            <h2 className="text-base font-bold text-white">
              {item.isClearAll ? "Delete All Items" : "Confirm Deletion"}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {item.isClearAll ? (
            <>
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">
                all {item.totalCount} item{item.totalCount === 1 ? "" : "s"}
              </span>{" "}
              inside <span className="font-semibold text-white">&quot;{item.name}&quot;</span>?
              This action cannot be undone.
            </>
          ) : (
            <>
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">&quot;{item.name}&quot;</span>{" "}
              {item.isDirectory ? "and all files inside it" : ""}? This action
              cannot be undone.
            </>
          )}
        </p>

        <div className="flex justify-end gap-2.5">
          <button
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition cursor-pointer"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition cursor-pointer"
            onClick={() => onConfirm(item)}
          >
            {item.isClearAll ? "Yes, Delete All" : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
