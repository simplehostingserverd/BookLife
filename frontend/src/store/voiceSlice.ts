import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VoicePeer } from '../types';

interface VoiceState {
  isConnected: boolean;
  isMuted: boolean;
  peers: { [userId: string]: VoicePeer };
  localStream: MediaStream | null;
  roomId: string | null;
}

const initialState: VoiceState = {
  isConnected: false,
  isMuted: false,
  peers: {},
  localStream: null,
  roomId: null,
};

const voiceSlice = createSlice({
  name: 'voice',
  initialState,
  reducers: {
    setVoiceConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    setMuted: (state, action: PayloadAction<boolean>) => {
      state.isMuted = action.payload;
    },
    setLocalStream: (state, action: PayloadAction<MediaStream | null>) => {
      state.localStream = action.payload;
    },
    setVoiceRoom: (state, action: PayloadAction<string | null>) => {
      state.roomId = action.payload;
    },
    addPeer: (state, action: PayloadAction<VoicePeer>) => {
      state.peers[action.payload.id] = action.payload;
    },
    removePeer: (state, action: PayloadAction<string>) => {
      delete state.peers[action.payload];
    },
    updatePeer: (state, action: PayloadAction<{ id: string; updates: Partial<VoicePeer> }>) => {
      const { id, updates } = action.payload;
      if (state.peers[id]) {
        Object.assign(state.peers[id], updates);
      }
    },
    clearPeers: (state) => {
      state.peers = {};
    },
  },
});

export const {
  setVoiceConnected,
  setMuted,
  setLocalStream,
  setVoiceRoom,
  addPeer,
  removePeer,
  updatePeer,
  clearPeers,
} = voiceSlice.actions;

export default voiceSlice.reducer;