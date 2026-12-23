import { useEffect, useRef, useState } from "react";
import { FaFileAlt, FaTimes } from "react-icons/fa";

function NewNoteModal({ onClose, onCreateNote }) {
  const [fileName, setFileName] = useState("untitled-note.md");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      const dot = inputRef.current.value.lastIndexOf(".");
      if (dot > 0) inputRef.current.setSelectionRange(0, dot);
      else inputRef.current.select();
    }
  }, []);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const cleaned = fileName.trim() || "untitled-note.txt";
    const finalName = /\.[a-z0-9]+$/i.test(cleaned)
      ? cleaned
      : `${cleaned}.txt`;
    setSaving(true);
    try {
      const file = new File([content], finalName, { type: "text/plain" });
      await onCreateNote(file);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="vault-glass rounded-2xl shadow-2xl w-full max-w-lg p-6 border border-slate-700/70 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <FaFileAlt />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">New Vault Note</h2>
              <p className="text-xs text-slate-400">
                Create a Markdown or Text document directly in your vault
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              File Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="notes.md"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Content
            </label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note here..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-slate-100 font-mono-tech placeholder-slate-500 focus:outline-none focus:border-sky-400 resize-y"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-slate-950 text-sm font-bold disabled:opacity-50 transition cursor-pointer"
            >
              {saving ? "Saving..." : "Save to Vault"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewNoteModal;
