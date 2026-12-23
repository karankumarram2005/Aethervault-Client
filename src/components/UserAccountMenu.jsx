import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCamera,
  FaTrash,
  FaSignOutAlt,
  FaUsers,
  FaChevronDown,
} from "react-icons/fa";
import { removeUserAvatar, uploadUserAvatar } from "../api/userApi";
import { extractApiError } from "../utils/formatters";

function UserAccountMenu({
  user,
  baseUrl,
  onAvatarChange,
  onLogout,
  onLogoutAll,
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const menuRef = useRef(null);
  const avatarInputRef = useRef(null);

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

  if (!user?.loggedIn) {
    return (
      <button
        type="button"
        onClick={() => navigate("/login")}
        className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer transition"
      >
        Sign In
      </button>
    );
  }

  const isDefaultClipart = user.picture?.includes("vecteezy.com");
  const hasDisplayAvatar = Boolean(user.picture) && !isDefaultClipart;
  const resolvedAvatarSrc = hasDisplayAvatar
    ? user.picture.startsWith("/user/avatar/")
      ? `${baseUrl}${user.picture}`
      : user.picture
    : "";

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAvatarError("");
    setAvatarBusy(true);
    try {
      const data = await uploadUserAvatar(file);
      onAvatarChange?.(data.picture);
    } catch (err) {
      setAvatarError(extractApiError(err, "Failed to upload avatar."));
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleAvatarRemove() {
    setAvatarError("");
    setAvatarBusy(true);
    try {
      await removeUserAvatar();
      onAvatarChange?.("");
    } catch (err) {
      setAvatarError(extractApiError(err, "Failed to remove avatar."));
    } finally {
      setAvatarBusy(false);
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={handleAvatarUpload}
      />

      <button
        type="button"
        onClick={() => {
          setAvatarError("");
          setOpen((prev) => !prev);
        }}
        className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 transition cursor-pointer"
        title="Account & Profile Photo"
      >
        {resolvedAvatarSrc ? (
          <img
            src={resolvedAvatarSrc}
            alt={user.name}
            className="w-7 h-7 rounded-full object-cover border border-cyan-500/40"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white font-bold text-xs">
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
        )}
        <span className="hidden md:inline text-xs font-semibold text-slate-200 max-w-[110px] truncate">
          {user.name}
        </span>
        <FaChevronDown className="text-[10px] text-slate-400 hidden sm:inline" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[#0D1320] border border-slate-700/85 shadow-2xl p-3 z-50 space-y-3 animate-fade-up">
          {/* Profile Header with Avatar Edit */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => avatarInputRef.current?.click()}
              title="Click to upload profile photo"
              className="relative group shrink-0 cursor-pointer rounded-full focus:outline-none"
            >
              {resolvedAvatarSrc ? (
                <img
                  src={resolvedAvatarSrc}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover border border-cyan-500/45 group-hover:opacity-80 transition"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white font-bold text-base group-hover:opacity-85 transition">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#0B0F18] border border-cyan-400/70 flex items-center justify-center text-[9px] text-cyan-300">
                <FaCamera />
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-white truncate">
                  {user.name}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono-tech">
                  {user.role || "User"}
                </span>
              </div>
              <div className="text-xs text-slate-400 truncate">
                {user.email}
              </div>
            </div>
          </div>

          {avatarError && (
            <div className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
              {avatarError}
            </div>
          )}

          {/* Avatar Actions */}
          <div className="space-y-1">
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => avatarInputRef.current?.click()}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-800/90 text-xs font-medium text-slate-200 transition cursor-pointer disabled:opacity-50"
            >
              <FaCamera className="text-cyan-400" />
              <span>
                {avatarBusy
                  ? "Updating photo..."
                  : hasDisplayAvatar
                    ? "Change Profile Photo"
                    : "Upload Profile Photo"}
              </span>
            </button>

            {(hasDisplayAvatar || isDefaultClipart) && (
              <button
                type="button"
                disabled={avatarBusy}
                onClick={handleAvatarRemove}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-500/15 text-xs font-medium text-rose-300 transition cursor-pointer disabled:opacity-50"
              >
                <FaTrash className="text-rose-400" />
                <span>Remove Profile Photo</span>
              </button>
            )}

            {user.role && user.role !== "User" && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/users");
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-xs font-medium text-emerald-300 transition cursor-pointer"
              >
                <FaUsers />
                <span>Team & User Console</span>
              </button>
            )}
          </div>

          {/* Logout Actions */}
          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
            >
              <FaSignOutAlt className="text-cyan-400" /> Logout
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogoutAll();
              }}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 text-xs font-semibold transition cursor-pointer"
            >
              Logout All
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserAccountMenu;
