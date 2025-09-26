import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatRoom } from '../types';

interface RoomsState {
  rooms: ChatRoom[];
  joinedRooms: string[];
  isLoading: boolean;
  error: string | null;
}

const initialState: RoomsState = {
  rooms: [],
  joinedRooms: [],
  isLoading: false,
  error: null,
};

const roomsSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    setRooms: (state, action: PayloadAction<ChatRoom[]>) => {
      state.rooms = action.payload;
    },
    addRoom: (state, action: PayloadAction<ChatRoom>) => {
      state.rooms.push(action.payload);
    },
    updateRoom: (state, action: PayloadAction<ChatRoom>) => {
      const index = state.rooms.findIndex(room => room.id === action.payload.id);
      if (index !== -1) {
        state.rooms[index] = action.payload;
      }
    },
    joinRoom: (state, action: PayloadAction<string>) => {
      if (!state.joinedRooms.includes(action.payload)) {
        state.joinedRooms.push(action.payload);
      }
    },
    leaveRoom: (state, action: PayloadAction<string>) => {
      state.joinedRooms = state.joinedRooms.filter(id => id !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setRooms,
  addRoom,
  updateRoom,
  joinRoom,
  leaveRoom,
  setLoading,
  setError,
} = roomsSlice.actions;

export default roomsSlice.reducer;