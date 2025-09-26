# Use Node.js 20 Alpine as the base image
FROM node:20-alpine AS base

# Install necessary system dependencies
RUN apk add --no-cache libc6-compat python3 make g++ git

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies for backend
WORKDIR /app/backend
RUN npm ci --only=production

# Install dependencies for frontend
WORKDIR /app/frontend
RUN npm ci --only=production

# Build frontend
FROM base AS frontend-builder
WORKDIR /app/frontend
COPY frontend/ .
RUN npm run build

# Build backend
FROM base AS backend-builder
WORKDIR /app/backend
COPY backend/ .
RUN npx prisma generate

# Production image
FROM node:20-alpine AS production

# Install runtime dependencies
RUN apk add --no-cache libc6-compat

# Create app directory
WORKDIR /app

# Copy backend files
COPY --from=backend-builder /app/backend /app/backend
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Change ownership
RUN chown -R nextjs:nodejs /app
USER nextjs

# Start the application
WORKDIR /app/backend
CMD ["npm", "start"]