import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { UserRole } from '@prisma/client';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, role, phoneNumber } = req.body;

      // Validate input
      if (!email  || !password || !phoneNumber) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      // Only allow ADMIN to create ADMIN or ORGANIZER accounts
      if ((role === UserRole.ADMIN || role === UserRole.ORGANIZER) && 
          req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized to create this type of account' });
      }

      const { user, token } = await authService.register(email, phoneNumber, password, role);

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.status(201).json({
        message: 'User registered successfully',
        user: userWithoutPassword,
        token
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      const { user, token } = await authService.login(email, password);

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: 'Login successful',
        user: userWithoutPassword,
        token
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(401).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const id = req.user?.id;
      
      if (!id) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await authService.getUserById(id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
} 