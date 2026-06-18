import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../index";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://volunteer-information-management-system.onrender.com/api/v1";

export interface Donation {
  _id: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  purpose: string;
  status: "pending" | "completed" | "failed";
  paymentId?: string;
  metadata?: {
    paymentMethod?: string;
    [key: string]: unknown;
  };
  createdAt: string;
}

interface DonationState {
  donations: Donation[];
  loading: boolean;
  error: string | null;
  totalAmount: number;
  paymentLoading: boolean;
  paymentSuccess: boolean;
}

const initialState: DonationState = {
  donations: [],
  loading: false,
  error: null,
  totalAmount: 0,
  paymentLoading: false,
  paymentSuccess: false,
};

const getHeaders = (state: RootState) => ({
  Authorization: `Bearer ${state.auth.token}`,
});

export const createDonationOrder = createAsyncThunk(
  "donations/createOrder",
  async (
    orderData: { amount: number; name: string; email: string; purpose: string },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/donations/create-order`,
        orderData,
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to create donation order",
      );
    }
  },
);

export const verifyPayment = createAsyncThunk(
  "donations/verifyPayment",
  async (
    paymentData: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/donations/verify`,
        paymentData,
      );
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Payment verification failed",
      );
    }
  },
);

export const createDonation = createAsyncThunk(
  "donations/createDonation",
  async (
    donationData: {
      donorName: string;
      donorEmail: string;
      amount: number;
      purpose: string;
      paymentMethod?: string;
      metadata?: Record<string, unknown>;
    },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await axios.post(`${API_BASE}/donations`, donationData);
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to save donation",
      );
    }
  },
);

export const fetchDonations = createAsyncThunk(
  "donations/fetchAll",
  async (
    params: { page?: number; limit?: number; status?: string } | undefined,
    { getState, rejectWithValue },
  ) => {
    try {
      const state = getState() as RootState;
      const requestParams = params || {};
      const queryString = new URLSearchParams(
        Object.fromEntries(
          Object.entries(requestParams).filter(
            ([_, value]) => value !== undefined && value !== "",
          ),
        ) as Record<string, string>,
      ).toString();
      const { data } = await axios.get(`${API_BASE}/donations?${queryString}`, {
        headers: getHeaders(state),
      });
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch donations",
      );
    }
  },
);

const donationSlice = createSlice({
  name: "donations",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetPaymentState: (state) => {
      state.paymentLoading = false;
      state.paymentSuccess = false;
      state.error = null;
    },
    addDonation: (state, action) => {
      state.donations.unshift(action.payload);
      state.totalAmount += action.payload.amount;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDonationOrder.pending, (state) => {
        state.paymentLoading = true;
      })
      .addCase(createDonationOrder.fulfilled, (state) => {
        state.paymentLoading = false;
      })
      .addCase(createDonationOrder.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createDonation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDonation.fulfilled, (state, action) => {
        state.loading = false;
        const donation = action.payload.data || action.payload;
        if (donation) {
          state.donations.unshift(donation);
          state.totalAmount += donation.amount;
        }
      })
      .addCase(createDonation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(verifyPayment.pending, (state) => {
        state.paymentLoading = true;
      })
      .addCase(verifyPayment.fulfilled, (state) => {
        state.paymentLoading = false;
        state.paymentSuccess = true;
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchDonations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDonations.fulfilled, (state, action) => {
        state.loading = false;
        const donations = action.payload.data || action.payload || [];
        state.donations = donations;
        state.totalAmount = donations.reduce(
          (sum: number, donation: Donation) =>
            donation.status === "completed" ? sum + donation.amount : sum,
          0,
        );
      })
      .addCase(fetchDonations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetPaymentState, addDonation } =
  donationSlice.actions;
export default donationSlice.reducer;
