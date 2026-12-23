import { FaShieldAlt, FaLock, FaCloudUploadAlt } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

function AuthShell({ badge, title, subtitle, children }) {
  return (
    <div className="min-h-screen vault-aurora vault-grid-pattern flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden vault-glass shadow-2xl border border-slate-800/90">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-gradient-to-br from-[#0B1220] via-[#0A0E18] to-[#120D24] border-r border-slate-800/80 relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-violet-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-violet-500 p-[1.5px]">
              <div className="w-full h-full rounded-[10px] bg-[#080B13] flex items-center justify-center">
                <FaShieldAlt className="text-cyan-300 text-xl" />
              </div>
            </div>
            <div>
              <div className="text-lg font-extrabold text-white tracking-tight">
                AetherVault{" "}
                <span className="text-[11px] font-mono-tech px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  OS
                </span>
              </div>
              <div className="text-xs text-slate-400">
                Neural Spatial Cloud Storage
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-8">
            <h1 className="text-3xl font-extrabold leading-tight text-white">
              Storage that actually{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-violet-400 bg-clip-text text-transparent">
                understands your files.
              </span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Experience a spatial file vault built with zero-trust OTP &
              Google One Tap security, real-time storage telemetry, and an
              instant PDF Assistant.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300 shrink-0">
                  <HiSparkles />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Instant PDF Assistant
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Summarize any uploaded PDF in seconds and ask questions
                    directly.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
                  <FaCloudUploadAlt />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Spatial Bento Workspace
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Drag-and-drop streaming, smart lenses, and live file
                    telemetry.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 shrink-0">
                  <FaLock />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Multi-Session Security
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Signed HTTP-only sessions, email OTP verification & Google
                    OAuth.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-xs font-mono-tech text-slate-500">
            ENCRYPTED VAULT PROTOCOL · READY
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 bg-[#0A0E17]/95 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-block text-[11px] font-mono-tech uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 mb-3">
              {badge}
            </span>
            <h2 className="text-2xl font-extrabold text-white">{title}</h2>
            <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthShell;
