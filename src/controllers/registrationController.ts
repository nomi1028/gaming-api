import { Request, Response } from 'express';
import { RegistrationService } from '../services/registrationService';
import { PaymentStatus, UserRole } from '@prisma/client';

const registrationService = new RegistrationService();

export class RegistrationController {
  async getRegistration(req: Request, res: Response) {
    try {
      const { tournamentId, teamId } = req.params;
      const registration = await registrationService.getRegistrationById(tournamentId, teamId);

      if (!registration) {
        return res.status(404).json({ error: 'Registration not found' });
      }

      res.json({ registration });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getRegistrationsByTournament(req: Request, res: Response) {
    try {
      const { tournamentId } = req.params;
      const registrations = await registrationService.getRegistrationsByTournament(tournamentId);
      res.json({ registrations });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getRegistrationsByTeam(req: Request, res: Response) {
    try {
      const { teamId } = req.params;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const registrations = await registrationService.getRegistrationsByTeam(teamId);
      res.json({ registrations });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updatePaymentStatus(req: Request, res: Response) {
    try {
      const { tournamentId, teamId } = req.params;
      const { status, paymentProof } = req.body;

      // Only ADMIN and ORGANIZER can update payment status
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!Object.values(PaymentStatus).includes(status)) {
        return res.status(400).json({ error: 'Invalid payment status' });
      }

      const registration = await registrationService.updatePaymentStatus(
        tournamentId,
        teamId,
        status,
        paymentProof
      );

      res.json({
        message: 'Payment status updated successfully',
        registration
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getRegistrationsByPaymentStatus(req: Request, res: Response) {
    try {
      const { tournamentId } = req.params;
      const { status } = req.query;

      // Only ADMIN and ORGANIZER can view payment status
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!status || !Object.values(PaymentStatus).includes(status as PaymentStatus)) {
        return res.status(400).json({ error: 'Invalid payment status' });
      }

      const registrations = await registrationService.getRegistrationsByPaymentStatus(
        tournamentId,
        status as PaymentStatus
      );

      res.json({ registrations });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteRegistration(req: Request, res: Response) {
    try {
      const { tournamentId, teamId } = req.params;

      // Only ADMIN can delete registrations
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await registrationService.deleteRegistration(tournamentId, teamId);
      res.json({ message: 'Registration deleted successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
} 