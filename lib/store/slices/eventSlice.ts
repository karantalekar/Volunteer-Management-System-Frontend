import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../index";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volunteer-information-management-system.onrender.com/api/v1";

export interface Event {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  date: string;
  endDate?: string;
  volunteersNeeded: number;
  enrolledVolunteers?: Array<string | { _id?: string; id?: string; name?: string; email?: string }>;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  image?: string;
  organizer?: string;
  createdAt?: string;
}

interface EventState {
  events: Event[];
  selectedEvent: Event | null;
  loading: boolean;
  error: string | null;
  total: number;
}

const initialState: EventState = {
  events: [],
  selectedEvent: null,
  loading: false,
  error: null,
  total: 0,
};

const getHeaders = (state: RootState) => ({
  Authorization: `Bearer ${state.auth.token}`,
});

export const fetchEvents = createAsyncThunk(
  "events/fetchAll",
  async (
    params: Record<string, string> = {},
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const qs = new URLSearchParams(params).toString();
      const { data } = await axios.get(`${API_BASE}/events?${qs}`, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch events",
      );
    }
  },
);

export const fetchEventById = createAsyncThunk(
  "events/fetchById",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.get(`${API_BASE}/events/${id}`, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch event",
      );
    }
  },
);

export const createEvent = createAsyncThunk(
  "events/create",
  async (eventData: Partial<Event>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.post(`${API_BASE}/events`, eventData, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      console.error("Create event error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to create event",
      );
    }
  },
);

export const updateEvent = createAsyncThunk(
  "events/update",
  async (
    { id, data: eventData }: { id: string; data: Partial<Event> },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.put(`${API_BASE}/events/${id}`, eventData, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to update event",
      );
    }
  },
);

export const deleteEvent = createAsyncThunk(
  "events/delete",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      await axios.delete(`${API_BASE}/events/${id}`, {
        headers: getHeaders(state),
      });
      return id;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete event",
      );
    }
  },
);

export const enrollVolunteer = createAsyncThunk(
  "events/enroll",
  async (eventId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const { data } = await axios.post(
        `${API_BASE}/events/${eventId}/enroll`,
        {},
        { headers: getHeaders(state) },
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to enroll",
      );
    }
  },
);

export const unenrollVolunteer = createAsyncThunk(
  "events/unenroll",
  async (eventId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      await axios.delete(`${API_BASE}/events/${eventId}/unenroll`, {
        headers: getHeaders(state),
      });
      return eventId;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to unenroll",
      );
    }
  },
);

const eventSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedEvent: (state) => {
      state.selectedEvent = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        // Handle different response formats
        let events = [];
        if (Array.isArray(action.payload)) {
          events = action.payload;
        } else if (action.payload?.data && Array.isArray(action.payload.data)) {
          events = action.payload.data;
        } else if (
          action.payload?.events &&
          Array.isArray(action.payload.events)
        ) {
          events = action.payload.events;
        } else {
          events = action.payload || [];
        }

        state.events = events;
        state.total = action.payload?.total || events.length;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.selectedEvent = action.payload.data || action.payload;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        let newEvent = action.payload;

        // Handle different response formats
        if (action.payload?.data) {
          newEvent = action.payload.data;
        }

        console.log("Adding new event to state:", newEvent);
        state.events.unshift(newEvent);
        state.total += 1;
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        const updated = action.payload.data || action.payload;
        const idx = state.events.findIndex((e) => e._id === updated._id);
        if (idx !== -1) state.events[idx] = updated;
        if (state.selectedEvent?._id === updated._id)
          state.selectedEvent = updated;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.events = state.events.filter((e) => e._id !== action.payload);
        state.total -= 1;
      })
      .addCase(enrollVolunteer.fulfilled, (state, action) => {
        const payload = action.payload as
          | { data?: Event; _id?: string }
          | string;
        const updated =
          typeof payload === "string" ? null : payload.data || null;
        if (updated && updated._id) {
          const idx = state.events.findIndex((e) => e._id === updated._id);
          if (idx !== -1) state.events[idx] = updated;
        }
      })
      .addCase(unenrollVolunteer.fulfilled, (state, action) => {
        const payload = action.payload as
          | { data?: Event; _id?: string }
          | string;
        const updated =
          typeof payload === "string" ? null : payload.data || null;
        if (updated && updated._id) {
          const idx = state.events.findIndex((e) => e._id === updated._id);
          if (idx !== -1) state.events[idx] = updated;
        }
      });
  },
});

export const { clearError, clearSelectedEvent } = eventSlice.actions;
export default eventSlice.reducer;
