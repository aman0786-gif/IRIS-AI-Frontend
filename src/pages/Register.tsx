
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff, Mail, LockKeyhole, UserRound } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";

import authService from "../services/authService";

interface ApiErrorData {
  message?: string;
  title?: string;
}

interface AuthResponse {
  token: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
}

function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const saveUserSession = (response: AuthResponse) => {
    localStorage.setItem("iris_token", response.token);
    localStorage.setItem("iris_refreshToken", response.refreshToken);
    localStorage.setItem("iris_userId", response.userId);
    localStorage.setItem("iris_name", response.name);
    localStorage.setItem("iris_email", response.email);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // NORMAL REGISTRATION
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await authService.register(formData);

      toast.success("Account created successfully!");

      navigate("/login");
    } catch (error: unknown) {
      let message = "Registration failed. Please try again.";

      if (axios.isAxiosError<ApiErrorData>(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.title ||
          message;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE REGISTRATION / LOGIN
  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse
  ) => {
    if (!credentialResponse.credential) {
      toast.error("Google authentication token not received.");
      return;
    }

    try {
      setGoogleLoading(true);

      const response: AuthResponse = await authService.googleLogin(
        credentialResponse.credential
      );

      saveUserSession(response);

      toast.success("Welcome to IRIS AI!");
      navigate("/chat");
    } catch (error: unknown) {
      let message = "Google registration failed. Please try again.";

      if (axios.isAxiosError<ApiErrorData>(error)) {
        message =
          error.response?.data?.message ||
          error.response?.data?.title ||
          message;
      }

      toast.error(message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#252535] bg-[#0B0B0F] py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#818CF8]";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      {/* Register card */}
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[#1F1F2D] bg-[#08080D] p-6 shadow-2xl shadow-indigo-950/10 sm:p-7">

        {/* Logo */}
        <Link to="/" className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6366F1] text-lg font-bold text-white">
            I
          </div>

          <span className="text-lg font-bold">
            IRIS <span className="text-[#818CF8]">AI</span>
          </span>
        </Link>

        {/* Heading */}
        <h1 className="text-xl font-bold tracking-tight">
          Create your account
        </h1>

        <p className="mt-1.5 text-xs text-gray-500">
          Join IRIS AI and start exploring your ideas.
        </p>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">

          {/* Name */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">
              Full Name
            </label>

            <div className="relative">
              <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">
              Password
            </label>

            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-300">
              Confirm Password
            </label>

            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
                className={inputClass}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((value) => !value)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              >
                {showConfirmPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>
          </div>

          {/* Create Account */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="mt-2 w-full rounded-xl bg-[#6366F1] py-3 text-sm font-semibold text-white transition hover:bg-[#5558E8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#252535]" />
          <span className="text-[11px] text-gray-600">
            OR CONTINUE WITH
          </span>
          <div className="h-px flex-1 bg-[#252535]" />
        </div>

        {/* Google Sign Up */}
        <div className="flex w-full justify-center">
          <div className="w-full overflow-hidden rounded-xl">
            {googleLoading ? (
              <div className="flex h-10 items-center justify-center rounded-xl border border-[#252535] text-xs text-gray-400">
                Connecting to Google...
              </div>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  toast.error("Google sign-up was unsuccessful.");
                }}
                theme="filled_black"
                shape="rectangular"
                size="large"
                text="signup_with"
                width="320"
              />
            )}
          </div>
        </div>

        {/* Login Link */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#818CF8] hover:text-white"
          >
            Sign In
          </Link>
        </p>

        {/* Home Link */}
        <Link
          to="/"
          className="mt-4 block text-center text-xs text-gray-600 transition hover:text-white"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Register;
