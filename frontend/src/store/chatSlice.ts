import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Message } from '../types';

interface ChatState {
  messages: { [roomId: string]: Message[] };
  activeRoom: string | null;
  isConnected: boolean;
  typingUsers: { [roomId: string]: string[] };
}

const initialState: ChatState = {
  messages: {},
  activeRoom: null,
  isConnected: false,
  typingUsers: {},
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveRoom: (state, action: PayloadAction<string>) => {
      state.activeRoom = action.payload;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const { roomId } = action.payload;
      if (!state.messages[roomId]) {
        state.messages[roomId] = [];
      }
      state.messages[roomId].push(action.payload);
    },
    setMessages: (state, action: PayloadAction<{ roomId: string; messages: Message[] }>) => {
      const { roomId, messages } = action.payload;
      state.messages[roomId] = messages;
    },
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    setTypingUsers: (state, action: PayloadAction<{ roomId: string; users: string[] }>) => {
      const { roomId, users } = action.payload;
      state.typingUsers[roomId] = users;
    },
    clearMessages: (state, action: PayloadAction<string>) => {
      delete state.messages[action.payload];
    },
  },
});

export const {
  setActiveRoom,
  addMessage,
  setMessages,
  setConnectionStatus,
  setTypingUsers,
  clearMessages,
} = chatSlice.actions;

export default chatSlice.reducer;