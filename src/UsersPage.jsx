import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUsers, FaSignOutAlt, FaTrash } from "react-icons/fa";
import {
  fetchAllUsers,
  fetchUser,
  deleteUserById,
  logoutUserById,
} from "./api/userApi";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [userName, setUserName] = useState("Guest User");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("User");
  const navigate = useNavigate();

  const logoutUser = async (user) => {
    const confirmed = confirm(`You are about to logout ${user.email}`);
    if (!confirmed) return;
    try {
      await logoutUserById(user.id);
      fetchUsers();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const deleteUser = async (user) => {
    const confirmed = confirm(`You are about to delete ${user.email}`);
    if (!confirmed) return;
    try {
      await deleteUserById(user.id);
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCurrentUser();
  }, []);

  async function fetchUsers() {
    try {
      const data = await fetchAllUsers();
      setUsers(data);
    } catch (err) {
      if (err.response?.status === 403) navigate("/");
      else if (err.response?.status === 401) navigate("/login");
      else console.error("Fetching users failed:", err);
    }
  }

  async function fetchCurrentUser() {
    try {
      const data = await fetchUser();
      setUserName(data.name);
      setUserEmail(data.email);
      setUserRole(data.role);
    } catch (err) {
      if (err.response?.status === 401) navigate("/login");
      else console.error("Fetching user failed:", err);
    }
  }

  const activeCount = users.filter((u) => u.isLoggedIn).length;

  return (
    <div className="min-h-screen vault-aurora vault-grid-pattern p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="p-2.5 rounded-xl vault-glass hover:border-cyan-400/50 text-slate-300 hover:text-white transition cursor-pointer"
              title="Back to Vault"
            >
              <FaArrowLeft />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                <FaUsers className="text-cyan-400" />
                <span>Vault Team & Sessions</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Signed in as <strong className="text-slate-200">{userName}</strong>{" "}
                <span className="font-mono-tech text-cyan-300">({userRole})</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="vault-glass rounded-xl px-4 py-2 text-xs">
              <span className="text-slate-400">Total Users: </span>
              <strong className="text-white font-mono-tech">{users.length}</strong>
            </div>
            <div className="vault-glass rounded-xl px-4 py-2 text-xs">
              <span className="text-slate-400">Active Sessions: </span>
              <strong className="text-emerald-300 font-mono-tech">
                {activeCount}
              </strong>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="vault-glass rounded-2xl overflow-hidden border border-slate-800/90 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Session Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-800/30 transition"
                  >
                    <td className="p-4 font-semibold text-white">
                      {user.name}
                    </td>
                    <td className="p-4 text-slate-300 font-mono-tech text-xs">
                      {user.email}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono-tech bg-slate-800 text-cyan-300 border border-slate-700">
                        {user.role || "User"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                          user.isLoggedIn
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            : "bg-slate-800/80 text-slate-400 border-slate-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            user.isLoggedIn ? "bg-emerald-400" : "bg-slate-500"
                          }`}
                        />
                        {user.isLoggedIn ? "Active" : "Offline"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => logoutUser(user)}
                          disabled={!user.isLoggedIn}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition ${
                            user.isLoggedIn
                              ? "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer"
                              : "bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed"
                          }`}
                        >
                          <FaSignOutAlt /> Logout
                        </button>
                        {userRole === "Admin" && (
                          <button
                            onClick={() => deleteUser(user)}
                            disabled={user.email === userEmail}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition ${
                              user.email === userEmail
                                ? "bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed"
                                : "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 cursor-pointer"
                            }`}
                          >
                            <FaTrash /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
