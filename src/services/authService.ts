
import api from "./api";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginData {
  email: string;
  password: string;
}

const authService = {
  register: async (data: RegisterData) => {
    const response = await api.post("/Auth/register", data);
    return response.data;
  },

  login: async (data: LoginData) => {
    const response = await api.post("/Auth/login", data);
    return response.data;
  },

  googleLogin: async (idToken: string) => {
    const response = await api.post("/Auth/google-login", {
      idToken,
    });

    return response.data;
  },

  logout: async (refreshToken: string) => {
    const response = await api.post("/Auth/logout", {
      refreshToken,
    });

    return response.data;
  },
};

export default authService;
