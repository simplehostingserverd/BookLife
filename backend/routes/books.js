import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { genre, search, limit = '20' } = req.query;
    const searchLimit = Math.min(parseInt(limit), 50);

    const where = {};

    if (genre) {
      where.genres = {
        has: genre
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const books = await prisma.book.findMany({
      where,
      take: searchLimit,
      orderBy: { createdAt: 'desc' }
    });

    res.json(books);
  } catch (error) {
    console.error('Books fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/:bookId', optionalAuth, async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await prisma.book.findUnique({
      where: { id: bookId }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    console.error('Book fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, author, isbn, genres, description, coverImage } = req.body;

    if (!title || !author) {
      return res.status(400).json({ message: 'Title and author are required' });
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        isbn: isbn || null,
        genres: genres || [],
        description: description || '',
        coverImage: coverImage || null,
        addedBy: req.user.userId
      }
    });

    res.status(201).json({
      message: 'Book added successfully',
      book
    });
  } catch (error) {
    console.error('Book creation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/:bookId', authenticateToken, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { title, author, isbn, genres, description, coverImage } = req.body;

    const book = await prisma.book.findUnique({
      where: { id: bookId }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.addedBy !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to edit this book' });
    }

    const updatedBook = await prisma.book.update({
      where: { id: bookId },
      data: {
        ...(title && { title }),
        ...(author && { author }),
        ...(isbn !== undefined && { isbn }),
        ...(genres && { genres }),
        ...(description !== undefined && { description }),
        ...(coverImage !== undefined && { coverImage })
      }
    });

    res.json({
      message: 'Book updated successfully',
      book: updatedBook
    });
  } catch (error) {
    console.error('Book update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/:bookId', authenticateToken, async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await prisma.book.findUnique({
      where: { id: bookId }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.addedBy !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this book' });
    }

    await prisma.book.delete({
      where: { id: bookId }
    });

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Book deletion error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;