import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create demo users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        username: 'bookworm42',
        email: 'alice@example.com',
        password: hashedPassword,
        bio: 'Love reading fantasy and sci-fi novels. Currently obsessed with Brandon Sanderson!',
        favoriteGenres: ['Fantasy', 'Sci-Fi'],
      }
    }),
    prisma.user.create({
      data: {
        username: 'mystery_lover',
        email: 'bob@example.com',
        password: hashedPassword,
        bio: 'Detective novels are my passion. Agatha Christie is the queen!',
        favoriteGenres: ['Mystery', 'Thriller'],
      }
    }),
    prisma.user.create({
      data: {
        username: 'romance_reader',
        email: 'carol@example.com',
        password: hashedPassword,
        bio: 'Happy endings and love stories make my day. Always looking for book recs!',
        favoriteGenres: ['Romance', 'Contemporary Fiction'],
      }
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create chat rooms for different genres
  const rooms = await Promise.all([
    prisma.chatRoom.create({
      data: {
        name: 'Fantasy Book Club',
        genre: 'Fantasy',
        description: 'Discuss epic fantasy novels, magic systems, and world-building',
        createdBy: users[0].id,
        isActive: true,
      }
    }),
    prisma.chatRoom.create({
      data: {
        name: 'Sci-Fi Central',
        genre: 'Sci-Fi',
        description: 'Space opera, dystopian futures, and scientific speculation',
        createdBy: users[0].id,
        isActive: true,
      }
    }),
    prisma.chatRoom.create({
      data: {
        name: 'Mystery & Suspense',
        genre: 'Mystery',
        description: 'Solve puzzles and discuss whodunits with fellow detectives',
        createdBy: users[1].id,
        isActive: true,
      }
    }),
    prisma.chatRoom.create({
      data: {
        name: 'Romance Corner',
        genre: 'Romance',
        description: 'Share your favorite love stories and swoony moments',
        createdBy: users[2].id,
        isActive: true,
      }
    }),
    prisma.chatRoom.create({
      data: {
        name: 'Horror Haven',
        genre: 'Horror',
        description: 'For those who love things that go bump in the night',
        createdBy: users[1].id,
        isActive: true,
      }
    }),
  ]);

  console.log(`✅ Created ${rooms.length} chat rooms`);

  // Add users to rooms
  await Promise.all([
    // Add users to Fantasy room
    prisma.roomMember.create({
      data: { roomId: rooms[0].id, userId: users[0].id, role: 'admin' }
    }),
    prisma.roomMember.create({
      data: { roomId: rooms[0].id, userId: users[1].id, role: 'member' }
    }),

    // Add users to Sci-Fi room
    prisma.roomMember.create({
      data: { roomId: rooms[1].id, userId: users[0].id, role: 'admin' }
    }),

    // Add users to Mystery room
    prisma.roomMember.create({
      data: { roomId: rooms[2].id, userId: users[1].id, role: 'admin' }
    }),
    prisma.roomMember.create({
      data: { roomId: rooms[2].id, userId: users[2].id, role: 'member' }
    }),

    // Add users to Romance room
    prisma.roomMember.create({
      data: { roomId: rooms[3].id, userId: users[2].id, role: 'admin' }
    }),

    // Add users to Horror room
    prisma.roomMember.create({
      data: { roomId: rooms[4].id, userId: users[1].id, role: 'admin' }
    }),
  ]);

  console.log('✅ Added users to rooms');

  // Create some sample books
  const books = await Promise.all([
    prisma.book.create({
      data: {
        title: 'The Way of Kings',
        author: 'Brandon Sanderson',
        genres: ['Fantasy', 'Epic Fantasy'],
        description: 'The first book in the Stormlight Archive series',
        addedBy: users[0].id,
      }
    }),
    prisma.book.create({
      data: {
        title: 'Dune',
        author: 'Frank Herbert',
        genres: ['Sci-Fi', 'Space Opera'],
        description: 'The classic science fiction novel about desert planet Arrakis',
        addedBy: users[0].id,
      }
    }),
    prisma.book.create({
      data: {
        title: 'Murder on the Orient Express',
        author: 'Agatha Christie',
        genres: ['Mystery', 'Crime'],
        description: 'Hercule Poirot investigates a murder on a train',
        addedBy: users[1].id,
      }
    }),
    prisma.book.create({
      data: {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        genres: ['Romance', 'Classic Literature'],
        description: 'The timeless tale of Elizabeth Bennet and Mr. Darcy',
        addedBy: users[2].id,
      }
    }),
  ]);

  console.log(`✅ Created ${books.length} books`);

  console.log('🎉 Database seeding completed!');
  console.log('Demo users created:');
  console.log('- alice@example.com / password123');
  console.log('- bob@example.com / password123');
  console.log('- carol@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });