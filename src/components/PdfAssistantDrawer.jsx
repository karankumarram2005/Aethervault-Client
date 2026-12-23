import { useEffect, useState } from "react";
import {
  FaTimes,
  FaFilePdf,
  FaPaperPlane,
  FaDownload,
  FaExternalLinkAlt,
  FaBookOpen,
  FaLayerGroup,
  FaHashtag,
  FaCheckCircle,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { askPdfAssistant, getPdfSummary } from "../api/fileApi";
import { extractApiError, formatBytes } from "../utils/formatters";

const QUICK_PROMPTS = [
  "What is this PDF about?",
  "Main topics covered?",
  "Key numbers & dates?",
];

function PdfAssistantDrawer({ file, baseUrl, onClose }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState([]);
  const [showExcerpt, setShowExcerpt] = useState(false);

  useEffect(() => {
    if (!file) return;
    let active = true;
    setLoading(true);
    setError("");
    setAnalysis(null);
    setQaHistory([]);
    setShowExcerpt(false);

    getPdfSummary(file.id)
      .then((data) => {
        if (active) setAnalysis(data);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to analyze this PDF."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const onEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    return () => {
      active = false;
      document.removeEventListener("keydown", onEsc);
    };
  }, [file, onClose]);

  if (!file) return null;

  async function handleAsk(promptText) {
    const q = (promptText ?? question).trim();
    if (!q || asking) return;
    if (!promptText) setQuestion("");

    setQaHistory((prev) => [...prev, { role: "user", text: q }]);
    setAsking(true);

    try {
      const res = await askPdfAssistant(file.id, q);
      setQaHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.answer,
          excerpts: res.relevantExcerpts || [],
        },
      ]);
    } catch (err) {
      setQaHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: extractApiError(err, "Could not answer right now."),
          isError: true,
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  const entities = analysis?.entities;
  const hasEntities =
    entities &&
    (entities.amounts?.length ||
      entities.dates?.length ||
      entities.percentages?.length ||
      entities.emails?.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-xl h-full bg-[#0B0F19] border-l border-violet-500/25 shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 bg-gradient-to-r from-violet-950/40 via-[#0E1422] to-cyan-950/30 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-violet-500/25">
              <HiSparkles className="text-xl" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                  Vault PDF Assistant
                </span>
                {analysis?.documentType && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {analysis.documentType}
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-white truncate mt-0.5">
                {analysis?.title || file.name}
              </h2>
              {analysis?.author && (
                <p className="text-xs text-slate-400 truncate">
                  Author: {analysis.author}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
            aria-label="Close PDF Assistant"
          >
            <FaTimes />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-violet-300 text-sm">
                <div className="w-4 h-4 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
                <span>Reading & analyzing PDF structure...</span>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-16 rounded-xl bg-slate-800/50 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-32 rounded-2xl bg-slate-800/40 animate-pulse" />
              <div className="h-40 rounded-2xl bg-slate-800/40 animate-pulse" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
              {error}
            </div>
          ) : (
            analysis && (
              <>
                {/* Telemetry Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Pages</div>
                    <div className="text-lg font-bold text-white font-mono-tech mt-0.5">
                      {analysis.pageCount}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Words</div>
                    <div className="text-lg font-bold text-cyan-300 font-mono-tech mt-0.5">
                      {analysis.wordCount.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Read Time</div>
                    <div className="text-lg font-bold text-violet-300 font-mono-tech mt-0.5">
                      ~{analysis.readingTimeMinutes}m
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Size</div>
                    <div className="text-lg font-bold text-emerald-300 font-mono-tech mt-0.5">
                      {formatBytes(analysis.fileSize)}
                    </div>
                  </div>
                </div>

                {/* Short Overall Meaning / Executive Summary */}
                <div className="rounded-2xl p-4 bg-gradient-to-br from-violet-500/10 via-slate-900/90 to-cyan-500/10 border border-violet-500/30 shadow-inner">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300 mb-2">
                    <FaBookOpen />
                    <span>What This PDF Means (Short Overview)</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {analysis.shortSummary}
                  </p>
                </div>

                {/* Key Takeaways */}
                {analysis.keyTakeaways?.length > 0 && (
                  <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 mb-3">
                      <FaCheckCircle />
                      <span>Key Takeaways</span>
                    </div>
                    <ul className="space-y-2.5">
                      {analysis.keyTakeaways.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Topics & Detected Sections */}
                {(analysis.topics?.length > 0 ||
                  analysis.sections?.length > 0) && (
                  <div className="grid grid-cols-1 gap-4">
                    {analysis.topics?.length > 0 && (
                      <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-2.5">
                          <FaHashtag />
                          <span>Core Topics</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {analysis.topics.map((topic) => (
                            <span
                              key={topic}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.sections?.length > 0 && (
                      <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2.5">
                          <FaLayerGroup />
                          <span>Detected Outline / Headings</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.sections.map((sec, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg text-xs bg-slate-800/90 text-slate-300 border border-slate-700"
                            >
                              {sec}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Key Entities (Amounts, Dates, Percentages, Emails) */}
                {hasEntities && (
                  <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2 text-xs">
                    <div className="font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Extracted Figures & Entities
                    </div>
                    {entities.amounts?.length > 0 && (
                      <div className="text-slate-300">
                        <span className="text-amber-300 font-medium">Amounts: </span>
                        <span className="font-mono-tech">
                          {entities.amounts.join(" · ")}
                        </span>
                      </div>
                    )}
                    {entities.dates?.length > 0 && (
                      <div className="text-slate-300">
                        <span className="text-cyan-300 font-medium">Dates: </span>
                        <span className="font-mono-tech">
                          {entities.dates.join(" · ")}
                        </span>
                      </div>
                    )}
                    {entities.percentages?.length > 0 && (
                      <div className="text-slate-300">
                        <span className="text-emerald-300 font-medium">
                          Percentages:{" "}
                        </span>
                        <span className="font-mono-tech">
                          {entities.percentages.join(" · ")}
                        </span>
                      </div>
                    )}
                    {entities.emails?.length > 0 && (
                      <div className="text-slate-300">
                        <span className="text-violet-300 font-medium">
                          Emails:{" "}
                        </span>
                        <span className="font-mono-tech">
                          {entities.emails.join(" · ")}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Raw Text Peek Toggle */}
                {analysis.previewExcerpt && (
                  <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5">
                    <button
                      type="button"
                      onClick={() => setShowExcerpt((prev) => !prev)}
                      className="text-xs font-medium text-slate-400 hover:text-cyan-300 transition flex items-center justify-between w-full cursor-pointer"
                    >
                      <span>
                        {showExcerpt
                          ? "Hide document text preview"
                          : "Peek extracted text preview"}
                      </span>
                      <span className="font-mono-tech">
                        {showExcerpt ? "−" : "+"}
                      </span>
                    </button>
                    {showExcerpt && (
                      <p className="mt-2.5 text-xs text-slate-400 leading-relaxed font-mono-tech whitespace-pre-wrap border-t border-slate-800 pt-2.5">
                        {analysis.previewExcerpt}
                      </p>
                    )}
                  </div>
                )}

                {/* Interactive PDF Q&A */}
                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                      <HiSparkles /> Ask About This PDF
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleAsk(q)}
                        disabled={asking}
                        className="text-xs px-2.5 py-1 rounded-full bg-slate-800 hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-slate-700 hover:border-violet-500/40 transition cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  {qaHistory.length > 0 && (
                    <div className="space-y-2.5 pt-2 max-h-60 overflow-y-auto">
                      {qaHistory.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl p-3 text-xs leading-relaxed ${
                            msg.role === "user"
                              ? "bg-cyan-500/15 border border-cyan-500/25 text-cyan-100 ml-8"
                              : msg.isError
                                ? "bg-rose-500/10 border border-rose-500/25 text-rose-200 mr-4"
                                : "bg-slate-800/90 border border-slate-700 text-slate-200 mr-4"
                          }`}
                        >
                          <div className="font-semibold mb-1 text-[10px] uppercase tracking-wider opacity-70">
                            {msg.role === "user" ? "You" : "PDF Assistant"}
                          </div>
                          <div className="whitespace-pre-line">{msg.text}</div>
                        </div>
                      ))}
                      {asking && (
                        <div className="text-xs text-violet-300 flex items-center gap-2 px-2">
                          <span className="w-3 h-3 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
                          Searching PDF context...
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </div>

        {/* Bottom Ask Input + Actions */}
        <div className="p-4 border-t border-slate-800 bg-[#080B13] space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything inside this PDF..."
              disabled={loading || Boolean(error) || asking}
              className="flex-1 px-3.5 py-2.5 text-sm rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-400"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading || Boolean(error) || asking}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-2 cursor-pointer"
            >
              <FaPaperPlane className="text-xs" />
              <span>Ask</span>
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 truncate max-w-[55%]">
              <FaFilePdf className="text-rose-400 shrink-0" />
              <span className="truncate">{file.name}</span>
            </span>
            <div className="flex items-center gap-2">
              <a
                href={`/view/${file.id}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition"
              >
                <FaExternalLinkAlt className="text-[10px]" /> Open
              </a>
              <a
                href={`${baseUrl}/file/${file.id}?action=download`}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5 transition"
              >
                <FaDownload className="text-[10px]" /> Download
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default PdfAssistantDrawer;
