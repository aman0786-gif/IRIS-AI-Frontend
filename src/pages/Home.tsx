
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  MessageSquare,
  Sparkles,
  Zap,
  ShieldCheck,
} from "lucide-react";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-hidden bg-black text-white">

      {/* Navbar */}
      <nav className="border-b border-[#1F2937]">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-6 lg:px-10">

          <div
            className="flex cursor-pointer items-center gap-3"
            onClick={() => navigate("/")}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6366F1]">
              <span className="text-xl font-bold text-white">I</span>
            </div>

            <span className="text-lg font-bold">
              IRIS <span className="text-[#818CF8]">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-medium text-gray-300 transition hover:text-white"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/register")}
              className="rounded-xl bg-[#6366F1] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-[#5558E8]"
            >
              Get Started
            </button>
          </div>

        </div>
      </nav>

      {/* Main Hero */}
      <main className="relative flex min-h-[calc(100vh-68px)] items-center justify-center px-6 py-8">

        {/* Cloud Glow */}
        <div className="pointer-events-none absolute left-1/2 top-[10%] h-[150px] w-[300px] -translate-x-1/2">
          <div className="absolute left-1/2 top-8 h-28 w-44 -translate-x-1/2 rounded-full bg-indigo-600/30 blur-[65px]" />
          <div className="absolute left-5 top-12 h-24 w-28 rounded-full bg-violet-600/20 blur-[55px]" />
          <div className="absolute right-5 top-12 h-24 w-28 rounded-full bg-blue-600/20 blur-[55px]" />
        </div>

        {/* Bottom Glow */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-[180px] w-[500px] -translate-x-1/2 bg-indigo-600/10 blur-[120px]" />

        <div className="relative z-10 mx-auto w-full max-w-4xl text-center">

          {/* Logo */}
          <div className="relative mb-6 flex justify-center">
            <div className="absolute left-1/2 top-1/2 h-28 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6366F1]/30 blur-3xl" />

            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6366F1] shadow-[0_0_45px_rgba(99,102,241,0.35)]">
              <span className="text-3xl font-bold text-white">I</span>
            </div>
          </div>

          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#29364D] bg-[#0B1120]/80 px-4 py-2">
            <Sparkles size={14} className="text-[#818CF8]" />
            <span className="text-xs text-gray-300 sm:text-sm">
              Meet your intelligent AI assistant
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
            Your Ideas.
            <br />
            Your{" "}
            <span className="text-[#818CF8]">
              Intelligence.
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-gray-400 sm:text-base">
            Experience a smarter way to think, create and explore.
            IRIS AI helps turn your questions into ideas and your
            ideas into possibilities.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">

            <button
              onClick={() => navigate("/register")}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#6366F1] px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/20 transition hover:bg-[#5558E8] sm:w-auto"
            >
              Get Started

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#29364D] bg-[#0B1120] px-7 py-3.5 text-sm font-semibold text-gray-200 transition hover:bg-[#111827] sm:w-auto"
            >
              <MessageSquare size={16} />
              Start Chatting
            </button>

          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">

            <div className="rounded-2xl border border-[#1F2937] bg-[#080808] p-5 transition hover:border-[#6366F1]/50">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10">
                <Zap size={18} className="text-[#818CF8]" />
              </div>

              <h3 className="text-sm font-semibold">
                Smart Responses
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
                Get helpful answers and explore ideas with AI.
              </p>
            </div>

            <div className="rounded-2xl border border-[#1F2937] bg-[#080808] p-5 transition hover:border-[#6366F1]/50">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10">
                <Sparkles size={18} className="text-[#818CF8]" />
              </div>

              <h3 className="text-sm font-semibold">
                AI Conversations
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
                Enjoy natural conversations that inspire creativity.
              </p>
            </div>

            <div className="rounded-2xl border border-[#1F2937] bg-[#080808] p-5 transition hover:border-[#6366F1]/50">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10">
                <ShieldCheck size={18} className="text-[#818CF8]" />
              </div>

              <h3 className="text-sm font-semibold">
                Your Private Space
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-gray-500 sm:text-sm">
                A personal space for your questions and ideas.
              </p>
            </div>

          </div>

          {/* Powered By */}
          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-600">
            <span>Powered by</span>
            <span className="font-medium text-[#818CF8]">
              Google Gemini
            </span>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1F2937] px-6 py-4">
        <p className="text-center text-xs text-gray-600">
          © 2026 IRIS AI. Developed by Aman Kumar.
        </p>
      </footer>

    </div>
  );
}

export default Home;
