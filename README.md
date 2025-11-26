# Gaming Tournament API

A backend API for managing gaming tournaments, specifically designed for PUBG tournaments. Built with Node.js, TypeScript, Express, and Prisma with PostgreSQL.

## Features

- User Authentication & Authorization (ADMIN, ORGANIZER, PLAYER roles)
- Team Management (Team leaders can manage members' game IDs)
- Tournament Categories & Registration
- Single-Match Tournament System
- Payment Status Tracking
- Match Results & Team Positions
- Role-Based Access Control

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd gaming-tournament-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory with the following content:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/gaming_tournament_db?schema=public"
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
LOG_LEVEL=debug
```

4. Set up the database:
```bash
# Create the database
createdb gaming_tournament_db

# Run migrations
npm run prisma:migrate

# Generate Prisma Client
npm run prisma:generate
```

5. Start the development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register a new user (team leader)
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile

### Teams
- POST `/api/teams` - Create a new team
- GET `/api/teams/my-teams` - Get leader's teams
- GET `/api/teams/:id` - Get team details
- DELETE `/api/teams/:id` - Delete team
- POST `/api/teams/:teamId/members` - Add team member
- PUT `/api/teams/:teamId/members/:memberId` - Update team member
- DELETE `/api/teams/:teamId/members/:memberId` - Remove team member

### Tournament Categories
- GET `/api/tournament-categories` - Get all categories
- GET `/api/tournament-categories/:id` - Get category details
- GET `/api/tournament-categories/game-type/:gameType` - Get categories by game type
- POST `/api/tournament-categories` - Create category (ADMIN only)
- PUT `/api/tournament-categories/:id` - Update category (ADMIN only)
- DELETE `/api/tournament-categories/:id` - Delete category (ADMIN only)

### Tournaments
- GET `/api/tournaments/upcoming` - Get upcoming tournaments
- GET `/api/tournaments/:id` - Get tournament details
- POST `/api/tournaments` - Create tournament (ADMIN/ORGANIZER)
- PATCH `/api/tournaments/:id/status` - Update tournament status
- DELETE `/api/tournaments/:id` - Delete tournament (ADMIN only)
- POST `/api/tournaments/:tournamentId/register` - Register team for tournament

### Matches
- GET `/api/matches/:id` - Get match details
- GET `/api/matches/tournament/:tournamentId` - Get tournament matches
- POST `/api/matches` - Create match (ADMIN/ORGANIZER)
- PATCH `/api/matches/:id/status` - Update match status
- POST `/api/matches/:id/results` - Submit match results
- DELETE `/api/matches/:id` - Delete match (ADMIN only)

### Registrations
- GET `/api/registrations/tournament/:tournamentId/team/:teamId` - Get registration details
- GET `/api/registrations/team/:teamId` - Get team's registrations
- GET `/api/registrations/tournament/:tournamentId` - Get tournament registrations (ADMIN/ORGANIZER)
- PATCH `/api/registrations/tournament/:tournamentId/team/:teamId/payment` - Update payment status
- DELETE `/api/registrations/tournament/:tournamentId/team/:teamId` - Delete registration (ADMIN only)

## Project Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middlewares/    # Custom middlewares
├── models/         # Database models
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # Utility functions
└── index.ts        # App entry point
```

## Development

```bash
# Run in development mode
npm run dev

# Build for production
npm run build

# Run in production mode
npm start

# Run Prisma Studio
npm run prisma:studio
```

## License

ISC 