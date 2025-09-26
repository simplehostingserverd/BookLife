import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { authRateLimit, registrationRateLimit, validateRegistration, validateLogin, handleValidationErrors } from '../middleware/security.js';
import CryptoJS from 'crypto-js';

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

    const finalHash = await bcrypt.hash(passwordHash, 10);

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

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        iat: Math.floor(Date.now() / 1000)
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '24h',
        algorithm: 'HS256'
      }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user,
      token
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

    const isPasswordValid = await bcrypt.compare(passwordHash, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        iat: Math.floor(Date.now() / 1000)
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '24h',
        algorithm: 'HS256'
      }
    );

    const { password: _, passwordSalt: __, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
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
      return res.status(401).json({ message: 'User not found' });
    }

    const newToken = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        iat: Math.floor(Date.now() / 1000)
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '24h',
        algorithm: 'HS256'
      }
    );

    res.json({
      user,
      token: newToken
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
});

export default router;