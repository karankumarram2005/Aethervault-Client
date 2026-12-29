import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin, useGoogleOneTapLogin } from "@react-oauth/google";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import AuthShell from "./components/AuthShell";
import { loginWithGoogle, sendOtp, verifyOtp } from "./api/authApi";
import { registerUser } from "./api/userApi";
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

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);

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

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (serverError) setServerError("");
    if (name === "email") {
      setOtpError("");
      setOtpSent(false);
      setOtpVerified(false);
      setCountdown(0);
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendOtp = async () => {
    if (!formData.email) return setOtpError("Please enter your email first.");
    try {
      setIsSending(true);
      await sendOtp(formData.email);
      setOtpSent(true);
      setCountdown(60);
      setOtpError("");
    } catch (err) {
      setOtpError(extractApiError(err, "Failed to send OTP."));
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return setOtpError("Please enter OTP.");
    try {
      setIsVerifying(true);
      await verifyOtp(formData.email, otp);
      setOtpVerified(true);
      setOtpError("");
    } catch (err) {
      setOtpError(extractApiError(err, "Invalid or expired OTP."));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otpVerified) return setOtpError("Please verify your email with OTP.");
    try {
      await registerUser({ ...formData, otp });
      setIsSuccess(true);
      setTimeout(() => navigate("/login"), 1600);
    } catch (err) {
      setServerError(extractApiError(err, "Registration failed."));
    }
  };

  return (
    <AuthShell
      badge="Create Identity"
      title="Initialize your Vault"
      subtitle="Verify your email with a 4-digit OTP or join via Google."
    >
      <form className="space-y-3.5" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input
              type="text"
              name="name"
              required
              placeholder="Your full name"
              value={formData.name}
              onChange={handleChange}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Email Address
          </label>
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900/90 border text-sm text-slate-100 placeholder-slate-500 focus:outline-none ${
                  serverError
                    ? "border-rose-500/70 focus:border-rose-400"
                    : "border-slate-700/80 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
                }`}
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={isSending || countdown > 0 || otpVerified}
              className="px-3.5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/35 text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition shrink-0 cursor-pointer"
            >
              {otpVerified
                ? "Verified"
                : isSending
                  ? "Sending..."
                  : countdown > 0
                    ? `${countdown}s`
                    : "Send OTP"}
            </button>
          </div>
        </div>

        {otpSent && (
          <div className="animate-fade-up">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              4-Digit OTP Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                placeholder="0000"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                disabled={otpVerified}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-sm font-mono-tech tracking-widest text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-400"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifying || otpVerified}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  otpVerified
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 border border-violet-500/40"
                }`}
              >
                {otpVerified && <FaCheckCircle />}
                {isVerifying
                  ? "Verifying..."
                  : otpVerified
                    ? "Verified"
                    : "Verify OTP"}
              </button>
            </div>
          </div>
        )}

        {otpError && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-300">
            {otpError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              placeholder="Minimum 4 characters"
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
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
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-300">
            {serverError}
          </div>
        )}

        <button
          type="submit"
          className={`w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition cursor-pointer ${
            !otpVerified || isSuccess ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={!otpVerified || isSuccess}
        >
          {isSuccess
            ? "Account Created! Redirecting..."
            : "Create Vault Account"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-4">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>

      <div className="relative text-center my-4">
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

export default Register;
