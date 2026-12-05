
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Mail,
} from "lucide-react";
import { toast } from "react-toastify";
import passwordService from "../services/passwordService";

function VerifyOtp() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const email = sessionStorage.getItem("iris_reset_email");

  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email not found. Please try again.");
      navigate("/forgot-password");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await passwordService.verifyOtp({
        email,
        OTP: otp,
      });

      const resetToken =
        response.resetToken ??
        response.ResetToken ??
        response.token ??
        response.Token;

      if (!resetToken) {
        toast.error("OTP verified, but reset token was not received.");
        return;
      }

      sessionStorage.setItem("iris_reset_token", resetToken);

      toast.success("OTP verified successfully!");
      navigate("/reset-password");
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error
          ? (error as {
              response?: { data?: { message?: string } };
            }).response?.data?.message
          : undefined;

      toast.error(message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="relative w-full max-w-sm rounded-2xl border border-[#29243F] bg-[#090910] p-6 shadow-2xl sm:p-8">

        {/* Back button */}
        <button
          type="button"
          onClick={() => navigate("/forgot-password")}
          className="mb-7 flex items-center gap-2 text-xs text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Back
        </button>

        {/* Icon */}
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
          <ShieldCheck size={21} />
        </div>

        {/* Heading */}
        <h1 className="text-xl font-semibold tracking-tight">
          Verify Your Email
        </h1>

        <p className="mt-2 text-xs leading-5 text-gray-400">
          Enter the 6-digit verification code sent to your email address.
        </p>

        {/* Email */}
        <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#29243F] bg-[#10101A] px-3 py-3">
          <Mail size={15} className="shrink-0 text-indigo-400" />
          <p className="break-all text-xs text-gray-300">
            {email || "Email not found"}
          </p>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">

          <div>
            <label className="mb-2 block text-xs font-medium text-gray-300">
              Verification Code
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-xl border border-[#29243F] bg-[#10101A] px-4 py-3 text-center text-lg tracking-[0.6em] text-white outline-none transition placeholder:text-gray-600 focus:border-[#818CF8]"
            />

            <p className="mt-2 text-[11px] text-gray-500">
              Please enter your 6-digit OTP.
            </p>
          </div>

          {/* Verify button */}
          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/10 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify OTP"}
            {!loading && <Sparkles size={15} />}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-gray-600">
          © 2026 IRIS AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default VerifyOtp;
