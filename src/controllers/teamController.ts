import { Request, Response } from 'express';
import { TeamService } from '../services/teamService';

const teamService = new TeamService();

export class TeamController {
  async createTeam(req: Request, res: Response) {
    try {
      const { name } = req.body;
      const ownerId = req.user?.id;

      if (!ownerId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      if (!name) {
        return res.status(400).json({ error: 'Team name is required' });
      }

      const team = await teamService.createTeam(name, ownerId);
      res.status(201).json({ message: 'Team created successfully', team });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getTeam(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const team = await teamService.getTeamById(id);

      if (!team) {
        return res.status(404).json({ error: 'Team not found' });
      }

      res.json({ team });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getMyTeams(req: Request, res: Response) {
    try {
      const ownerId = req.user?.id;

      if (!ownerId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const teams = await teamService.getTeamsByOwnerId(ownerId);
      res.json({ teams });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async addTeamMember(req: Request, res: Response) {
    try {
      const { teamId } = req.params;
      const { gameUsername, pubgMobileId, pubgPcId, pubgLiteId } = req.body;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Verify team ownership
      const team = await teamService.getTeamById(teamId);
      if (!team || team.ownerId !== id) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      if (!gameUsername) {
        return res.status(400).json({ error: 'Game username is required' });
      }

      const member = await teamService.addTeamMember(teamId, {
        gameUsername,
        pubgMobileId,
        pubgPcId,
        pubgLiteId
      });

      res.status(201).json({ message: 'Team member added successfully', member });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async updateTeamMember(req: Request, res: Response) {
    try {
      const { teamId, memberId } = req.params;
      const { gameUsername, pubgMobileId, pubgPcId, pubgLiteId } = req.body;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Verify team ownership
      const team = await teamService.getTeamById(teamId);
      if (!team || team.ownerId !== id) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      const member = await teamService.updateTeamMember(teamId, memberId, {
        gameUsername,
        pubgMobileId,
        pubgPcId,
        pubgLiteId
      });

      res.json({ message: 'Team member updated successfully', member });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async removeTeamMember(req: Request, res: Response) {
    try {
      const { teamId, memberId } = req.params;
      const id = req.user?.id;

      if (!id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Verify team ownership
      const team = await teamService.getTeamById(teamId);
      if (!team || team.ownerId !== id) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await teamService.removeTeamMember(teamId, memberId);
      res.json({ message: 'Team member removed successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async deleteTeam(req: Request, res: Response) {
    try {
      const { id: teamId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Verify team ownership
      const team = await teamService.getTeamById(teamId);
      console.log(team,"checking team");
      console.log(userId,"checking userId");
      if (!team || team.ownerId?.toString() !== userId?.toString()) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }

      await teamService.deleteTeam(teamId);
      res.json({ message: 'Team deleted successfully' });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
} 