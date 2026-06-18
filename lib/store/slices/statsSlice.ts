import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../index";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volunteer-information-management-system.onrender.com/api/v1";

export interface Stats {
  totalVolunteers?: number;
  activeVolunteers?: number;
  pendingVolunteers?: number;
  totalEvents?: number;
  completedEvents?: number;
  volunteers?: {
    total: number;
    active: number;
    pending: number;
    inactive: number;
  };
  events?: {
    total: number;
    upcoming: number;
  };
  donations?: {
    total: number;
    completed: number;
  };
  totalHoursContributed: number;
  totalDonations?: number;
  skillBreakdown?: { skill: string; count: number }[];
  categoryData?: {
    name: string;
    value: number;
  }[];
  recentVolunteers?: {
    _id: string;
    name?: string;
    email?: string;
    city?: string;
    status?: "active" | "inactive" | "pending";
    joinedAt?: string;
    createdAt?: string;
  }[];
  upcomingEvents?: {
    _id: string;
    name: string;
    date: string;
    category: string;
    volunteersNeeded: number;
    enrolledVolunteers?: unknown[];
    enrolled?: number;
  }[];
  monthlyStats?: {
    month: string;
    volunteers: number;
    events: number;
    hours: number;
  }[];
}

interface StatsState {
  stats: Stats | null;
  loading: boolean;
  error: string | null;
}

const initialState: StatsState = {
  stats: null,
  loading: false,
  error: null,
};

export const fetchStats = createAsyncThunk(
  "stats/fetch",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.get(`${API_BASE}/stats`, {
        headers: { Authorization: `Bearer ${state.auth.token}` },
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch stats",
      );
    }
  },
);

const statsSlice = createSlice({
  name: "stats",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.data || action.payload;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default statsSlice.reducer;
