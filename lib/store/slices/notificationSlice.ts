import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { RootState } from "../index";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volunteer-information-management-system.onrender.com/api/v1";

export interface NotificationEvent {
  _id: string;
  name: string;
  date: string;
  location: string;
  category: string;
}

export interface Notification {
  _id: string;
  type: "event_invitation" | "account_confirmation";
  title: string;
  message: string;
  status: "pending" | "accepted" | "rejected" | "info";
  read: boolean;
  event?: NotificationEvent;
  createdAt: string;
  respondedAt?: string;
}

interface NotificationState {
  items: Notification[];
  unread: number;
  loading: boolean;
  responding: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  unread: 0,
  loading: false,
  responding: false,
  error: null,
};

const getHeaders = (state: RootState) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${state.auth.token}`,
});

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const response = await fetch(`${API_BASE}/notifications`, {
        headers: getHeaders(state),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to load notifications");
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const sendInvitation = createAsyncThunk(
  "notifications/sendInvitation",
  async (
    { volunteerId, eventId }: { volunteerId: string; eventId: string },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const response = await fetch(`${API_BASE}/notifications/invite`, {
        method: "POST",
        headers: getHeaders(state),
        body: JSON.stringify({ volunteerId, eventId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to send invitation");
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const respondToInvitation = createAsyncThunk(
  "notifications/respond",
  async (
    { id, response }: { id: string; response: "accepted" | "rejected" },
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const apiResponse = await fetch(`${API_BASE}/notifications/${id}/respond`, {
        method: "PATCH",
        headers: getHeaders(state),
        body: JSON.stringify({ response }),
      });
      const data = await apiResponse.json();
      if (!apiResponse.ok) throw new Error(data.message || "Failed to respond");
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const markNotificationRead = createAsyncThunk(
  "notifications/read",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const response = await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: "PATCH",
        headers: getHeaders(state),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to mark read");
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        const items = action.payload.data || [];
        state.loading = false;
        state.items = items;
        state.unread =
          typeof action.payload.unread === "number"
            ? action.payload.unread
            : items.filter((item: Notification) => !item.read).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(respondToInvitation.pending, (state) => {
        state.responding = true;
      })
      .addCase(respondToInvitation.fulfilled, (state, action) => {
        state.responding = false;
        const updated = action.payload.data;
        const idx = state.items.findIndex((item) => item._id === updated._id);
        if (idx !== -1) state.items[idx] = updated;
        state.unread = state.items.filter((item) => !item.read).length;
      })
      .addCase(respondToInvitation.rejected, (state, action) => {
        state.responding = false;
        state.error = action.payload as string;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const updated = action.payload.data;
        const idx = state.items.findIndex((item) => item._id === updated._id);
        if (idx !== -1) state.items[idx] = updated;
        state.unread = state.items.filter((item) => !item.read).length;
      });
  },
});

export default notificationSlice.reducer;
