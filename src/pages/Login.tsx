
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";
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

function Login() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const saveLoginData = (response: AuthResponse) => {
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

  // Email and Password Login
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response: AuthResponse = await authService.login(formData);

      saveLoginData(response);

      toast.success("Welcome back to IRIS AI!");
      navigate("/chat");
    } catch (error: unknown) {
      let message = "Login failed. Please check your credentials.";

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

  // Google Login
  const handleGoogleSuccess = async (credentialResponse: {
    credential?: string;
  }) => {
    if (!credentialResponse.credential) {
      toast.error("Google authentication failed.");
      return;
    }

    try {
      setLoading(true);

      const response: AuthResponse = await authService.googleLogin(
        credentialResponse.credential
      );

      saveLoginData(response);

      toast.success("Welcome to IRIS AI!");
      navigate("/chat");
    } catch (error: unknown) {
      let message = "Google login failed. Please try again.";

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

  const inputClass =
    "w-full rounded-xl border border-[#252535] bg-[#0B0B0F] py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#818CF8]";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8 text-white">

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[#1F1F2D] bg-[#08080D] p-6 shadow-2xl shadow-indigo-950/10 sm:p-7">

        {/* Logo */}
        <Link to="/" className="mb-7 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6366F1] text-lg font-bold text-white">
            I
          </div>

          <span className="text-lg font-bold">
            IRIS <span className="text-[#818CF8]">AI</span>
          </span>
        </Link>

        {/* Heading */}
        <h1 className="text-xl font-bold tracking-tight">
          Welcome back
        </h1>

        <p className="mt-1.5 text-xs text-gray-500">
          Sign in to continue your conversation with IRIS.
        </p>

        {/* Email Login Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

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
                placeholder="Enter your password"
                autoComplete="current-password"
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

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs text-[#9292FF] transition hover:text-white"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#6366F1] py-3 text-sm font-semibold text-white transition hover:bg-[#5558E8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#252535]" />
          <span className="text-[11px] text-gray-500">OR CONTINUE WITH</span>
          <div className="h-px flex-1 bg-[#252535]" />
        </div>

        {/* Google Login */}
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => toast.error("Google login was unsuccessful.")}
            theme="filled_black"
            shape="rectangular"
            size="large"
            text="continue_with"
            width="320"
          />
        </div>

        {/* Register link */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#818CF8] hover:text-white"
          >
            Create Account
          </Link>
        </p>

        {/* Home link */}
        <Link
          to="/"
          className="mt-5 block text-center text-xs text-gray-600 transition hover:text-white"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Login;
