import { configureStore } from '@reduxjs/toolkit';
import authSlice from './authSlice';
import chatSlice from './chatSlice';
import roomsSlice from './roomsSlice';
import voiceSlice from './voiceSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    chat: chatSlice,
    rooms: roomsSlice,
    voice: voiceSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;