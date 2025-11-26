import { Router } from 'express';
import { MatchController } from '../controllers/matchController';
import { authMiddleware, roleCheck } from '../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const matchController = new MatchController();

// Public routes
router.get('/:id', matchController.getMatch);
router.get('/tournament/:tournamentId', matchController.getMatchesByTournament);

// Protected routes
router.use(authMiddleware);

// Routes for ADMIN and ORGANIZER
const adminOrganizerRoutes = [UserRole.ADMIN, UserRole.ORGANIZER];
router.post('/', roleCheck(adminOrganizerRoutes), matchController.createMatch);
router.patch('/:id/status', roleCheck(adminOrganizerRoutes), matchController.updateMatchStatus);
router.post('/:id/results', roleCheck(adminOrganizerRoutes), matchController.submitMatchResults);

// Routes for ADMIN only
router.delete('/:id', roleCheck([UserRole.ADMIN]), matchController.deleteMatch);

export default router; 