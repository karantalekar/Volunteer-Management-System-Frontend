import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { RootState } from '../index'

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://volunteer-information-management-system.onrender.com/api/v1'

const getHeaders = (state: RootState) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${state.auth.token}`,
})

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface VolunteerMatch {
  volunteerId: string
  name: string
  matchPercentage: number
  reason: string
  skills: string[]
  city: string
  hoursContributed?: number
  avatar?: string
}

interface AIState {
  chatMessages: ChatMessage[]
  chatLoading: boolean
  generatedDescription: string
  descriptionLoading: boolean
  volunteerMatches: VolunteerMatch[]
  matchingLoading: boolean
  error: string | null
  chatOpen: boolean
}

const initialState: AIState = {
  chatMessages: [],
  chatLoading: false,
  generatedDescription: '',
  descriptionLoading: false,
  volunteerMatches: [],
  matchingLoading: false,
  error: null,
  chatOpen: false,
}

export const generateEventDescription = createAsyncThunk(
  'ai/generateDescription',
  async (
    eventData: { name: string; category: string; location: string; volunteersNeeded: number },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState
      const response = await fetch(`${API_BASE}/ai/generate-description`, {
        method: 'POST',
        headers: getHeaders(state),
        body: JSON.stringify(eventData),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || data.error || 'Failed to generate')
      return data.description
    } catch (err: unknown) {
      const error = err as Error
      return rejectWithValue(error.message)
    }
  }
)

export const matchVolunteersToEvent = createAsyncThunk(
  'ai/matchVolunteers',
  async (
    eventData: { category: string; location: string; volunteersNeeded: number; title: string },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState
      const response = await fetch(`${API_BASE}/ai/match-volunteers`, {
        method: 'POST',
        headers: getHeaders(state),
        body: JSON.stringify(eventData),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || data.error || 'Failed to match')
      return data.matches
    } catch (err: unknown) {
      const error = err as Error
      return rejectWithValue(error.message)
    }
  }
)

export const askAssistant = createAsyncThunk(
  'ai/chat',
  async (message: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState
      const response = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: getHeaders(state),
        body: JSON.stringify({ message, user: state.auth.user }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || data.error || 'Failed to ask assistant')
      return data.reply as string
    } catch (err: unknown) {
      const error = err as Error
      return rejectWithValue(error.message)
    }
  },
)

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.chatMessages.push(action.payload)
    },
    clearChat: (state) => {
      state.chatMessages = []
    },
    toggleChat: (state) => {
      state.chatOpen = !state.chatOpen
    },
    setChatOpen: (state, action: PayloadAction<boolean>) => {
      state.chatOpen = action.payload
    },
    clearDescription: (state) => {
      state.generatedDescription = ''
    },
    clearMatches: (state) => {
      state.volunteerMatches = []
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateEventDescription.pending, (state) => {
        state.descriptionLoading = true
        state.error = null
      })
      .addCase(generateEventDescription.fulfilled, (state, action) => {
        state.descriptionLoading = false
        state.generatedDescription = action.payload
      })
      .addCase(generateEventDescription.rejected, (state, action) => {
        state.descriptionLoading = false
        state.error = action.payload as string
      })
      .addCase(matchVolunteersToEvent.pending, (state) => {
        state.matchingLoading = true
        state.error = null
      })
      .addCase(matchVolunteersToEvent.fulfilled, (state, action) => {
        state.matchingLoading = false
        state.volunteerMatches = action.payload
      })
      .addCase(matchVolunteersToEvent.rejected, (state, action) => {
        state.matchingLoading = false
        state.error = action.payload as string
      })
      .addCase(askAssistant.pending, (state) => {
        state.chatLoading = true
        state.error = null
      })
      .addCase(askAssistant.fulfilled, (state) => {
        state.chatLoading = false
      })
      .addCase(askAssistant.rejected, (state, action) => {
        state.chatLoading = false
        state.error = action.payload as string
      })
  },
})

export const {
  addMessage,
  clearChat,
  toggleChat,
  setChatOpen,
  clearDescription,
  clearMatches,
  clearError,
} = aiSlice.actions
export default aiSlice.reducer
