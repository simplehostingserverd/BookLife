import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { genre, active } = req.query;

    const where = {};

    if (genre) {
      where.genre = { equals: genre, mode: 'insensitive' };
    }

    if (active === 'true') {
      where.isActive = true;
    }

    const rooms = await prisma.chatRoom.findMany({
      where,
      include: {
        _count: {
          select: { members: true }
        }
      },
      orderBy: [
        { isActive: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    const roomsWithMemberCount = rooms.map(room => ({
      ...room,
      memberCount: room._count.members
    }));

    res.json(roomsWithMemberCount);
  } catch (error) {
    console.error('Rooms fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/:roomId', optionalAuth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: {
        _count: {
          select: { members: true }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({
      ...room,
      memberCount: room._count.members
    });
  } catch (error) {
    console.error('Room fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, genre, description } = req.body;

    if (!name || !genre) {
      return res.status(400).json({ message: 'Room name and genre are required' });
    }

    const existingRoom = await prisma.chatRoom.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        genre: { equals: genre, mode: 'insensitive' }
      }
    });

    if (existingRoom) {
      return res.status(400).json({ message: 'A room with this name already exists in this genre' });
    }

    const room = await prisma.chatRoom.create({
      data: {
        name,
        genre,
        description: description || '',
        createdBy: req.user.userId,
        isActive: true
      },
      include: {
        _count: {
          select: { members: true }
        }
      }
    });

    await prisma.roomMember.create({
      data: {
        roomId: room.id,
        userId: req.user.userId,
        role: 'admin'
      }
    });

    res.status(201).json({
      message: 'Room created successfully',
      room: {
        ...room,
        memberCount: room._count.members
      }
    });
  } catch (error) {
    console.error('Room creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/:roomId/join', authenticateToken, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const existingMember = await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId,
          userId: req.user.userId
        }
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'Already a member of this room' });
    }

    await prisma.roomMember.create({
      data: {
        roomId,
        userId: req.user.userId,
        role: 'member'
      }
    });

    res.json({ message: 'Successfully joined the room' });
  } catch (error) {
    console.error('Room join error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/:roomId/leave', authenticateToken, async (req, res) => {
  try {
    const { roomId } = req.params;

    const membership = await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId,
          userId: req.user.userId
        }
      }
    });

    if (!membership) {
      return res.status(400).json({ message: 'Not a member of this room' });
    }

    await prisma.roomMember.delete({
      where: {
        roomId_userId: {
          roomId,
          userId: req.user.userId
        }
      }
    });

    res.json({ message: 'Successfully left the room' });
  } catch (error) {
    console.error('Room leave error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;