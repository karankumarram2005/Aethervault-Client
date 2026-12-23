import { useDirectoryContext } from "../context/DirectoryContext";
import DirectoryItem from "./DirectoryItem";

function DirectoryList({ items, viewMode }) {
  const { progressMap } = useDirectoryContext();

  const folders = items.filter((item) => item.isDirectory);
  const files = items.filter((item) => !item.isDirectory);

  if (viewMode === "list") {
    return (
      <div className="rounded-2xl bg-[#0B0F18]/75 overflow-visible">
        <div className="flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-800/80">
          <span className="flex-1 min-w-0">Name</span>
          <div className="flex items-center gap-4 shrink-0 pr-9">
            <span className="w-16 text-center hidden sm:block">Format</span>
            <span className="w-16 text-right">Size</span>
            <span className="w-32 text-right hidden md:block">Modified</span>
          </div>
        </div>
        <div>
          {items.map((item) => (
            <DirectoryItem
              key={item.id}
              item={item}
              uploadProgress={progressMap[item.id] || 0}
              viewMode="list"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {folders.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Folders ({folders.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {folders.map((item) => (
              <DirectoryItem
                key={item.id}
                item={item}
                uploadProgress={0}
                viewMode="grid"
              />
            ))}
          </div>
        </section>
      )}

      {files.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Files ({files.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {files.map((item) => (
              <DirectoryItem
                key={item.id}
                item={item}
                uploadProgress={progressMap[item.id] || 0}
                viewMode="grid"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default DirectoryList;
