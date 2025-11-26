import { Request, Response } from 'express';
import { MatchService } from '../services/matchService';
import { MatchStatus, UserRole } from '@prisma/client';

const matchService = new MatchService();

export class MatchController {
  async createMatch(req: Request, res: Response) {
    try {
      const { tournamentId, startTime, teamIds } = req.body;

      // Only ADMIN and ORGANIZER can create matches
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      // Validate required fields
      if (!tournamentId || !startTime || !teamIds || !Array.isArray(teamIds)) {
        return res.status(400).json({ error: 'All required fields must be provided' });
      }

      // Validate start time
      const matchStartTime = new Date(startTime);
      if (matchStartTime < new Date()) {
        return res.status(400).json({ error: 'Start time must be in the future' });
      }

      const match = await matchService.createMatch({
        tournamentId,
        startTime: matchStartTime,
        teamIds
      });

      res.status(201).json({
        message: 'Match created successfully',
        match
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getMatch(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const match = await matchService.getMatchById(id);

      if (!match) {
        return res.status(404).json({ error: 'Match not found' });
      }

      res.json({ match });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateMatchStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Only ADMIN and ORGANIZER can update match status
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!Object.values(MatchStatus).includes(status)) {
        return res.status(400).json({ error: 'Invalid match status' });
      }

      const match = await matchService.updateMatchStatus(id, status);
      res.json({
        message: 'Match status updated successfully',
        match
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async submitMatchResults(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { results } = req.body;

      // Only ADMIN and ORGANIZER can submit results
      if (req.user?.role !== UserRole.ADMIN && req.user?.role !== UserRole.ORGANIZER) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!Array.isArray(results)) {
        return res.status(400).json({ error: 'Results must be an array' });
      }

      // Validate results structure
      const isValidResults = results.every(result =>
        result.teamId &&
        typeof result.position === 'number' &&
        typeof result.points === 'number' &&
        typeof result.kills === 'number'
      );

      if (!isValidResults) {
        return res.status(400).json({
          error: 'Each result must include teamId, position, points, and kills'
        });
      }

      const teamPositions = await matchService.submitMatchResults(id, results);
      res.json({
        message: 'Match results submitted successfully',
        teamPositions
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getMatchesByTournament(req: Request, res: Response) {
    try {
      const { tournamentId } = req.params;
      const matches = await matchService.getMatchesByTournament(tournamentId);
      res.json({ matches });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteMatch(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Only ADMIN can delete matches
      if (req.user?.role !== UserRole.ADMIN) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await matchService.deleteMatch(id);
      res.json({ message: 'Match deleted successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
} 