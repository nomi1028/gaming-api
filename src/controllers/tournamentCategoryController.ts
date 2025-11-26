import { Request, Response } from 'express';
import { TournamentCategoryService } from '../services/tournamentCategoryService';
import { UserRole } from '@prisma/client';

const categoryService = new TournamentCategoryService();

export class TournamentCategoryController {
  async createCategory(req: Request, res: Response) {
    try {
      const { name, description, maxTeamSize, minTeamSize } = req.body;

      // Only ADMIN can create categories
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      // Validate required fields
      if (!name || !maxTeamSize || !minTeamSize) {
        return res.status(400).json({ error: 'All required fields must be provided' });
      }

      // Validate team size
      if (minTeamSize <= 0 || maxTeamSize <= 0 || minTeamSize > maxTeamSize) {
        return res.status(400).json({ error: 'Invalid team size values' });
      }

      const category = await categoryService.createCategory({
        name,
        description,
        maxTeamSize,
        minTeamSize
      });

      res.status(201).json({
        message: 'Tournament category created successfully',
        category
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const category = await categoryService.getCategoryById(id);

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.json({ category });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getAllCategories(req: Request, res: Response) {
    try {
      const categories = await categoryService.getAllCategories();
      res.json({ categories });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, maxTeamSize, minTeamSize } = req.body;

      // Only ADMIN can update categories
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      // Validate team size if provided
      if (
        (maxTeamSize !== undefined && maxTeamSize <= 0) ||
        (minTeamSize !== undefined && minTeamSize <= 0) ||
        (maxTeamSize !== undefined && minTeamSize !== undefined && minTeamSize > maxTeamSize)
      ) {
        return res.status(400).json({ error: 'Invalid team size values' });
      }

      const category = await categoryService.updateCategory(id, {
        name,
        description,
        maxTeamSize,
        minTeamSize
      });

      res.json({
        message: 'Tournament category updated successfully',
        category
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async deleteCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Only ADMIN can delete categories
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await categoryService.deleteCategory(id);
      res.json({ message: 'Tournament category deleted successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
} 