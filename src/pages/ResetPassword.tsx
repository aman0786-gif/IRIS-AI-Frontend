
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import passwordService from "../services/passwordService";

function ResetPassword() {
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const email = sessionStorage.getItem("iris_reset_email");
  const resetToken = sessionStorage.getItem("iris_reset_token");

  const handleResetPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!email || !resetToken) {
      toast.error("Your verification session has expired. Please try again.");
      navigate("/forgot-password");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await passwordService.resetPassword({
        email,
        resetToken,
        newPassword,
        confirmPassword,
      });

      sessionStorage.removeItem("iris_reset_email");
      sessionStorage.removeItem("iris_reset_token");

      toast.success("Password reset successfully!");
      navigate("/login");
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error
          ? (error as {
              response?: { data?: { message?: string } };
            }).response?.data?.message
          : undefined;

      toast.error(message || "Unable to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-full border border-[#29243F] bg-[#10101A] py-2.5 pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-[#818CF8]";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="relative w-full max-w-sm rounded-2xl border border-[#29243F] bg-[#090910] p-6 shadow-2xl sm:p-8">

        {/* Back button */}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="mb-7 flex items-center gap-2 text-xs text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Back to Login
        </button>

        {/* Logo */}
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
          <Sparkles size={21} />
        </div>

        {/* Heading */}
        <h1 className="text-xl font-semibold tracking-tight">
          Reset Password
        </h1>

        <p className="mt-2 text-xs leading-5 text-gray-400">
          Create a new password to secure your IRIS AI account.
        </p>

        {/* Security note */}
        <div className="mt-5 flex items-center gap-2 rounded-lg border border-indigo-400/10 bg-indigo-500/5 px-3 py-2.5">
          <ShieldCheck size={15} className="shrink-0 text-indigo-400" />
          <p className="text-[11px] text-gray-400">
            Your new password must contain at least 8 characters.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleResetPassword} className="mt-6 space-y-4">

          {/* New Password */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-300">
              New Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-300">
              Confirm Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                className={inputClass}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !newPassword || !confirmPassword}
            className="mt-2 w-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/10 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Updating Password..." : "Reset Password"}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-gray-600">
          © 2026 IRIS AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
