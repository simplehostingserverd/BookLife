# Book Social Platform

A futuristic social platform for book lovers with genre-based communities and real-time interaction.

## 🌟 Features

- 📚 **User Profiles** - Customizable profiles with favorite genres and reading preferences
- 💬 **Genre-Based Chat Rooms** - Real-time discussions in specialized communities (Fantasy, Sci-Fi, Romance, Mystery, etc.)
- 📖 **Book Sharing & Discovery** - Share and discover books with detailed information and covers
- 👥 **Real-time Messaging** - Live chat with typing indicators and user presence
- 🔍 **Smart Search** - Find books, users, and rooms by genre or keywords
- 📅 **Reading Sessions** - Schedule and participate in group reading sessions
- 🏷️ **Genre Tags** - Organize content with 15+ predefined genres

## 🛠️ Tech Stack

### Frontend
- **React.js** with Vite for fast development
- **Tailwind CSS** for responsive styling
- **Redux Toolkit** for state management
- **Socket.IO Client** for real-time features
- **React Router** for navigation
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js framework
- **Socket.IO** for WebSocket connections
- **Prisma ORM** with PostgreSQL
- **JWT** authentication with bcrypt
- **CORS & Helmet** for security

### Database
- **PostgreSQL** with Prisma local development server
- Comprehensive schema with Users, ChatRooms, Messages, Books, and Reading Sessions

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Git installed

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd BookSoftware
   ```

2. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables:**
   ```bash
   # Copy example env file in backend
   cd backend
   cp .env.example .env
   # Edit .env with your preferred settings
   ```

4. **Start the database:**
   ```bash
   cd backend
   npx prisma dev
   ```

5. **Run database migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

6. **Seed the database (optional):**
   ```bash
   node prisma/seed.js
   ```

7. **Start development servers:**
   ```bash
   # From root directory
   npm run dev
   ```

8. **Open your browser:**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## 📁 Project Structure

```
book-social-platform/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Redux state management
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Utility functions
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── backend/                 # Node.js API server
│   ├── routes/             # API route handlers
│   ├── middleware/         # Express middleware
│   ├── controllers/        # Business logic
│   ├── prisma/            # Database schema & migrations
│   └── server.js          # Main server file
├── shared/                 # Shared utilities between frontend/backend
└── package.json           # Root package.json with scripts
```

## 🔧 Available Scripts

### Root Scripts
- `npm run dev` - Start both frontend and backend in development mode
- `npm run install:all` - Install dependencies for root, frontend, and backend
- `npm run build` - Build frontend for production
- `npm start` - Start backend in production mode

### Frontend Scripts
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Backend Scripts
- `npm run dev` - Start with nodemon for development
- `npm start` - Start in production mode

## 🗄️ Database Management

### Prisma Commands
```bash
cd backend

# Generate Prisma client
npx prisma generate

# Create and apply migrations
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio

# Seed database with sample data
node prisma/seed.js
```

## 👥 Demo Users

After running the seed script, you can log in with these demo accounts:

- **alice@example.com** / password123 (Fantasy & Sci-Fi lover)
- **bob@example.com** / password123 (Mystery enthusiast)
- **carol@example.com** / password123 (Romance reader)

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

### Users
- `GET /api/users/profile` - Get user profile (authenticated)
- `PUT /api/users/profile` - Update profile (authenticated)
- `GET /api/users/search` - Search users by query/genre

### Chat Rooms
- `GET /api/rooms` - Get all rooms (with optional filters)
- `GET /api/rooms/:roomId` - Get specific room details
- `POST /api/rooms` - Create new room (authenticated)
- `POST /api/rooms/:roomId/join` - Join room (authenticated)
- `DELETE /api/rooms/:roomId/leave` - Leave room (authenticated)

### Books
- `GET /api/books` - Get books (with optional filters)
- `GET /api/books/:bookId` - Get specific book
- `POST /api/books` - Add new book (authenticated)
- `PUT /api/books/:bookId` - Update book (authenticated)
- `DELETE /api/books/:bookId` - Delete book (authenticated)

## 🔌 Socket.IO Events

### Client to Server
- `user:join` - User connects with authentication
- `room:join` - Join a specific chat room
- `room:leave` - Leave a chat room
- `message:send` - Send message to room
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator

### Server to Client
- `user:joined` - User joined room notification
- `user:left` - User left room notification
- `message:receive` - New message received
- `user:typing` - Typing indicator updates

## 🚢 Deployment

### Environment Variables
Create a `.env` file in the backend directory:

```env
# Database (use your production PostgreSQL URL)
DATABASE_URL="postgresql://username:password@host:5432/dbname"

# Security
JWT_SECRET=your-super-secure-jwt-secret-key

# Server Configuration
PORT=5000
NODE_ENV=production

# Frontend URL (for CORS)
CLIENT_URL=https://your-frontend-domain.com
```

### Production Deployment Options

#### Option 1: Traditional Hosting
1. **Backend**: Deploy to Railway, Render, or Heroku
2. **Database**: Use PlanetScale, Supabase, or managed PostgreSQL
3. **Frontend**: Deploy to Vercel, Netlify, or AWS S3

#### Option 2: Docker Deployment
```dockerfile
# Example Dockerfile for backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "start"]
```

#### Option 3: Full-Stack Platforms
- **Vercel**: For frontend + serverless backend
- **Railway**: For full-stack deployment with PostgreSQL
- **Render**: For frontend + backend + database

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Create a Pull Request

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error:**
```bash
# Ensure Prisma dev server is running
cd backend
npx prisma dev
```

**Port Already in Use:**
```bash
# Kill process using the port
npx kill-port 5000  # for backend
npx kill-port 5173  # for frontend
```

**Prisma Client Not Generated:**
```bash
cd backend
npx prisma generate
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web technologies for optimal performance
- Inspired by the love of reading and community building
- Special thanks to the open-source community for the amazing tools