
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#050508] text-white">

      <style>{`
        @keyframes orbitOne {
          from { transform: rotateX(65deg) rotateZ(0deg); }
          to { transform: rotateX(65deg) rotateZ(360deg); }
        }

        @keyframes orbitTwo {
          from { transform: rotateX(65deg) rotateY(60deg) rotateZ(0deg); }
          to { transform: rotateX(65deg) rotateY(60deg) rotateZ(360deg); }
        }

        @keyframes orbitThree {
          from { transform: rotateX(65deg) rotateY(-60deg) rotateZ(0deg); }
          to { transform: rotateX(65deg) rotateY(-60deg) rotateZ(360deg); }
        }

        @keyframes corePulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 25px rgba(99,102,241,.45),
                        0 0 65px rgba(99,102,241,.2);
          }
          50% {
            transform: scale(1.08);
            box-shadow: 0 0 40px rgba(129,140,248,.75),
                        0 0 100px rgba(99,102,241,.35);
          }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: .35; }
          50% { opacity: .7; }
        }

        .orbit-container {
          position: relative;
          width: 250px;
          height: 250px;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 900px;
        }

        .orbit {
          position: absolute;
          width: 225px;
          height: 88px;
          border: 1.5px solid rgba(129,140,248,.65);
          border-radius: 50%;
          transform-style: preserve-3d;
          will-change: transform;
        }

        .orbit-one {
          animation: orbitOne 8s linear infinite;
        }

        .orbit-two {
          border-color: rgba(167,139,250,.75);
          animation: orbitTwo 10s linear infinite;
        }

        .orbit-three {
          border-color: rgba(99,102,241,.75);
          animation: orbitThree 12s linear infinite;
        }

        .orbit-dot {
          position: absolute;
          top: 50%;
          right: -5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #c4b5fd;
          box-shadow: 0 0 15px #a78bfa;
        }

        .core-pulse {
          animation: corePulse 3s ease-in-out infinite;
        }

        .background-glow {
          animation: glowPulse 5s ease-in-out infinite;
        }

        @media (max-width: 480px) {
          .orbit-container {
            width: 220px;
            height: 220px;
          }

          .orbit {
            width: 190px;
            height: 76px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .orbit, .core-pulse, .background-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="background-glow absolute left-1/2 top-[-170px] h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[120px]" />

        <div className="absolute bottom-[-180px] left-1/2 h-[350px] w-[350px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-20 border-b border-white/[0.07] bg-black/40 backdrop-blur-xl">
        <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between px-4 sm:h-[68px] sm:px-8">

          <div
            className="flex cursor-pointer items-center gap-2.5"
            onClick={() => navigate("/")}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
              <span className="text-lg font-bold">I</span>
            </div>

            <span className="text-base font-bold tracking-wide">
              IRIS <span className="text-indigo-400">AI</span>
            </span>
          </div>

          {/* Navbar Buttons */}
          <div className="flex items-center gap-2.5 sm:gap-3">

            <button
              onClick={() => navigate("/login")}
              className="rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-gray-300 transition hover:border-indigo-400/40 hover:bg-white/[0.05] hover:text-white sm:px-4 sm:text-sm"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/register")}
              className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 sm:px-5 sm:text-sm"
            >
              Get Started
            </button>

          </div>
        </div>
      </nav>

      {/* Main Hero */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-10 pt-5 text-center sm:px-8 sm:pt-8">

        {/* Animated IRIS Logo */}
        <div className="relative mb-5 flex w-full items-center justify-center sm:mb-7">

          <div className="pointer-events-none absolute h-48 w-48 rounded-full bg-indigo-600/20 blur-[85px] sm:h-60 sm:w-60" />

          <div className="orbit-container">

            {/* Center Core */}
            <div className="absolute z-10 flex items-center justify-center">
              <div className="core-pulse flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-indigo-300/30 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-700 shadow-2xl">
                <span className="text-4xl font-bold text-white">I</span>
              </div>
            </div>

            {/* Rotating Orbits */}
            <div className="orbit orbit-one">
              <span className="orbit-dot" />
            </div>

            <div className="orbit orbit-two">
              <span className="orbit-dot" />
            </div>

            <div className="orbit orbit-three">
              <span className="orbit-dot" />
            </div>

          </div>
        </div>

        {/* Badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/[0.08] px-3.5 py-1.5">
          <Sparkles size={13} className="text-indigo-400" />

          <span className="text-[10px] font-medium tracking-wide text-indigo-200 sm:text-xs">
            YOUR PERSONAL AI ASSISTANT
          </span>
        </div>

        {/* Heading */}
        <h1 className="max-w-3xl text-[34px] font-bold leading-[1.2] tracking-tight sm:text-5xl lg:text-6xl">
          Your Ideas.
          <br />

          Your{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
            Intelligence.
          </span>
        </h1>

        {/* Description */}
        <p className="mt-4 max-w-md text-[13px] leading-6 text-gray-400 sm:max-w-xl sm:text-sm sm:leading-7">
          Experience a smarter way to think, create and explore.
          IRIS AI transforms your questions into ideas and your
          ideas into possibilities.
        </p>

        {/* Hero Buttons */}
        <div className="mt-7 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">

          <button
            onClick={() => navigate("/register")}
            className="group flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 text-[13px] font-semibold shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
          >
            Get Started

            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>

          <button
            onClick={() => navigate("/login")}
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-7 text-[13px] font-semibold text-gray-200 transition hover:border-indigo-400/40 hover:bg-white/[0.08] sm:w-auto"
          >
            Login
          </button>

        </div>

        {/* Powered By */}
        <div className="mt-9 flex items-center justify-center gap-2 text-[11px] text-gray-500">
          <span>Powered by</span>
          <span className="font-semibold text-indigo-400">
            Google Gemini
          </span>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] px-5 py-4">
        <p className="text-center text-[10px] text-gray-600 sm:text-xs">
          © 2026 IRIS AI. Developed by Aman Kumar.
        </p>
      </footer>

    </div>
  );
}

export default Home;
