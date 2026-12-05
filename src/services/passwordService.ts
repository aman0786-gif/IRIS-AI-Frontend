
import api from "./api";

export interface ForgotPasswordData {
  email: string;
}

export interface VerifyOtpData {
  email: string;
  OTP: string;
}

export interface ResetPasswordData {
  email: string;
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

const passwordService = {
  // Send OTP to registered email
  forgotPassword: async (data: ForgotPasswordData) => {
    const response = await api.post(
      "/Auth/forgot-password",
      data
    );

    return response.data;
  },

  // Verify OTP and receive reset token
  verifyOtp: async (data: VerifyOtpData) => {
    const response = await api.post(
      "/Auth/verify-otp",
      data
    );

    return response.data;
  },

  // Reset password
  resetPassword: async (data: ResetPasswordData) => {
    const response = await api.post(
      "/Auth/reset-password",
      data
    );

    return response.data;
  },
};

export default passwordService;
