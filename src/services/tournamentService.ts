import { PrismaClient, Tournament, TournamentStatus, PaymentStatus } from '@prisma/client';
import { TeamService } from './teamService';

const prisma = new PrismaClient();
const teamService = new TeamService();

export class TournamentService {
  async createTournament(data: {
    name: string;
    gameMode: string;
    gameMap?: string;
    categoryId: string;
    startDate: Date;
    endDate: Date;
    prizePool?: number;
    maxTeams: number;
    entryFee: number;
  }): Promise<Tournament> {
    return prisma.tournament.create({
      data,
      include: {
        category: true
      }
    });
  }

  async getTournamentById(id: string): Promise<Tournament | null> {
    return prisma.tournament.findUnique({
      where: { id },
      include: {
        category: true,
        teams: {
          include: {
            members: true,
            owner: {
              select: {
                email: true
              }
            }
          }
        },
        registrations: {
          include: {
            team: {
              include: {
                members: true
              }
            }
          }
        }
      }
    });   
  }

  async getUpcomingTournaments(): Promise<Tournament[]> {
    const now = new Date();
    
    console.log('Current date:', now);
    
    // Get tournaments that are starting today or in the future
    const upcomingTournaments = await prisma.tournament.findMany({
      where: {
        startDate: {
          gte: now
        },
        status: {
          in: ['REGISTRATION', 'IN_PROGRESS']
        }
      },
      include: {
        category: true
      },
      orderBy: {
        startDate: 'asc'
      }
    });
    
    console.log('Upcoming tournaments found:', upcomingTournaments.length);
    
    return upcomingTournaments;
  }

  async registerTeam(
    tournamentId: string, 
    teamId: string, 
    participatingMemberIds: string[]
  ): Promise<void> {
    const tournament = await this.getTournamentById(tournamentId);

    if (!tournament) {
      throw new Error('Tournament not found');
    }

    if (tournament.status !== TournamentStatus.REGISTRATION) {
      throw new Error('Tournament registration is closed');
    }

    // Validate participating members count
    await this.validateParticipatingMembers(teamId, participatingMemberIds, tournament.categoryId);

    // Check if tournament is full
    const registeredTeamsCount = await prisma.tournamentRegistration.count({
      where: { tournamentId }
    });

    if (registeredTeamsCount >= tournament.maxTeams) {
      throw new Error('Tournament is full');
    }

    // Check if team is already registered
    const existingRegistration = await prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_teamId: {
          tournamentId,
          teamId
        }
      }
    });

    if (existingRegistration) {
      throw new Error('Team is already registered for this tournament');
    }

    // Create registration with selected members
    await prisma.tournamentRegistration.create({
      data: {
        tournamentId,
        teamId,
        participatingMembers: {
          connect: participatingMemberIds.map(id => ({ id }))
        },
        paymentStatus: PaymentStatus.PENDING
      }
    });
  }

  async getUserTournamentsSimple(userId: string): Promise<any[]> {
    return prisma.tournament.findMany({
      where: {
        registrations: {
          some: {
            team: {
              ownerId: userId
            }
          }
        },
        status: {
          in: ['REGISTRATION', 'IN_PROGRESS']
        }
      },
      include: {
        category: true,
        registrations: {
          where: {
            team: {
              ownerId: userId
            }
          },
          include: {
            team: {
              select: {
                id: true,
                name: true
              }
            },
            participatingMembers: {
              select: {
                id: true,
                gameUsername: true,
                isLeader: true
              }
            }
          }
        }
      },
      orderBy: {
        startDate: 'asc'
      }
    });
  }

  async getUserRegisteredTournaments(userId: string): Promise<any[]> {
    return prisma.tournamentRegistration.findMany({
      where: {
        team: {
          ownerId: userId
        },
        tournament: {
          status: {
            in: ['REGISTRATION', 'IN_PROGRESS']
          }
        }
      },
      include: {
        tournament: {
          include: {
            category: true
          }
        },
        team: {
          include: {
            members: true
          }
        },
        participatingMembers: true
      },
      orderBy: {
        tournament: {
          startDate: 'asc'
        }
      }
    });
  }

  async validateParticipatingMembers(
    teamId: string, 
    participatingMemberIds: string[], 
    categoryId: string
  ): Promise<void> {
    // Get team members
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { members: true }
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Get tournament category requirements
    const category = await prisma.tournamentCategory.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      throw new Error('Tournament category not found');
    }

    // Validate member IDs belong to the team
    const teamMemberIds = team.members.map(member => member.id);
    const invalidMembers = participatingMemberIds.filter(id => !teamMemberIds.includes(id));
    
    if (invalidMembers.length > 0) {
      throw new Error(`Invalid member IDs: ${invalidMembers.join(', ')}`);
    }

    // Validate member count meets tournament requirements
    const memberCount = participatingMemberIds.length;
    
    if (memberCount < category.minTeamSize) {
      throw new Error(`Minimum ${category.minTeamSize} members required. Selected: ${memberCount}`);
    }
    
    if (memberCount > category.maxTeamSize) {
      throw new Error(`Maximum ${category.maxTeamSize} members allowed. Selected: ${memberCount}`);
    }

    // Ensure at least one member is the team leader
    const selectedMembers = team.members.filter(member => 
      participatingMemberIds.includes(member.id)
    );
    
    const hasLeader = selectedMembers.some(member => member.isLeader);
    if (!hasLeader) {
      throw new Error('Team leader must be included in participating members');
    }
  }

  async updateRegistrationPayment(
    tournamentId: string,
    teamId: string,
    paymentStatus: PaymentStatus,
    paymentProof?: string
  ): Promise<void> {
    await prisma.tournamentRegistration.update({
      where: {
        tournamentId_teamId: {
          tournamentId,
          teamId
        }
      },
      data: {
        paymentStatus,
        paymentProof
      }
    });
  }

  async updateTournamentStatus(id: string, status: TournamentStatus): Promise<Tournament> {
    return prisma.tournament.update({
      where: { id },
      data: { status }
    });
  }

  async getTournamentsByStatus(status: TournamentStatus): Promise<Tournament[]> {
    return prisma.tournament.findMany({
      where: { status },
      include: {
        category: true,
        registrations: {
          include: {
            team: true
          }
        }
      }
    });
  }

  async getTeamMembersForTournament(teamId: string, categoryId: string): Promise<{
    members: any[];
    category: any;
    canRegister: boolean;
    message?: string;
  }> {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { members: true }
    });

    const category = await prisma.tournamentCategory.findUnique({
      where: { id: categoryId }
    });

    if (!team || !category) {
      throw new Error('Team or category not found');
    }

    const memberCount = team.members.length;
    const canRegister = memberCount >= category.minTeamSize;
    
    let message = '';
    if (memberCount < category.minTeamSize) {
      message = `Need at least ${category.minTeamSize} members. Current: ${memberCount}`;
    } else if (memberCount > category.maxTeamSize) {
      message = `Can select up to ${category.maxTeamSize} members. Team has: ${memberCount}`;
    }

    return {
      members: team.members,
      category,
      canRegister,
      message
    };
  }

  async deleteTournament(id: string): Promise<void> {
    await prisma.tournament.delete({
      where: { id }
    });
  }
} 