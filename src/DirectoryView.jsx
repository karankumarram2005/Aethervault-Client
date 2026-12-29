import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaCloudUploadAlt,
  FaTimes,
  FaFilePdf,
  FaTrashAlt,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import VaultSidebar from "./components/VaultSidebar";
import DirectoryHeader from "./components/DirectoryHeader";
import CreateDirectoryModal from "./components/CreateDirectoryModal";
import RenameModal from "./components/RenameModal";
import NewNoteModal from "./components/NewNoteModal";
import DirectoryList from "./components/DirectoryList";
import PdfAssistantDrawer from "./components/PdfAssistantDrawer";
import { DirectoryContext } from "./context/DirectoryContext";

import {
  getDirectoryItems,
  createDirectory,
  deleteDirectory,
  clearDirectory,
  renameDirectory,
} from "./api/directoryApi";

import { deleteFile, renameFile } from "./api/fileApi";
import { BACKEND_BASE_URL as BASE_URL } from "./api/axiosInstances";
import { fetchUser, logoutUser, logoutAllSessions } from "./api/userApi";
import DetailsPopup from "./components/DetailsPopup";
import ConfirmDeleteModal from "./components/ConfirmDeleteModel";
import {
  extractApiError,
  formatBytes,
  getFileCategory,
} from "./utils/formatters";

const VIEW_MODE_STORAGE_KEY = "aethervault_view_mode";
const MAX_CONCURRENT_UPLOADS = 4;

