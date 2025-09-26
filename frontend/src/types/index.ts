export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  favoriteGenres: string[];
  currentlyReading?: Book[];
  createdAt: Date;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  coverImage?: string;
  genres: string[];
  description?: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  genre: string;
  description: string;
  memberCount: number;
  isActive: boolean;
  createdAt: Date;
}

export interface Message {
  id: string;
  content: string;
  userId: string;
  username: string;
  roomId: string;
  timestamp: Date;
  type: 'text' | 'book-share' | 'system';
}

export interface VoicePeer {
  id: string;
  username: string;
  stream?: MediaStream;
  isMuted: boolean;
}

export interface ReadingSession {
  id: string;
  bookId: string;
  hostId: string;
  roomId: string;
  title: string;
  scheduledFor: Date;
  participants: string[];
  status: 'scheduled' | 'active' | 'completed';
}

export const GENRES = [
  'Fantasy',
  'Sci-Fi',
  'Romance',
  'Mystery',
  'Thriller',
  'Horror',
  'Historical Fiction',
  'Contemporary Fiction',
  'Young Adult',
  'Non-Fiction',
  'Biography',
  'Self-Help',
  'Poetry',
  'Drama',
  'Adventure'
] as const;

export type Genre = typeof GENRES[number];