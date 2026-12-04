import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Academy } from '../models/Academy.ts';
import { User } from '../models/User.ts';
import { Player } from '../models/Player.ts';

// Ensure Node's c-ares resolver can resolve Atlas SRV records on Windows
const currentServers = dns.getServers();
if (
  currentServers.length === 0 ||
  currentServers.every((s) => s === '127.0.0.1' || s === '::1')
) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const TEST_PASSWORD = process.env.SEED_TEST_PASSWORD || 'ApexTest#2026';

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  await mongoose.connect(uri, { bufferCommands: false });
  console.log('Connected to database:', mongoose.connection.db?.databaseName);

  // 1. Upsert Academy (idempotent)
  let academy = await Academy.findOne({ name: 'Dumka Sports Academy' });
  if (!academy) {
    academy = await Academy.create({
      name: 'Dumka Sports Academy',
      location: 'Dumka, Jharkhand',
      sports: ['Football', 'Cricket', 'Athletics'],
    });
    console.log('Created Academy:', academy.name);
  } else {
    console.log('Academy already exists:', academy.name);
  }

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

  // 2. Upsert Coach Account
  const coachEmail = 'coach@apexacademy.test';
  let coach = await User.findOne({ email: coachEmail });
  if (!coach) {
    coach = await User.create({
      academyId: academy._id,
      email: coachEmail,
      passwordHash,
      fullName: 'Rajesh Murmu',
      role: 'Coach',
      isActive: true,
    });
    console.log('Created Coach:', coachEmail);
  } else {
    console.log('Coach already exists:', coachEmail);
  }

  // 3. Upsert Three Player Accounts + Corresponding Player Records
  const seedPlayers = [
    { email: 'player.a@apexacademy.test', fullName: 'Aarav Sharma', age: 18, sport: 'Football' },
    { email: 'player.b@apexacademy.test', fullName: 'Rohan Verma', age: 19, sport: 'Football' },
    { email: 'player.c@apexacademy.test', fullName: 'Karan Singh', age: 17, sport: 'Football' },
  ];

  for (const p of seedPlayers) {
    let user = await User.findOne({ email: p.email });
    if (!user) {
      user = await User.create({
        academyId: academy._id,
        email: p.email,
        passwordHash,
        fullName: p.fullName,
        role: 'Player',
        isActive: true,
      });
      console.log('Created Player User:', p.email);
    } else {
      console.log('Player User already exists:', p.email);
    }

    const existingPlayer = await Player.findOne({
      academyId: academy._id,
      userId: user._id,
    });

    if (!existingPlayer) {
      await Player.create({
        academyId: academy._id,
        userId: user._id,
        fullName: p.fullName,
        age: p.age,
        sport: p.sport,
      });
      console.log('Created Player Profile:', p.fullName);
    } else {
      console.log('Player Profile already exists:', p.fullName);
    }
  }

  // 4. Upsert Scout Account
  const scoutEmail = 'scout@apexacademy.test';
  let scout = await User.findOne({ email: scoutEmail });
  if (!scout) {
    scout = await User.create({
      academyId: academy._id,
      email: scoutEmail,
      passwordHash,
      fullName: 'Vikramaditya Roy',
      role: 'Scout',
      isActive: true,
    });
    console.log('Created Scout:', scoutEmail);
  } else {
    console.log('Scout already exists:', scoutEmail);
  }

  console.log('Seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err?.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
