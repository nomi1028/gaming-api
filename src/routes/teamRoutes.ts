import { Router } from 'express';
import { TeamController } from '../controllers/teamController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();
const teamController = new TeamController();

// All team routes require authentication
router.use(authMiddleware);

// Team management routes
router.post('/', teamController.createTeam);
router.get('/my-teams', teamController.getMyTeams);
router.get('/:id', teamController.getTeam);
router.delete('/:id', teamController.deleteTeam);

// Team member management routes
router.post('/:teamId/members', teamController.addTeamMember);
router.put('/:teamId/members/:memberId', teamController.updateTeamMember);
router.delete('/:teamId/members/:memberId', teamController.removeTeamMember);

export default router; 