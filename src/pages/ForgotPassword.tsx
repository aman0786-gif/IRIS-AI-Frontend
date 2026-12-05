
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Sparkles,
  LoaderCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import passwordService from "../services/passwordService";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      await passwordService.forgotPassword({
        email: email.trim(),
      });

      sessionStorage.setItem("iris_reset_email", email.trim());

      toast.success("OTP sent to your email!");

      navigate("/verify-otp");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to send OTP. Please try again."
        );
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="relative w-full max-w-sm">

        {/* Logo */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
            <Sparkles size={21} />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">
            IRIS <span className="text-indigo-400">AI</span>
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            Your Ideas. Your Intelligence.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#29243F] bg-[#090910] p-6 shadow-2xl sm:p-8">

          <h2 className="text-xl font-semibold tracking-tight">
            Forgot Password?
          </h2>

          <p className="mt-2 text-xs leading-5 text-gray-400">
            Enter your registered email address. We'll send you a
            verification code to reset your password.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <div>
              <label className="mb-2 block text-xs font-medium text-gray-300">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-full border border-[#29243F] bg-[#10101A] px-4 py-3 transition focus-within:border-[#818CF8]">
                <Mail size={16} className="shrink-0 text-gray-500" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                  autoComplete="email"
                  className="w-full bg-transparent text-xs text-white outline-none placeholder:text-gray-500"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/10 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Send OTP
                  <Sparkles size={15} />
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <Link
            to="/login"
            className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400 transition hover:text-indigo-400"
          >
            <ArrowLeft size={15} />
            Back to Login
          </Link>

        </div>

        <p className="mt-6 text-center text-[11px] text-gray-600">
          © 2026 IRIS AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
