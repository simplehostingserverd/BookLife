# BookSocial Platform - Coolify Deployment Guide

This guide explains how to deploy the BookSocial Platform on Coolify using either Docker or Nixpacks.

## Prerequisites

- Coolify instance running
- GitHub repository access
- PostgreSQL database (recommended: Prisma Accelerate)
- Domain name (optional but recommended)

## Security Features Implemented

✅ **Argon2id Password Hashing** - Military-grade password security
✅ **Session-based Authentication** - No JWT vulnerabilities
✅ **Rate Limiting** - DDoS and brute-force protection
✅ **Input Validation & Sanitization** - XSS/SQL injection prevention
✅ **CSRF Protection** - Cross-site request forgery prevention
✅ **Security Headers** - CSP, HSTS, and other protective headers
✅ **Client-side Password Hashing** - Passwords never sent in plain text

## Method 1: Docker Deployment (Recommended)

### Step 1: Create New Application in Coolify

1. Log into your Coolify dashboard
2. Click "New Application"
3. Select "Git Repository"
4. Connect your GitHub repository
5. Choose "Docker" as the build method

### Step 2: Environment Variables

Set the following environment variables in Coolify:

```bash
# Database
DATABASE_URL="your-prisma-accelerate-url"

# Security
NODE_ENV="production"
SESSION_SECRET="generate-a-strong-random-secret-key-here"
JWT_SECRET="backup-jwt-secret-if-needed"

# Application
PORT="3000"
CLIENT_URL="https://yourdomain.com"

# Optional: Microsoft Clarity
VITE_CLARITY_PROJECT_ID="your-clarity-id"
```

### Step 3: Domain Configuration

1. Go to "Domains" tab in your application
2. Add your domain name
3. Enable SSL certificate (Let's Encrypt)
4. Set port to `3000`

### Step 4: Deploy

1. Click "Deploy"
2. Monitor build logs
3. Verify deployment at your domain

## Method 2: Nixpacks Deployment

### Step 1: Create New Application in Coolify

1. Log into your Coolify dashboard
2. Click "New Application"
3. Select "Git Repository"
4. Connect your GitHub repository
5. Choose "Nixpacks" as the build method

### Step 2: Build Configuration

The `nixpacks.toml` file is already configured with:
- Node.js 20
- Python 3 (for native dependencies)
- GCC and make (for compilation)
- Automatic frontend build
- Prisma client generation

### Step 3: Environment Variables

Set the same environment variables as in Method 1.

### Step 4: Deploy

Same steps as Method 1.

## Database Setup

### Option 1: Prisma Accelerate (Recommended)

1. Sign up at [Prisma Accelerate](https://www.prisma.io/data-platform/accelerate)
2. Create a new project
3. Connect your PostgreSQL database
4. Copy the Accelerate connection string
5. Use it as your `DATABASE_URL`

### Option 2: Direct PostgreSQL

1. Create PostgreSQL database in Coolify
2. Use direct connection string
3. Run migrations: `npx prisma db push`

## Security Considerations

### Environment Variables Security

- Use strong, random secrets (32+ characters)
- Never commit secrets to git
- Rotate secrets regularly
- Use different secrets for dev/staging/prod

### Session Security

```bash
# Generate strong session secret
openssl rand -base64 32
```

### Database Security

- Use connection pooling (Prisma Accelerate provides this)
- Enable SSL connections
- Restrict database access to application only
- Regular security updates

## Health Checks

The application includes health check endpoint at `/api/health`:

```json
{
  "status": "OK",
  "message": "Book Social Platform API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Monitoring

### Application Logs

Monitor logs in Coolify dashboard for:
- Authentication attempts
- Rate limiting triggers
- Security violations
- Database connection issues

### Security Monitoring

- Monitor failed login attempts
- Watch for unusual traffic patterns
- Check for blocked requests (rate limiting/CSRF)

## Troubleshooting

### Common Issues

**Build Fails:**
- Check Node.js version (should be 20+)
- Verify all dependencies are installed
- Check environment variables

**Database Connection:**
- Verify `DATABASE_URL` format
- Check database server status
- Ensure Prisma client is generated

**Authentication Issues:**
- Verify `SESSION_SECRET` is set
- Check cookie settings for HTTPS
- Ensure `CLIENT_URL` matches domain

**CORS Errors:**
- Verify `CLIENT_URL` environment variable
- Check domain configuration
- Ensure HTTPS is properly configured

### Log Analysis

Check application logs for:
```
🚀 Server running on port 3000
📚 Book Social Platform Backend
✅ Database connected
```

## Performance Optimization

### Frontend
- Built files are served statically
- Assets are optimized and minified
- Code splitting implemented

### Backend
- Session store configured
- Rate limiting prevents abuse
- Database queries optimized with Prisma

## Scaling

For high-traffic deployments:

1. **Database**: Use Prisma Accelerate connection pooling
2. **Sessions**: Consider Redis session store
3. **Load Balancing**: Multiple Coolify instances
4. **CDN**: Cloudflare or similar for static assets

## Security Updates

Regularly update:
- Node.js runtime
- npm dependencies
- Prisma client
- System packages

Run security audits:
```bash
npm audit
npm audit fix
```

## Support

For deployment issues:
1. Check Coolify documentation
2. Review application logs
3. Verify environment variables
4. Test database connectivity

The application is designed for easy deployment with comprehensive security built-in.