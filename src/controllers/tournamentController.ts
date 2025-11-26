import { Request, Response } from 'express';
import { TournamentService } from '../services/tournamentService';
import { TournamentStatus, UserRole } from '@prisma/client';

const tournamentService = new TournamentService();

export class TournamentController {
  async getUserTournamentsSimple(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const tournaments = await tournamentService.getUserTournamentsSimple(userId);

      res.json({
        status: 'success',
        data: {
          tournaments,
          count: tournaments.length
        }
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getUserRegisteredTournaments(req: Request, res: Response) {
    try {
      console.log("getUserRegisteredTournaments");
      const userId = req.user?.id;

      if (!userId) {
        console.log("userId not found");
        return res.status(401).json({ error: 'Authentication required' });
      }

      const registrations = await tournamentService.getUserRegisteredTournaments(userId);
      console.log(registrations,"registrations");
      // Transform the data to make it more frontend-friendly
      const tournaments = registrations.map(registration => ({
        registrationId: registration.id,
        tournament: {
          id: registration.tournament.id,
          name: registration.tournament.name,
          gameMode: registration.tournament.gameMode,
          gameMap: registration.tournament.gameMap,
          startDate: registration.tournament.startDate,
          endDate: registration.tournament.endDate,
          prizePool: registration.tournament.prizePool,
          maxTeams: registration.tournament.maxTeams,
          entryFee: registration.tournament.entryFee,
          status: registration.tournament.status,
          category: registration.tournament.category
        },
        team: {
          id: registration.team.id,
          name: registration.team.name,
          members: registration.team.members
        },
        participatingMembers: registration.participatingMembers,
        paymentStatus: registration.paymentStatus,
        paymentProof: registration.paymentProof,
        registeredAt: registration.createdAt
      }));

      res.json({
        status: 'success',
        data: {
          tournaments,
          count: tournaments.length
        }
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async createTournament(req: Request, res: Response) {
    try {
      const {
        name,
        gameMode,
        gameMap,
        categoryId,
        startDate,
        endDate,
        prizePool,
        maxTeams,
        entryFee
      } = req.body;

      // Only ADMIN and ORGANIZER can create tournaments
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      // Validate required fields
      if (!name || !gameMode || !categoryId || !startDate || !endDate || !maxTeams || !entryFee) {
        return res.status(400).json({ error: 'All required fields must be provided' });
      }

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      const now = new Date();

      if (start < now) {
        return res.status(400).json({ error: 'Start date must be in the future' });
      }

      if (end <= start) {
        return res.status(400).json({ error: 'End date must be after start date' });
      }

      const tournament = await tournamentService.createTournament({
        name,
        gameMode: gameMode,
        gameMap,
        categoryId,
        startDate: start,
        endDate: end,
        prizePool,
        maxTeams,
        entryFee
      });

      res.status(201).json({
        message: 'Tournament created successfully',
        tournament
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getTournament(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tournament = await tournamentService.getTournamentById(id);

      if (!tournament) {
        return res.status(404).json({ error: 'Tournament not found' });
      }

      res.json({ tournament });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUpcomingTournaments(req: Request, res: Response) {
    try {
      const tournaments = await tournamentService.getUpcomingTournaments();
      res.json({ tournaments });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async registerTeam(req: Request, res: Response) {
    try {
      const { tournamentId } = req.params;
      const { teamId, participatingMemberIds } = req.body;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!teamId) {
        return res.status(400).json({ error: 'Team ID is required' });
      }

      if (!participatingMemberIds || !Array.isArray(participatingMemberIds)) {
        return res.status(400).json({ error: 'Participating member IDs array is required' });
      }

      await tournamentService.registerTeam(tournamentId, teamId, participatingMemberIds);
      res.json({ message: 'Team registered successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getTeamMembersForTournament(req: Request, res: Response) {
    try {
      const { tournamentId } = req.params;
      const { teamId } = req.query;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!teamId) {
        return res.status(400).json({ error: 'Team ID is required' });
      }
      

      // Get tournament to get category
      const tournament = await tournamentService.getTournamentById(tournamentId);
      if (!tournament) {
        return res.status(404).json({ error: 'Tournament not found' });
      }

      const result = await tournamentService.getTeamMembersForTournament(
        teamId as string, 
        tournament.categoryId
      );

      res.json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async updateRegistrationPayment(req: Request, res: Response) {
    try {
      const { tournamentId, teamId } = req.params;
      const { paymentStatus, paymentProof } = req.body;

      // Only ADMIN and ORGANIZER can update payment status
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await tournamentService.updateRegistrationPayment(
        tournamentId,
        teamId,
        paymentStatus,
        paymentProof
      );

      res.json({ message: 'Payment status updated successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async updateTournamentStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Only ADMIN and ORGANIZER can update tournament status
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!Object.values(TournamentStatus).includes(status)) {
        return res.status(400).json({ error: 'Invalid tournament status' });
      }

      const tournament = await tournamentService.updateTournamentStatus(id, status);
      res.json({
        message: 'Tournament status updated successfully',
        tournament
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getTournamentsByStatus(req: Request, res: Response) {
    try {
      const { status } = req.params;

      if (!Object.values(TournamentStatus).includes(status as TournamentStatus)) {
        return res.status(400).json({ error: 'Invalid tournament status' });
      }

      const tournaments = await tournamentService.getTournamentsByStatus(status as TournamentStatus);
      res.json({ tournaments });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteTournament(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Only ADMIN can delete tournaments
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await tournamentService.deleteTournament(id);
      res.json({ message: 'Tournament deleted successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
} 