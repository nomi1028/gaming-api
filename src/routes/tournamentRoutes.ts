import { Router } from 'express';
import { TournamentController } from '../controllers/tournamentController';
import { authMiddleware, roleCheck } from '../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const tournamentController = new TournamentController();

// Public routes
router.get('/upcoming', tournamentController.getUpcomingTournaments);

// Protected routes
router.use(authMiddleware);

// Routes for all authenticated users - SPECIFIC ROUTES FIRST
router.get('/my-tournaments', tournamentController.getUserRegisteredTournaments);
router.get('/my-tournaments-simple', tournamentController.getUserTournamentsSimple);

// Dynamic routes AFTER specific routes
router.get('/:id', tournamentController.getTournament);
router.get('/:tournamentId/members', tournamentController.getTeamMembersForTournament);
router.post('/:tournamentId/register', tournamentController.registerTeam);

// Routes for ADMIN and ORGANIZER
router.post(
  '/',
  roleCheck([UserRole.ADMIN, UserRole.ORGANIZER]),
  tournamentController.createTournament
);

router.patch(
  '/:id/status',
  roleCheck([UserRole.ADMIN, UserRole.ORGANIZER]),
  tournamentController.updateTournamentStatus
);

router.patch(
  '/:tournamentId/registrations/:teamId/payment',
  roleCheck([UserRole.ADMIN, UserRole.ORGANIZER]),
  tournamentController.updateRegistrationPayment
);

router.get(
  '/status/:status',
  roleCheck([UserRole.ADMIN, UserRole.ORGANIZER]),
  tournamentController.getTournamentsByStatus
);

// Routes for ADMIN only
router.delete(
  '/:id',
  roleCheck([UserRole.ADMIN]),
  tournamentController.deleteTournament
);

export default router; 