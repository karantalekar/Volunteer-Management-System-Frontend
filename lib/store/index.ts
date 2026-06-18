import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import volunteerReducer from './slices/volunteerSlice'
import eventReducer from './slices/eventSlice'
import statsReducer from './slices/statsSlice'
import aiReducer from './slices/aiSlice'
import donationReducer from './slices/donationSlice'
import notificationReducer from './slices/notificationSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    volunteers: volunteerReducer,
    events: eventReducer,
    stats: statsReducer,
    ai: aiReducer,
    donations: donationReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
