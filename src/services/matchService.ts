import { PrismaClient, Match, MatchStatus, TeamPosition } from '@prisma/client';

const prisma = new PrismaClient();

export class MatchService {
  async createMatch(data: {
    tournamentId: string;
    startTime: Date;
    teamIds: string[];
  }): Promise<Match> {
    return prisma.match.create({
      data: {
        tournamentId: data.tournamentId,
        startTime: data.startTime,
        teams: {
          connect: data.teamIds.map(id => ({ id }))
        }
      },
      include: {
        teams: true,
        teamPositions: true
      }
    });
  }

  async getMatchById(id: string): Promise<Match | null> {
    return prisma.match.findUnique({
      where: { id },
      include: {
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
        teamPositions: {
          orderBy: {
            position: 'asc'
          }
        },
        tournament: {
          select: {
            name: true,
            gameMode: true,
            category: true
          }
        }
      }
    });
  }

  async updateMatchStatus(id: string, status: MatchStatus): Promise<Match> {
    const data: any = { status };
    
    if (status === MatchStatus.COMPLETED) {
      data.endTime = new Date();
    }

    return prisma.match.update({
      where: { id },
      data,
      include: {
        teams: true,
        teamPositions: true
      }
    });
  }

  async submitMatchResults(
    matchId: string,
    results: {
      teamId: string;
      position: number;
      points: number;
      kills: number;
    }[]
  ): Promise<TeamPosition[]> {
    // Validate positions are unique and continuous
    const positions = results.map(r => r.position).sort((a, b) => a - b);
    const isValidPositions = positions.every((pos, idx) => pos === idx + 1);
    
    if (!isValidPositions) {
      throw new Error('Invalid positions: must be unique and continuous starting from 1');
    }

    // Create all team positions in a transaction
    const teamPositions = await prisma.$transaction(
      results.map(result =>
        prisma.teamPosition.create({
          data: {
            matchId,
            ...result
          }
        })
      )
    );

    // Update match status to completed
    await this.updateMatchStatus(matchId, MatchStatus.COMPLETED);

    return teamPositions;
  }

  async getMatchesByTournament(tournamentId: string): Promise<Match[]> {
    return prisma.match.findMany({
      where: { tournamentId },
      include: {
        teams: true,
        teamPositions: {
          orderBy: {
            position: 'asc'
          }
        }
      },
      orderBy: {
        startTime: 'asc'
      }
    });
  }

  async deleteMatch(id: string): Promise<void> {
    await prisma.match.delete({
      where: { id }
    });
  }
} 