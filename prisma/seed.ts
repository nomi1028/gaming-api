import { PrismaClient, UserRole, TournamentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data (optional - be careful in production!)
  console.log('🧹 Cleaning existing data...');
  await prisma.teamPosition.deleteMany();
  await prisma.match.deleteMany();
  await prisma.tournamentRegistration.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.tournamentCategory.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  console.log('👥 Creating users...');
  
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const admin = await prisma.user.create({
    data: {
      email: 'admin@gamingtournament.com',
      phoneNumber: '+1234567890',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  const organizer = await prisma.user.create({
    data: {
      email: 'organizer@gamingtournament.com',
      phoneNumber: '+1234567891',
      password: hashedPassword,
      role: UserRole.ORGANIZER,
    },
  });

  const player1 = await prisma.user.create({
    data: {
      email: 'player1@gamingtournament.com',
      phoneNumber: '+1234567892',
      password: hashedPassword,
      role: UserRole.PLAYER,
    },
  });

  const player2 = await prisma.user.create({
    data: {
      email: 'player2@gamingtournament.com',
      phoneNumber: '+1234567893',
      password: hashedPassword,
      role: UserRole.PLAYER,
    },
  });

  const player3 = await prisma.user.create({
    data: {
      email: 'player3@gamingtournament.com',
      phoneNumber: '+1234567894',
      password: hashedPassword,
      role: UserRole.PLAYER,
    },
  });

  console.log('✅ Users created:', { admin: admin.email, organizer: organizer.email, players: [player1.email, player2.email, player3.email] });

  // Create Tournament Categories
  console.log('🏆 Creating tournament categories...');
  
  const classicCategory = await prisma.tournamentCategory.create({
    data: {
      name: 'Classic Mode Championship',
      description: 'Competitive PUBG Classic mode tournaments',
      maxTeamSize: 4,
      minTeamSize: 2,
    },
  });

  const tdmCategory = await prisma.tournamentCategory.create({
    data: {
      name: 'TDM Arena Masters',
      description: 'Team Deathmatch tournaments for fast-paced action',
      maxTeamSize: 4,
      minTeamSize: 4,
    },
  });

  const arcadeCategory = await prisma.tournamentCategory.create({
    data: {
      name: 'Arcade Warriors',
      description: 'Arcade mode tournaments for casual gaming',
      maxTeamSize: 4,
      minTeamSize: 2,
    },
  });

  console.log('✅ Tournament categories created:', { classic: classicCategory.name, tdm: tdmCategory.name, arcade: arcadeCategory.name });

  // Create Tournaments
  console.log('🎮 Creating tournaments...');
  
  const tournament1 = await prisma.tournament.create({
    data: {
      name: 'Spring Classic Championship 2025',
      gameMode: 'Classic',
      gameMap: 'Erangel',
      categoryId: classicCategory.id,
      startDate: new Date('2025-03-17T10:00:00Z'),
      endDate: new Date('2025-03-18T18:00:00Z'),
      prizePool: 5000.00,
      maxTeams: 20,
      entryFee: 25.00,
      status: TournamentStatus.REGISTRATION,
    },
  });

  const tournament2 = await prisma.tournament.create({
    data: {
      name: 'TDM Elite Tournament',
      gameMode: 'TDM',
      gameMap: 'Miramar',
      categoryId: tdmCategory.id,
      startDate: new Date('2025-03-17T14:00:00Z'),
      endDate: new Date('2025-03-20T22:00:00Z'),
      prizePool: 10000.00,
      maxTeams: 16,
      entryFee: 50.00,
      status: TournamentStatus.REGISTRATION,
    },
  });

  const tournament3 = await prisma.tournament.create({
    data: {
      name: 'Arcade Weekend Warriors',
      gameMode: 'Arcade',
      gameMap: 'Sanhok',
      categoryId: arcadeCategory.id,
      startDate: new Date('2025-03-17T16:00:00Z'),
      endDate: new Date('2025-03-19T20:00:00Z'),
      prizePool: 2000.00,
      maxTeams: 12,
      entryFee: 15.00,
      status: TournamentStatus.REGISTRATION,
    },
  });

  const tournament4 = await prisma.tournament.create({
    data: {
      name: 'Classic Night Battle',
      gameMode: 'Classic',
      gameMap: 'Vikendi',
      categoryId: classicCategory.id,
      startDate: new Date('2025-03-18T20:00:00Z'),
      endDate: new Date('2025-03-20T23:00:00Z'),
      prizePool: 3000.00,
      maxTeams: 15,
      entryFee: 20.00,
      status: TournamentStatus.REGISTRATION,
    },
  });

  console.log('✅ Tournaments created:', { 
    tournament1: tournament1.name, 
    tournament2: tournament2.name, 
    tournament3: tournament3.name,
    tournament4: tournament4.name
  });

  // Create Teams
  console.log('👥 Creating teams...');
  
  const team1 = await prisma.team.create({
    data: {
      name: 'Thunder Squad',
      ownerId: player1.id,
    },
  });

  const team2 = await prisma.team.create({
    data: {
      name: 'Lightning Warriors',
      ownerId: player2.id,
    },
  });

  const team3 = await prisma.team.create({
    data: {
      name: 'Storm Breakers',
      ownerId: player3.id,
    },
  });

  console.log('✅ Teams created:', { team1: team1.name, team2: team2.name, team3: team3.name });

  // Create Team Members
  console.log('🎯 Creating team members...');
  
  // Team 1 Members
  const thunderLeader = await prisma.teamMember.create({
    data: {
      teamId: team1.id,
      gameUsername: 'ThunderLeader',
      pubgMobileId: '1234567890',
      isLeader: true,
    },
  });

  const thunderStrike = await prisma.teamMember.create({
    data: {
      teamId: team1.id,
      gameUsername: 'ThunderStrike',
      pubgMobileId: '1234567891',
      isLeader: false,
    },
  });

  const thunderBolt = await prisma.teamMember.create({
    data: {
      teamId: team1.id,
      gameUsername: 'ThunderBolt',
      pubgMobileId: '1234567892',
      isLeader: false,
    },
  });

  // Team 2 Members
  const lightningKing = await prisma.teamMember.create({
    data: {
      teamId: team2.id,
      gameUsername: 'LightningKing',
      pubgMobileId: '2234567890',
      isLeader: true,
    },
  });

  const lightningStrike = await prisma.teamMember.create({
    data: {
      teamId: team2.id,
      gameUsername: 'LightningStrike',
      pubgMobileId: '2234567891',
      isLeader: false,
    },
  });

  const lightningFlash = await prisma.teamMember.create({
    data: {
      teamId: team2.id,
      gameUsername: 'LightningFlash',
      pubgMobileId: '2234567892',
      isLeader: false,
    },
  });

  const lightningBolt = await prisma.teamMember.create({
    data: {
      teamId: team2.id,
      gameUsername: 'LightningBolt',
      pubgMobileId: '2234567893',
      isLeader: false,
    },
  });

  // Team 3 Members
  const stormMaster = await prisma.teamMember.create({
    data: {
      teamId: team3.id,
      gameUsername: 'StormMaster',
      pubgMobileId: '3234567890',
      isLeader: true,
    },
  });

  const stormRider = await prisma.teamMember.create({
    data: {
      teamId: team3.id,
      gameUsername: 'StormRider',
      pubgMobileId: '3234567891',
      isLeader: false,
    },
  });

  console.log('✅ Team members created successfully');

  // Create Tournament Registrations
  console.log('📝 Creating tournament registrations...');
  
  await prisma.tournamentRegistration.create({
    data: {
      tournamentId: tournament1.id,
      teamId: team1.id,
      participatingMembers: {
        connect: [
          { id: thunderLeader.id },
          { id: thunderStrike.id },
          { id: thunderBolt.id }
        ]
      },
      paymentStatus: 'VERIFIED',
    },
  });

  await prisma.tournamentRegistration.create({
    data: {
      tournamentId: tournament1.id,
      teamId: team2.id,
      participatingMembers: {
        connect: [
          { id: lightningKing.id },
          { id: lightningStrike.id },
          { id: lightningFlash.id },
          { id: lightningBolt.id }
        ]
      },
      paymentStatus: 'VERIFIED',
    },
  });

  await prisma.tournamentRegistration.create({
    data: {
      tournamentId: tournament2.id,
      teamId: team3.id,
      participatingMembers: {
        connect: [
          { id: stormMaster.id },
          { id: stormRider.id }
        ]
      },
      paymentStatus: 'PENDING',
    },
  });

  console.log('✅ Tournament registrations created');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📋 Summary:');
  console.log('👤 Users: 5 (1 Admin, 1 Organizer, 3 Players)');
  console.log('🏆 Categories: 3 (Classic, TDM, Arcade)');
  console.log('🎮 Tournaments: 4 (Various game modes)');
  console.log('👥 Teams: 3 (With members)');
  console.log('📝 Registrations: 3 (Some verified, some pending)');
  console.log('\n🔑 Login Credentials:');
  console.log('Admin: admin@gamingtournament.com / password123');
  console.log('Organizer: organizer@gamingtournament.com / password123');
  console.log('Player 1: player1@gamingtournament.com / password123');
  console.log('Player 2: player2@gamingtournament.com / password123');
  console.log('Player 3: player3@gamingtournament.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
