import { Link } from "react-router-dom";
import { FaArrowLeft, FaShieldAlt } from "react-icons/fa";

function LegalPage({ mode = "privacy" }) {
  const isPrivacy = mode === "privacy";

  return (
    <div className="min-h-screen vault-aurora vault-grid-pattern p-6 md:p-12 flex items-center justify-center">
      <div className="w-full max-w-3xl vault-glass rounded-3xl p-7 md:p-10 border border-slate-800 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-violet-500 p-[1.5px]">
              <div className="w-full h-full rounded-[10px] bg-[#080B13] flex items-center justify-center">
                <FaShieldAlt className="text-cyan-300 text-lg" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">
                {isPrivacy ? "Privacy Policy" : "Terms of Service"}
              </h1>
              <p className="text-xs text-slate-400">
                AetherVault — Neural Spatial Cloud Storage
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition"
          >
            <FaArrowLeft className="text-[10px]" /> Back to Login
          </Link>
        </div>

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white">AetherVault</strong> respects your
              privacy. When you sign in using Email OTP or Google OAuth, we only
              collect your name, email address, and profile picture to identify
              your private vault workspace.
            </p>
            <p>
              Files, folders, and PDF documents you upload are stored privately
              for your account and are never shared publicly or sold to third
              parties. PDF Assistant analysis runs on your document solely when
              you request a summary or ask a question.
            </p>
            <p>
              You can log out, terminate all active sessions, remove your profile
              photo, or delete any uploaded files and folders at any time.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              By accessing <strong className="text-white">AetherVault</strong>,
              you agree to use the cloud storage and PDF Assistant features
              responsibly and only upload content you own or have permission to
              store.
            </p>
            <p>
              Accounts are protected by HTTP-only signed session cookies and
              email verification. You are responsible for maintaining the
              confidentiality of your login credentials.
            </p>
            <p>
              Service is provided as-is for personal and productivity storage
              workflows.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default LegalPage;
