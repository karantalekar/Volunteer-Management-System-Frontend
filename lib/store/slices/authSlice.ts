import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { API_BASE_URL } from "@/lib/api";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "volunteer";
  status?: "active" | "inactive" | "pending";
  phone?: string;
  city?: string;
  skills?: string[];
  notes?: string;
  avatar?: string;
  hoursContributed?: number;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  hydrated: boolean;
}

export const getStoredAuth = () => {
  if (typeof window === "undefined") return null;
  try {
    const token = localStorage.getItem("np_token");
    const user = localStorage.getItem("np_user");
    if (!token) return null;
    return { token, user: user ? JSON.parse(user) : null };
  } catch {
    return null;
  }
};

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  hydrated: false,
};

export const loginUser = createAsyncThunk(
  "auth/login",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (
    userData: { name: string; email: string; password: string; role?: string },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/register`, userData);
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Registration failed",
      );
    }
  },
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/me",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const { data } = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${state.auth.token}` },
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch user",
      );
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth: (
      state,
      action: PayloadAction<{ user: User | null; token: string }>,
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.hydrated = false;
    },
    finishAuthHydration: (state) => {
      state.hydrated = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.hydrated = true;
      if (typeof window !== "undefined") {
        localStorage.removeItem("np_token");
        localStorage.removeItem("np_user");
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>,
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.hydrated = true;
      if (typeof window !== "undefined") {
        localStorage.setItem("np_token", action.payload.token);
        localStorage.setItem("np_user", JSON.stringify(action.payload.user));
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload.data;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.hydrated = true;
        if (typeof window !== "undefined") {
          localStorage.setItem("np_token", action.payload.token);
          localStorage.setItem(
            "np_user",
            JSON.stringify(action.payload.user || action.payload.data),
          );
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload.data;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.hydrated = true;
        if (typeof window !== "undefined") {
          localStorage.setItem("np_token", action.payload.token);
          localStorage.setItem(
            "np_user",
            JSON.stringify(action.payload.user || action.payload.data),
          );
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        const user = action.payload.user || action.payload.data || action.payload;
        state.user = user;
        if (typeof window !== "undefined" && user) {
          localStorage.setItem("np_user", JSON.stringify(user));
        }
      });
  },
});

export const {
  hydrateAuth,
  finishAuthHydration,
  logout,
  clearError,
  setCredentials,
} =
  authSlice.actions;
export default authSlice.reducer;