function DirectoryView() {
  const { dirId } = useParams();
  const navigate = useNavigate();

  const [directoryName, setDirectoryName] = useState("My Vault");
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [directoriesList, setDirectoriesList] = useState([]);
  const [filesList, setFilesList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [showCreateDirModal, setShowCreateDirModal] = useState(false);
  const [newDirname, setNewDirname] = useState("New Folder");
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);
  const [renameType, setRenameType] = useState(null);
  const [renameId, setRenameId] = useState(null);
  const [renameValue, setRenameValue] = useState("");

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      return saved === "list" || saved === "grid" ? saved : "grid";
    } catch {
      return "grid";
    }
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [authChecked, setAuthChecked] = useState(false);
  const [userInfo, setUserInfo] = useState({
    loggedIn: false,
    name: "",
    email: "",
    picture: "",
    role: "User",
  });

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const dragDepthRef = useRef(0);

  // Concurrent upload pool refs so simultaneous & back-to-back batches never stall
  const pendingTasksRef = useRef([]);
  const activeCountRef = useRef(0);
  const xhrMapRef = useRef({});
  const altCActiveRef = useRef(false);
  const altCTimerRef = useRef(null);

  const [progressMap, setProgressMap] = useState({});
  const [uploadingItems, setUploadingItems] = useState([]);
  const [activeContextMenu, setActiveContextMenu] = useState(null);
  const [detailsItem, setDetailsItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [assistantPdf, setAssistantPdf] = useState(null);
  const [uploadedPdfToast, setUploadedPdfToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  const openDetailsPopup = useCallback((item) => {
    setDetailsItem(item);
  }, []);
  const closeDetailsPopup = useCallback(() => setDetailsItem(null), []);
  const openPdfAssistant = useCallback((item) => {
    setUploadedPdfToast(null);
    setAssistantPdf(item);
  }, []);

  const loadDirectory = useCallback(async () => {
    if (!BASE_URL) {
      navigate("/login", { replace: true });
      return;
    }
    try {
      setErrorMessage("");
      const data = await getDirectoryItems(dirId);
      if (!data || typeof data !== "object" || !Array.isArray(data.files)) {
        navigate("/login", { replace: true });
        return;
      }
      setDirectoryName(dirId ? data.name : "My Vault");
      setBreadcrumbs(data.breadcrumbs || []);
      setDirectoriesList([...(data.directories || [])].reverse());
      setFilesList([...(data.files || [])].reverse());
    } catch (err) {
      if (err.response?.status === 401) navigate("/login", { replace: true });
      else setErrorMessage(extractApiError(err, "Unable to load folder."));
    }
  }, [dirId, navigate]);

  useEffect(() => {
    loadDirectory();
    setActiveContextMenu(null);
  }, [loadDirectory]);

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (!BASE_URL) {
        navigate("/login", { replace: true });
        return;
      }
      try {
        const data = await fetchUser();
        if (!active) return;
        if (!data || typeof data !== "object" || !data.email) {
          navigate("/login", { replace: true });
          return;
        }
        setUserInfo({
          loggedIn: true,
          name: data.name,
          email: data.email,
          picture: data.picture || "",
          role: data.role || "User",
        });
        setAuthChecked(true);
      } catch {
        if (!active) return;
        navigate("/login", { replace: true });
      }
    }
    loadUser();
    return () => {
      active = false;
    };
  }, [navigate]);

  // Keyboard shortcuts matching + New menu (Alt+C then F / U / I)
  useEffect(() => {
    function handleShortcut(e) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        altCActiveRef.current = true;
        clearTimeout(altCTimerRef.current);
        altCTimerRef.current = setTimeout(() => {
          altCActiveRef.current = false;
        }, 1800);
        return;
      }

      if (altCActiveRef.current) {
        const k = e.key.toLowerCase();
        altCActiveRef.current = false;
        clearTimeout(altCTimerRef.current);
        if (k === "f") {
          e.preventDefault();
          setShowCreateDirModal(true);
        } else if (k === "u") {
          e.preventDefault();
          fileInputRef.current?.click();
        } else if (k === "i") {
          e.preventDefault();
          folderInputRef.current?.click();
        }
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => {
      document.removeEventListener("keydown", handleShortcut);
      clearTimeout(altCTimerRef.current);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAllSessions();
      navigate("/login");
    } catch (err) {
      console.error("Logout all error:", err);
    }
  };

  function handleRowClick(type, id) {
    if (type === "directory") navigate(`/directory/${id}`);
    else window.open(`/view/${id}`, "_blank", "noopener,noreferrer");
  }

  const pumpUploadPool = useCallback(() => {
    while (
      activeCountRef.current < MAX_CONCURRENT_UPLOADS &&
      pendingTasksRef.current.length > 0
    ) {
      const task = pendingTasksRef.current.shift();
      activeCountRef.current += 1;

      const xhr = new XMLHttpRequest();
      xhrMapRef.current[task.id] = xhr;

      xhr.open("POST", `${BASE_URL}/file/${task.targetDirId || ""}`);
      xhr.withCredentials = true;
      xhr.setRequestHeader("filename", encodeURIComponent(task.name));
      xhr.setRequestHeader("x-filename-encoded", "1");

      xhr.upload.addEventListener("progress", (evt) => {
        if (evt.lengthComputable) {
          const pct = (evt.loaded / evt.total) * 100;
          setProgressMap((prev) => ({ ...prev, [task.id]: pct }));
        }
      });

      const finishTask = (status, responseText) => {
        delete xhrMapRef.current[task.id];
        activeCountRef.current = Math.max(0, activeCountRef.current - 1);

        setUploadingItems((prev) => prev.filter((item) => item.id !== task.id));
        setFilesList((prev) => prev.filter((f) => f.id !== task.id));
        setProgressMap((prev) => {
          const copy = { ...prev };
          delete copy[task.id];
          return copy;
        });

        if (status >= 200 && status < 300) {
          try {
            const parsed = JSON.parse(responseText);
            if (
              parsed?.file?.id &&
              parsed.file.name?.toLowerCase().endsWith(".pdf")
            ) {
              if (task.autoOpenAssistant) {
                setAssistantPdf(parsed.file);
              } else {
                setUploadedPdfToast(parsed.file);
              }
            }
          } catch {
            // Ignore non-JSON response
          }
        } else if (status !== 0) {
          setErrorMessage(`Failed to upload "${task.name}".`);
        }

        if (
          pendingTasksRef.current.length > 0 ||
          activeCountRef.current > 0
        ) {
          pumpUploadPool();
        } else {
          loadDirectory();
        }
      };

      xhr.onload = () => finishTask(xhr.status, xhr.responseText);
      xhr.onerror = () => {
        setErrorMessage(`Network error while uploading "${task.name}".`);
        finishTask(0, "");
      };
      xhr.onabort = () => finishTask(0, "");

      xhr.send(task.file);
    }
  }, [loadDirectory]);

  function enqueueUploadTasks(fileEntries) {
    if (!fileEntries.length) return;

    const tasks = fileEntries.map((entry, idx) => ({
      id: `temp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file: entry.file,
      name: entry.file.name,
      size: entry.file.size,
      targetDirId: entry.targetDirId ?? (dirId || ""),
      showInCurrentList: entry.showInCurrentList ?? true,
      autoOpenAssistant: Boolean(entry.autoOpenAssistant),
      isUploading: true,
    }));

    const visibleTempItems = tasks.filter((t) => t.showInCurrentList);
    if (visibleTempItems.length > 0) {
      setFilesList((prev) => [...visibleTempItems, ...prev]);
    }
    setUploadingItems((prev) => [...prev, ...tasks]);
    setProgressMap((prev) => {
      const next = { ...prev };
      for (const t of tasks) next[t.id] = 0;
      return next;
    });

    pendingTasksRef.current.push(...tasks);
    pumpUploadPool();
  }

  function startUploadingFiles(selectedFiles, options = {}) {
    if (!selectedFiles.length) return;
    enqueueUploadTasks(
      selectedFiles.map((file) => ({
        file,
        targetDirId: dirId || "",
        showInCurrentList: true,
        autoOpenAssistant: Boolean(options.autoOpenAssistant),
      }))
    );
  }

  function handleFileSelect(e) {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    startUploadingFiles(selectedFiles);
  }

  function handlePdfSelect(e) {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selectedFiles.length) return;
    startUploadingFiles(selectedFiles, { autoOpenAssistant: true });
  }

  async function handleFolderSelect(e) {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selectedFiles.length) return;

    try {
      const folderCache = new Map();
      const baseDirId = dirId || "";
      folderCache.set("", baseDirId);

      // Collect unique directory paths in depth order
      const uniquePaths = new Set();
      for (const file of selectedFiles) {
        const rel = file.webkitRelativePath || file.name;
        const parts = rel.split("/").slice(0, -1);
        let acc = "";
        for (const segment of parts) {
          acc = acc ? `${acc}/${segment}` : segment;
          uniquePaths.add(acc);
        }
      }

      const sortedPaths = [...uniquePaths].sort(
        (a, b) => a.split("/").length - b.split("/").length
      );

      for (const folderPath of sortedPaths) {
        const parts = folderPath.split("/");
        const folderName = parts[parts.length - 1];
        const parentPath = parts.slice(0, -1).join("/");
        const parentId = folderCache.get(parentPath) ?? baseDirId;

        const created = await createDirectory(parentId, folderName);
        if (created?.directory?.id) {
          folderCache.set(folderPath, created.directory.id);
        }
      }

      // Refresh current view to show the newly created top-level folder immediately
      await loadDirectory();

      // Queue all files into their exact nested target folders
      const tasks = selectedFiles.map((file) => {
        const rel = file.webkitRelativePath || file.name;
        const folderPath = rel.split("/").slice(0, -1).join("/");
        const targetDirId = folderCache.get(folderPath) ?? baseDirId;
        return {
          file,
          targetDirId,
          showInCurrentList: targetDirId === baseDirId,
        };
      });

      enqueueUploadTasks(tasks);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Failed to upload folder."));
    }
  }

  function handleCancelUpload(tempId) {
    // Remove from pending queue if not yet started
    pendingTasksRef.current = pendingTasksRef.current.filter(
      (t) => t.id !== tempId
    );
    const xhr = xhrMapRef.current[tempId];
    if (xhr) {
      xhr.abort();
      return;
    }
    setUploadingItems((prev) => prev.filter((item) => item.id !== tempId));
    setFilesList((prev) => prev.filter((f) => f.id !== tempId));
    setProgressMap((prev) => {
      const copy = { ...prev };
      delete copy[tempId];
      return copy;
    });
  }

  async function confirmDelete(item) {
    try {
      if (item.isClearAll) {
        await clearDirectory(dirId);
      } else if (item.isDirectory) {
        await deleteDirectory(item.id);
      } else {
        await deleteFile(item.id);
      }
      setDeleteItem(null);
      loadDirectory();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Failed to delete item."));
    }
  }

  async function handleCreateDirectory(e) {
    e.preventDefault();
    try {
      await createDirectory(dirId, newDirname);
      setNewDirname("New Folder");
      setShowCreateDirModal(false);
      loadDirectory();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Failed to create folder."));
    }
  }

  function openRenameModal(type, id, currentName) {
    setRenameType(type);
    setRenameId(id);
    setRenameValue(currentName);
    setShowRenameModal(true);
  }

  async function handleRenameSubmit(e) {
    e.preventDefault();
    try {
      if (renameType === "file") await renameFile(renameId, renameValue);
      else await renameDirectory(renameId, renameValue);

      setShowRenameModal(false);
      setRenameValue("");
      setRenameType(null);
      setRenameId(null);
      loadDirectory();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Failed to rename item."));
    }
  }

  useEffect(() => {
    const handleDocumentClick = () => setActiveContextMenu(null);
    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, []);

  // Telemetry & Filter Counts
  const { counts, telemetry, pdfFiles } = useMemo(() => {
    let totalBytes = 0;
    let pdfBytes = 0;
    let mediaBytes = 0;
    let pdfCount = 0;
    let mediaCount = 0;
    let codeCount = 0;
    const pdfs = [];

    for (const f of filesList) {
      const size = f.size || 0;
      totalBytes += size;
      const cat = getFileCategory(f.name);
      if (cat === "pdf") {
        pdfCount++;
        pdfBytes += size;
        if (!String(f.id).startsWith("temp-")) pdfs.push(f);
      } else if (cat === "image" || cat === "video") {
        mediaCount++;
        mediaBytes += size;
      } else if (cat === "code" || cat === "archive") {
        codeCount++;
      }
    }

    return {
      counts: {
        all: directoriesList.length + filesList.length,
        folders: directoriesList.length,
        pdf: pdfCount,
        media: mediaCount,
        code: codeCount,
      },
      telemetry: { totalBytes, pdfBytes, mediaBytes },
      pdfFiles: pdfs,
    };
  }, [directoriesList, filesList]);

  const filteredItems = useMemo(() => {
    const combined = [
      ...directoriesList.map((d) => ({ ...d, isDirectory: true })),
      ...filesList.map((f) => ({ ...f, isDirectory: false })),
    ];

    const q = searchQuery.trim().toLowerCase();

    return combined.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return false;

      if (activeFilter === "all") return true;
      if (activeFilter === "folders") return item.isDirectory;
      if (item.isDirectory) return false;

      const cat = getFileCategory(item.name);
      if (activeFilter === "pdf") return cat === "pdf";
      if (activeFilter === "media") return cat === "image" || cat === "video";
      if (activeFilter === "code") return cat === "code" || cat === "archive";
      return true;
    });
  }, [directoriesList, filesList, searchQuery, activeFilter]);

  const isAccessError =
    errorMessage === "Directory not found or you do not have access to it!";

  // Drag & Drop handlers on the workspace
  function handleDragEnter(e) {
    e.preventDefault();
    dragDepthRef.current += 1;
    if (e.dataTransfer?.types?.includes("Files")) {
      setIsDraggingOver(true);
    }
  }

  function handleDragLeave(e) {
    e.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDraggingOver(false);
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  function handleDrop(e) {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingOver(false);
    if (isAccessError) return;
    const droppedFiles = Array.from(e.dataTransfer?.files || []);
    if (droppedFiles.length) startUploadingFiles(droppedFiles);
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen vault-aurora vault-grid-pattern flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400 text-sm">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
          <span>Verifying Vault Session...</span>
        </div>
      </div>
    );
  }

  return (
    <DirectoryContext.Provider
      value={{
        handleRowClick,
        activeContextMenu,
        handleContextMenu: (e, id) => {
          e.stopPropagation();
          e.preventDefault();
          setActiveContextMenu((prev) => (prev === id ? null : id));
        },
        closeContextMenu: () => setActiveContextMenu(null),
        getFileIcon: getFileCategory,
        isUploading: uploadingItems.length > 0,
        progressMap,
        handleCancelUpload,
        setDeleteItem,
        openRenameModal,
        openDetailsPopup,
        openPdfAssistant,
        BASE_URL,
      }}
    >
      <div
        className="min-h-screen vault-aurora vault-grid-pattern flex relative"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Drag & Drop Holographic Overlay */}
        {isDraggingOver && (
          <div className="fixed inset-0 z-50 bg-[#07090E]/85 backdrop-blur-md flex items-center justify-center p-6 pointer-events-none">
            <div className="w-full max-w-lg rounded-3xl border-2 border-dashed border-cyan-400 bg-cyan-500/10 p-10 text-center shadow-2xl shadow-cyan-500/20">
              <FaCloudUploadAlt className="text-5xl text-cyan-300 mx-auto mb-3 animate-bounce" />
              <h3 className="text-xl font-bold text-white">
                Drop files into {directoryName}
              </h3>
              <p className="text-sm text-cyan-200/80 mt-1">
                Upload multiple files at once — PDFs can be summarized with AI
              </p>
            </div>
          </div>
        )}

        {/* Left Telemetry Rail */}
        <VaultSidebar
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          counts={counts}
          telemetry={telemetry}
          user={userInfo}
          onNewFolder={() => setShowCreateDirModal(true)}
          onFileUpload={() => fileInputRef.current?.click()}
          onFolderUpload={() => folderInputRef.current?.click()}
          onNewNote={() => setShowNewNoteModal(true)}
          onPdfSummarizeUpload={() => pdfInputRef.current?.click()}
          onOpenFirstPdf={() => pdfFiles[0] && openPdfAssistant(pdfFiles[0])}
          disabled={isAccessError}
          mobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <DirectoryHeader
            breadcrumbs={breadcrumbs}
            directoryName={directoryName}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            viewMode={viewMode}
            setViewMode={setViewMode}
            onNewFolder={() => setShowCreateDirModal(true)}
            onFileUpload={() => fileInputRef.current?.click()}
            onFolderUpload={() => folderInputRef.current?.click()}
            onNewNote={() => setShowNewNoteModal(true)}
            onPdfSummarizeUpload={() => pdfInputRef.current?.click()}
            fileInputRef={fileInputRef}
            folderInputRef={folderInputRef}
            pdfInputRef={pdfInputRef}
            handleFileSelect={handleFileSelect}
            handleFolderSelect={handleFolderSelect}
            handlePdfSelect={handlePdfSelect}
            user={userInfo}
            baseUrl={BASE_URL}
            onAvatarChange={(picture) =>
              setUserInfo((prev) => ({ ...prev, picture }))
            }
            onLogout={handleLogout}
            onLogoutAll={handleLogoutAll}
            onOpenMobileMenu={() => setMobileSidebarOpen(true)}
            disabled={isAccessError}
          />

          <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto space-y-5">
            {errorMessage && !isAccessError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center justify-between">
                <span>{errorMessage}</span>
                <button
                  onClick={() => setErrorMessage("")}
                  className="text-rose-300 hover:text-white cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>
            )}

            {/* Quick Summary Strip when folder has items */}
            {!isAccessError && counts.all > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 rounded-2xl vault-glass text-xs text-slate-300">
                <div className="flex items-center gap-4 flex-wrap">
                  <span>
                    <strong className="text-white font-mono-tech">
                      {counts.folders}
                    </strong>{" "}
                    folders
                  </span>
                  <span className="text-slate-600">•</span>
                  <span>
                    <strong className="text-white font-mono-tech">
                      {filesList.length}
                    </strong>{" "}
                    files ({formatBytes(telemetry.totalBytes)})
                  </span>
                  {counts.pdf > 0 && (
                    <>
                      <span className="text-slate-600">•</span>
                      <span className="text-violet-300 flex items-center gap-1">
                        <HiSparkles /> {counts.pdf} PDF{counts.pdf > 1 ? "s" : ""}{" "}
                        ready for AI summary
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 hidden sm:inline">
                    Tip: Drag & drop multiple files anywhere to upload
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteItem({
                        isClearAll: true,
                        name: directoryName,
                        totalCount: counts.all,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    title="Delete all files and folders in this view"
                  >
                    <FaTrashAlt className="text-[10px]" />
                    <span>Delete All</span>
                  </button>
                </div>
              </div>
            )}

            {filteredItems.length === 0 ? (
              isAccessError ? (
                <div className="rounded-3xl vault-glass p-12 text-center max-w-md mx-auto mt-10">
                  <p className="text-rose-300 font-semibold">
                    Directory not found or you do not have access to it!
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl vault-glass border-dashed border-slate-700/80 p-12 text-center max-w-lg mx-auto mt-8">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 text-2xl mx-auto mb-4">
                    <FaCloudUploadAlt />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {searchQuery || activeFilter !== "all"
                      ? "No matching items"
                      : "Your spatial vault is empty"}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1.5 mb-5">
                    {searchQuery || activeFilter !== "all"
                      ? "Try clearing your search or switching to All Vault Items."
                      : "Drag & drop files here, or click + New to upload files, folders, or create a note."}
                  </p>
                  {!searchQuery && activeFilter === "all" && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition cursor-pointer"
                    >
                      Upload Files
                    </button>
                  )}
                </div>
              )
            ) : (
              <DirectoryList items={filteredItems} viewMode={viewMode} />
            )}
          </main>
        </div>

        {/* Floating Transfer Telemetry Dock */}
        {uploadingItems.length > 0 && (
          <div className="fixed bottom-5 right-5 z-40 w-80 vault-glass rounded-2xl p-4 shadow-2xl border border-cyan-500/35 space-y-2.5 animate-fade-up">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center justify-between">
              <span>Vault Upload Stream</span>
              <span className="font-mono-tech">
                {uploadingItems.length} active
              </span>
            </div>
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {uploadingItems.map((u) => {
                const pct = Math.floor(progressMap[u.id] || 0);
                return (
                  <div key={u.id} className="text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-slate-200">{u.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-tech text-cyan-300">
                          {pct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCancelUpload(u.id)}
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          title="Cancel upload"
                        >
                          <FaTimes className="text-[10px]" />
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Smart Post-Upload PDF Assistant Toast */}
        {uploadedPdfToast && !assistantPdf && (
          <div className="fixed bottom-5 left-5 lg:left-80 z-40 max-w-sm vault-glass rounded-2xl p-4 shadow-2xl border border-violet-500/45 animate-fade-up">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-500/35 flex items-center justify-center text-rose-400 shrink-0">
                <FaFilePdf />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <HiSparkles className="text-violet-400" />
                  <span>PDF Ready to Analyze</span>
                </div>
                <p className="text-xs text-slate-300 truncate mt-0.5">
                  {uploadedPdfToast.name}
                </p>
                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    onClick={() => openPdfAssistant(uploadedPdfToast)}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Summarize PDF
                  </button>
                  <button
                    onClick={() => setUploadedPdfToast(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modals & PDF Assistant Drawer */}
        {showCreateDirModal && (
          <CreateDirectoryModal
            newDirname={newDirname}
            setNewDirname={setNewDirname}
            onClose={() => setShowCreateDirModal(false)}
            onCreateDirectory={handleCreateDirectory}
          />
        )}

        {showRenameModal && (
          <RenameModal
            renameType={renameType}
            renameValue={renameValue}
            setRenameValue={setRenameValue}
            onClose={() => setShowRenameModal(false)}
            onRenameSubmit={handleRenameSubmit}
          />
        )}

        {showNewNoteModal && (
          <NewNoteModal
            onClose={() => setShowNewNoteModal(false)}
            onCreateNote={(file) => startUploadingFiles([file])}
          />
        )}

        {detailsItem && (
          <DetailsPopup item={detailsItem} onClose={closeDetailsPopup} />
        )}

        {deleteItem && (
          <ConfirmDeleteModal
            item={deleteItem}
            onConfirm={confirmDelete}
            onCancel={() => setDeleteItem(null)}
          />
        )}

        {assistantPdf && (
          <PdfAssistantDrawer
            file={assistantPdf}
            baseUrl={BASE_URL}
            onClose={() => setAssistantPdf(null)}
          />
        )}
      </div>
    </DirectoryContext.Provider>
  );
}

export default DirectoryView;
