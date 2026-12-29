import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin, useGoogleOneTapLogin } from "@react-oauth/google";
import {
  FaEnvelope,
  FaLock,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import AuthShell from "./components/AuthShell";
import { loginWithGoogle } from "./api/authApi";
import { loginUser } from "./api/userApi";
import { extractApiError } from "./utils/formatters";

const HAS_GOOGLE_CLIENT_ID = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

function GoogleAuthSection({ onSuccess, onError }) {
  useGoogleOneTapLogin({
    onSuccess,
    onError: () => console.log("Google One Tap failed"),
    cancel_on_tap_outside: false,
  });

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        theme="filled_black"
        text="continue_with"
        shape="pill"
      />
    </div>
  );
}

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const data = await loginWithGoogle(credentialResponse.credential);
      if (!data.error) navigate("/");
    } catch (err) {
      console.error("Google login failed:", err);
      setServerError(extractApiError(err, "Google sign-in failed."));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (serverError) setServerError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = await loginUser(formData);
      if (data.error) setServerError(data.error);
      else navigate("/");
    } catch (err) {
      console.error("Login error:", err);
      setServerError(extractApiError(err, "Invalid email or password."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasError = Boolean(serverError);

  return (
    <AuthShell
      badge="Vault Access"
      title="Welcome back"
      subtitle="Sign in to access your files and PDF Assistant."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-900/90 border text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition ${
                hasError
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-slate-700/80 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              }`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-900/90 border text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition ${
                hasError
                  ? "border-rose-500/70 focus:border-rose-400"
                  : "border-slate-700/80 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 transition cursor-pointer p-1"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        </div>

        {serverError && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? "Signing in..." : "Enter Vault"}</span>
          <FaArrowRight className="text-xs" />
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-5">
        New to AetherVault?{" "}
        <Link
          className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline"
          to="/register"
        >
          Create an account
        </Link>
      </p>

      <div className="relative text-center my-5">
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-slate-800" />
        <span className="relative bg-[#0A0E17] px-3 text-[11px] uppercase tracking-wider text-slate-500">
          Or continue with
        </span>
      </div>

      {HAS_GOOGLE_CLIENT_ID ? (
        <GoogleAuthSection
          onSuccess={handleGoogleSuccess}
          onError={() => setServerError("Google sign-in failed.")}
        />
      ) : (
        <p className="text-center text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
          Google Sign-In is unavailable: set VITE_GOOGLE_CLIENT_ID in environment
          variables.
        </p>
      )}
    </AuthShell>
  );
};

export default Login;
