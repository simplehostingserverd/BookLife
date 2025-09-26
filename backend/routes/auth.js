import express from 'express';
import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';
import { authRateLimit, registrationRateLimit, validateRegistration, validateLogin, handleValidationErrors } from '../middleware/security.js';

const router = express.Router();
const prisma = new PrismaClient();

router.post('/register', registrationRateLimit, validateRegistration, handleValidationErrors, async (req, res) => {
  try {
    const { username, email, passwordHash, passwordSalt, favoriteGenres, bio } = req.body;

    if (!username || !email || !passwordHash || !passwordSalt) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email or username already exists' });
    }

    const finalHash = await argon2.hash(passwordHash, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1
    });

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: finalHash,
        passwordSalt: passwordSalt,
        favoriteGenres: favoriteGenres || [],
        bio: bio || '',
      },
      select: {
        id: true,
        username: true,
        email: true,
        favoriteGenres: true,
        bio: true,
        avatar: true,
        createdAt: true,
      }
    });

    req.session.userId = user.id;
    req.session.username = user.username;

    res.status(201).json({
      message: 'User registered successfully',
      user,
      sessionId: req.sessionID
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/login', authRateLimit, validateLogin, handleValidationErrors, async (req, res) => {
  try {
    const { email, passwordHash } = req.body;

    if (!email || !passwordHash) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        passwordSalt: true,
        favoriteGenres: true,
        bio: true,
        avatar: true,
        createdAt: true,
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await argon2.verify(user.password, passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    const { password: _, passwordSalt: __, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      user: userWithoutPassword,
      sessionId: req.sessionID
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'No active session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.session.userId },
      select: {
        id: true,
        username: true,
        email: true,
        favoriteGenres: true,
        bio: true,
        avatar: true,
        createdAt: true,
      }
    });

    if (!user) {
      req.session.destroy();
      return res.status(401).json({ message: 'User not found' });
    }

    res.json({
      user,
      sessionId: req.sessionID
    });
  } catch (error) {
    console.error('Session refresh error:', error);
    res.status(401).json({ message: 'Invalid session' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
});

export default router;