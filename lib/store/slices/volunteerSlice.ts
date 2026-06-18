import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../index";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volunteer-information-management-system.onrender.com/api/v1";

export interface Volunteer {
  _id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  city?: string;
  skills?: string[];
  status: "active" | "inactive" | "pending";
  hoursContributed: number;
  availability?: string;
  joinedAt?: string;
  eventsJoined?: string[];
  avatar?: string;
  notes?: string;
}

interface VolunteerState {
  volunteers: Volunteer[];
  selectedVolunteer: Volunteer | null;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
}

const initialState: VolunteerState = {
  volunteers: [],
  selectedVolunteer: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
};

const getHeaders = (state: RootState) => ({
  Authorization: `Bearer ${state.auth.token}`,
});

const normalizeVolunteerList = (payload: unknown): Volunteer[] => {
  if (Array.isArray(payload)) return payload as Volunteer[];
  if (payload && typeof payload === "object") {
    const value = payload as Record<string, unknown>;
    if (Array.isArray(value.data)) return value.data as Volunteer[];
    if (Array.isArray(value.volunteers)) return value.volunteers as Volunteer[];
  }
  return [];
};

export const fetchVolunteers = createAsyncThunk(
  "volunteers/fetchAll",
  async (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    } = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const queryString = new URLSearchParams(
        Object.fromEntries(
          Object.entries(params).filter(
            ([_, v]) => v !== undefined && v !== "",
          ),
        ) as Record<string, string>,
      ).toString();
      const { data } = await axios.get(
        `${API_BASE}/volunteers?${queryString}`,
        {
          headers: getHeaders(state),
        },
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch volunteers",
      );
    }
  },
);

export const fetchVolunteerById = createAsyncThunk(
  "volunteers/fetchById",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.get(`${API_BASE}/volunteers/${id}`, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch volunteer",
      );
    }
  },
);

export const createVolunteer = createAsyncThunk(
  "volunteers/create",
  async (volunteerData: Partial<Volunteer>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.post(
        `${API_BASE}/volunteers`,
        volunteerData,
        {
          headers: getHeaders(state),
        },
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to create volunteer",
      );
    }
  },
);

export const updateVolunteer = createAsyncThunk(
  "volunteers/update",
  async (
    { id, data: volunteerData }: { id: string; data: Partial<Volunteer> },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.put(
        `${API_BASE}/volunteers/${id}`,
        volunteerData,
        {
          headers: getHeaders(state),
        },
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to update volunteer",
      );
    }
  },
);

export const deleteVolunteer = createAsyncThunk(
  "volunteers/delete",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      await axios.delete(`${API_BASE}/volunteers/${id}`, {
        headers: getHeaders(state),
      });
      return id;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete volunteer",
      );
    }
  },
);

export const updateVolunteerHours = createAsyncThunk(
  "volunteers/updateHours",
  async (
    { id, hours }: { id: string; hours: number },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.patch(
        `${API_BASE}/volunteers/${id}/hours`,
        { hours },
        { headers: getHeaders(state) },
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to update hours",
      );
    }
  },
);

const volunteerSlice = createSlice({
  name: "volunteers",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedVolunteer: (state) => {
      state.selectedVolunteer = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVolunteers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVolunteers.fulfilled, (state, action) => {
        const volunteers = normalizeVolunteerList(action.payload);
        state.loading = false;
        state.volunteers = volunteers;
        state.total =
          typeof action.payload?.total === "number"
            ? action.payload.total
            : typeof action.payload?.count === "number"
              ? action.payload.count
              : volunteers.length;
      })
      .addCase(fetchVolunteers.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : "Failed to fetch volunteers";
      })
      .addCase(fetchVolunteerById.fulfilled, (state, action) => {
        state.selectedVolunteer = action.payload.data || action.payload;
      })
      .addCase(createVolunteer.fulfilled, (state, action) => {
        const newVolunteer = action.payload.data || action.payload;
        state.volunteers.unshift(newVolunteer);
        state.total += 1;
      })
      .addCase(updateVolunteer.fulfilled, (state, action) => {
        const updated = action.payload.data || action.payload;
        const idx = state.volunteers.findIndex((v) => v._id === updated._id);
        if (idx !== -1) state.volunteers[idx] = updated;
        if (state.selectedVolunteer?._id === updated._id)
          state.selectedVolunteer = updated;
      })
      .addCase(deleteVolunteer.fulfilled, (state, action) => {
        state.volunteers = state.volunteers.filter(
          (v) => v._id !== action.payload,
        );
        state.total -= 1;
      })
      .addCase(updateVolunteerHours.fulfilled, (state, action) => {
        const updated = action.payload.data || action.payload;
        const idx = state.volunteers.findIndex((v) => v._id === updated._id);
        if (idx !== -1) state.volunteers[idx] = updated;
      });
  },
});

export const { clearError, clearSelectedVolunteer } = volunteerSlice.actions;
export default volunteerSlice.reducer;
