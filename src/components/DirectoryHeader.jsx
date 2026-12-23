import { useNavigate } from "react-router-dom";
import {
  FaBars,
  FaChevronRight,
  FaSearch,
  FaThLarge,
  FaList,
  FaHome,
} from "react-icons/fa";
import NewActionMenu from "./NewActionMenu";
import UserAccountMenu from "./UserAccountMenu";

function DirectoryHeader({
  breadcrumbs,
  directoryName,
  searchQuery,
  setSearchQuery,
  viewMode,
  setViewMode,
  onNewFolder,
  onFileUpload,
  onFolderUpload,
  onNewNote,
  onPdfSummarizeUpload,
  fileInputRef,
  folderInputRef,
  pdfInputRef,
  handleFileSelect,
  handleFolderSelect,
  handlePdfSelect,
  user,
  baseUrl,
  onAvatarChange,
  onLogout,
  onLogoutAll,
  onOpenMobileMenu,
  disabled = false,
}) {
  const navigate = useNavigate();

  const crumbs =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs
      : [{ id: "", name: directoryName || "My Vault" }];

  return (
    <header className="sticky top-0 z-30 px-4 md:px-6 py-3 border-b border-slate-800/80 bg-[#080B12]/85 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
      {/* Left: Interactive Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-sm overflow-x-auto no-scrollbar min-w-0">
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;
          return (
            <div key={crumb.id || idx} className="flex items-center gap-1.5 shrink-0">
              {idx > 0 && (
                <FaChevronRight className="text-[10px] text-slate-600" />
              )}
              <button
                onClick={() => {
                  if (idx === 0) navigate("/");
                  else navigate(`/directory/${crumb.id}`);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  isLast
                    ? "bg-slate-800/90 text-white font-bold border border-slate-700/80"
                    : "text-slate-400 hover:text-cyan-300 hover:bg-slate-900"
                }`}
              >
                {idx === 0 && <FaHome className="text-cyan-400 text-xs" />}
                <span className="truncate max-w-[160px]">{crumb.name}</span>
              </button>
            </div>
          );
        })}
      </nav>

      {/* Right: Search + View Switch + Mobile +New + Top-Right Account + Top-Right Hamburger */}
      <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
        <div className="relative flex-1 sm:w-56 md:w-64">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files & folders..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-900/90 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/40"
          />
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            title="Spatial Grid View"
            className={`p-2 rounded-lg text-xs transition cursor-pointer ${
              viewMode === "grid"
                ? "bg-cyan-500/20 text-cyan-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FaThLarge />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            title="Compact List View"
            className={`p-2 rounded-lg text-xs transition cursor-pointer ${
              viewMode === "list"
                ? "bg-cyan-500/20 text-cyan-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FaList />
          </button>
        </div>

        {/* Mobile + New Quick Button */}
        <div className="lg:hidden">
          <NewActionMenu
            compact
            onNewFolder={onNewFolder}
            onFileUpload={onFileUpload}
            onFolderUpload={onFolderUpload}
            onNewNote={onNewNote}
            onPdfSummarizeUpload={onPdfSummarizeUpload}
            disabled={disabled}
          />
        </div>

        {/* Top-Right User Account & Avatar Menu */}
        <UserAccountMenu
          user={user}
          baseUrl={baseUrl}
          onAvatarChange={onAvatarChange}
          onLogout={onLogout}
          onLogoutAll={onLogoutAll}
        />

        {/* Top-Right Mobile Hamburger */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
          aria-label="Open menu"
        >
          <FaBars />
        </button>

        {/* Hidden Upload Inputs */}
        <input
          ref={fileInputRef}
          id="file-upload"
          type="file"
          className="hidden"
          multiple
          onChange={handleFileSelect}
        />
        <input
          ref={folderInputRef}
          id="folder-upload"
          type="file"
          className="hidden"
          webkitdirectory=""
          directory=""
          multiple
          onChange={handleFolderSelect}
        />
        <input
          ref={pdfInputRef}
          id="pdf-summarize-upload"
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={handlePdfSelect}
        />
      </div>
    </header>
  );
}

export default DirectoryHeader;
