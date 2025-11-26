import { Router } from 'express';
import { TournamentCategoryController } from '../controllers/tournamentCategoryController';
import { authMiddleware, roleCheck } from '../middlewares/auth';
import { UserRole } from '@prisma/client';

const router = Router();
const categoryController = new TournamentCategoryController();

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategory);

// Protected routes - ADMIN only
router.use(authMiddleware);
router.use(roleCheck([UserRole.ADMIN]));

router.post('/', categoryController.createCategory);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

export default router; 