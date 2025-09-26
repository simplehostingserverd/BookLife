import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import SimplePeer from 'simple-peer';
import axios from 'axios';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';
import { setActiveRoom, addMessage, setConnectionStatus } from '../store/chatSlice';
import { setRooms, joinRoom, leaveRoom } from '../store/roomsSlice';
import { setVoiceConnected, setMuted, setLocalStream, setVoiceRoom, addPeer, removePeer, updatePeer, clearPeers } from '../store/voiceSlice';

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');

export default function ChatPage() {
  const dispatch = useDispatch();
  const { rooms, joinedRooms } = useSelector((state) => state.rooms);
  const { activeRoom, messages } = useSelector((state) => state.chat);
  const { isConnected: voiceConnected, isMuted, peers } = useSelector((state) => state.voice);

  const [messageInput, setMessageInput] = useState('');
  const [groupedRooms, setGroupedRooms] = useState({});
  const peersRef = useRef({});
  const localStreamRef = useRef(null);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/rooms`);
        dispatch(setRooms(response.data));

        // Group rooms by genre
        const grouped = response.data.reduce((acc, room) => {
          if (!acc[room.genre]) {
            acc[room.genre] = [];
          }
          acc[room.genre].push(room);
          return acc;
        }, {});
        setGroupedRooms(grouped);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      }
    };
    fetchRooms();
  }, [dispatch]);

  useEffect(() => {
    socket.on('connect', () => dispatch(setConnectionStatus(true)));
    socket.on('disconnect', () => dispatch(setConnectionStatus(false)));
    socket.on('message:receive', (message) => dispatch(addMessage(message)));
    socket.on('user-joined-voice', ({ userId, username }) => {
      dispatch(addPeer({ id: userId, username, isMuted: false }));
    });
    socket.on('user-left-voice', (userId) => {
      dispatch(removePeer(userId));
      if (peersRef.current[userId]) {
        peersRef.current[userId].destroy();
        delete peersRef.current[userId];
      }
    });
    socket.on('voice-offer', ({ from, offer }) => {
      const peer = new SimplePeer({ trickle: false });
      peer.signal(offer);
      peer.on('signal', (data) => socket.emit('voice-answer', { to: from, answer: data }));
      peer.on('stream', (stream) => dispatch(updatePeer({ id: from, updates: { stream } })));
      peersRef.current[from] = peer;
    });
    socket.on('voice-answer', ({ from, answer }) => {
      if (peersRef.current[from]) {
        peersRef.current[from].signal(answer);
      }
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('message');
      socket.off('user-joined-voice');
      socket.off('user-left-voice');
      socket.off('voice-offer');
      socket.off('voice-answer');
    };
  }, [dispatch]);

  const joinVoice = async (roomId) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      dispatch(setLocalStream(stream));
      dispatch(setVoiceRoom(roomId));
      dispatch(setVoiceConnected(true));
      socket.emit('join-voice', { roomId });

      // Create offers for existing peers
      Object.keys(peers).forEach((userId) => {
        const peer = new SimplePeer({ initiator: true, trickle: false, stream });
        peer.on('signal', (data) => socket.emit('voice-offer', { to: userId, offer: data }));
        peer.on('stream', (remoteStream) => dispatch(updatePeer({ id: userId, updates: { stream: remoteStream } })));
        peersRef.current[userId] = peer;
      });
    } catch (error) {
      console.error('Error joining voice:', error);
    }
  };

  const leaveVoice = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      dispatch(setLocalStream(null));
    }
    Object.values(peersRef.current).forEach(peer => peer.destroy());
    peersRef.current = {};
    dispatch(clearPeers());
    dispatch(setVoiceConnected(false));
    dispatch(setVoiceRoom(null));
    socket.emit('leave-voice');
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = isMuted;
      });
      dispatch(setMuted(!isMuted));
    }
  };

  const leaveRoomHandler = () => {
    if (activeRoom) {
      dispatch(leaveRoom(activeRoom));
      dispatch(setActiveRoom(null));
      if (voiceConnected) {
        leaveVoice();
      }
      socket.emit('room:leave', { roomId: activeRoom, userId: 'user1', username: 'User' }); // TODO: get from auth
    }
  };

  const sendMessage = () => {
    if (messageInput.trim() && activeRoom) {
      socket.emit('message:send', { roomId: activeRoom, message: messageInput, userId: 'user1', username: 'User' }); // TODO: get from auth
      setMessageInput('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Chat Rooms</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          {joinedRooms.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Joined Rooms</h2>
              <div className="space-y-2">
                {rooms.filter(room => joinedRooms.includes(room.id)).map((room) => (
                  <div key={room.id} className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg shadow border border-green-200 dark:border-green-800">
                    <h4 className="font-medium">{room.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{room.description}</p>
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-xs text-gray-500">{room.memberCount} members</span>
                      <button
                        onClick={() => {
                          dispatch(setActiveRoom(room.id));
                          socket.emit('room:join', { roomId: room.id, userId: 'user1', username: 'User' }); // TODO: get from auth
                        }}
                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <h2 className="text-lg font-semibold mb-4">Available Rooms</h2>
          <div className="space-y-6">
            {Object.entries(groupedRooms).map(([genre, genreRooms]) => (
              <div key={genre}>
                <h3 className="text-md font-medium mb-2 text-gray-700 dark:text-gray-300">{genre}</h3>
                <div className="space-y-2">
                  {genreRooms.map((room) => (
                    <div key={room.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                      <h4 className="font-medium">{room.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{room.description}</p>
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-xs text-gray-500">{room.memberCount} members</span>
                        <button
                          onClick={() => {
                            dispatch(setActiveRoom(room.id));
                            dispatch(joinRoom(room.id));
                            socket.emit('room:join', { roomId: room.id, userId: 'user1', username: 'User' }); // TODO: get from auth
                          }}
                          className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
                        >
                          Join
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          {activeRoom ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-semibold">Room: {rooms.find(r => r.id === activeRoom)?.name} ({rooms.find(r => r.id === activeRoom)?.genre})</h2>
                  <button
                    onClick={leaveRoomHandler}
                    className="px-3 py-1 bg-red-500 text-white rounded text-sm"
                  >
                    Leave Room
                  </button>
                </div>
                <div className="flex space-x-2">
                  {voiceConnected ? (
                    <>
                      <button onClick={toggleMute} className="p-2 bg-gray-500 text-white rounded">
                        {isMuted ? <MicOff /> : <Mic />}
                      </button>
                      <button onClick={leaveVoice} className="p-2 bg-red-500 text-white rounded">
                        <PhoneOff />
                      </button>
                    </>
                  ) : (
                    <button onClick={() => joinVoice(activeRoom)} className="p-2 bg-green-500 text-white rounded">
                      <Phone />
                    </button>
                  )}
                </div>
              </div>
              <div className="h-64 overflow-y-auto mb-4 border rounded p-2">
                {messages[activeRoom]?.map((msg) => (
                  <div key={msg.id} className="mb-2">
                    <strong>{msg.username}:</strong> {msg.content}
                  </div>
                ))}
              </div>
              <div className="flex">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1 p-2 border rounded-l"
                  placeholder="Type a message..."
                />
                <button onClick={sendMessage} className="px-4 py-2 bg-blue-500 text-white rounded-r">
                  Send
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-4">
              <p className="text-blue-800 dark:text-blue-200">Select a room to start chatting!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}