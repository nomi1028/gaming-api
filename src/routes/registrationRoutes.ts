import { Router } from 'express';
import { RegistrationController } from '../controllers/registrationController';
import { authMiddleware, roleCheck } from '../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const registrationController = new RegistrationController();

// Protected routes
router.use(authMiddleware);

// Routes for all authenticated users
router.get('/tournament/:tournamentId/team/:teamId', registrationController.getRegistration);
router.get('/team/:teamId', registrationController.getRegistrationsByTeam);

// Routes for ADMIN and ORGANIZER
const adminOrganizerRoutes = [UserRole.ADMIN, UserRole.ORGANIZER];
router.get('/tournament/:tournamentId', roleCheck(adminOrganizerRoutes), registrationController.getRegistrationsByTournament);
router.get('/tournament/:tournamentId/payment-status', roleCheck(adminOrganizerRoutes), registrationController.getRegistrationsByPaymentStatus);
router.patch('/tournament/:tournamentId/team/:teamId/payment', roleCheck(adminOrganizerRoutes), registrationController.updatePaymentStatus);

// Routes for ADMIN only
router.delete('/tournament/:tournamentId/team/:teamId', roleCheck([UserRole.ADMIN]), registrationController.deleteRegistration);

export default router; 