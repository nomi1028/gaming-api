import { PrismaClient, TournamentRegistration, PaymentStatus } from '@prisma/client';
import { TeamService } from './teamService';

const prisma = new PrismaClient();
const teamService = new TeamService();

export class RegistrationService {
  async getRegistrationById(tournamentId: string, teamId: string): Promise<TournamentRegistration | null> {
    return prisma.tournamentRegistration.findUnique({
      where: {
        tournamentId_teamId: {
          tournamentId,
          teamId
        }
      },
      include: {
        team: {
          include: {
            members: true,
            owner: {
              select: {
                email: true
              }
            }
          }
        },
        tournament: {
          include: {
            category: true
          }
        },
        participatingMembers: true
      }
    });
  }

  async getRegistrationsByTournament(tournamentId: string): Promise<TournamentRegistration[]> {
    return prisma.tournamentRegistration.findMany({
      where: { tournamentId },
      include: {
        team: {
          include: {
            members: true,
            owner: {
              select: {
                email: true
              }
            }
          }
        },
        participatingMembers: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  }

  async getRegistrationsByTeam(teamId: string): Promise<TournamentRegistration[]> {
    return prisma.tournamentRegistration.findMany({
      where: { teamId },
      include: {
        tournament: {
          include: {
            category: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async updatePaymentStatus(
    tournamentId: string,
    teamId: string,
    status: PaymentStatus,
    paymentProof?: string
  ): Promise<TournamentRegistration> {
    return prisma.tournamentRegistration.update({
      where: {
        tournamentId_teamId: {
          tournamentId,
          teamId
        }
      },
      data: {
        paymentStatus: status,
        paymentProof
      },
      include: {
        team: true,
        tournament: true
      }
    });
  }

  async getRegistrationsByPaymentStatus(
    tournamentId: string,
    paymentStatus: PaymentStatus
  ): Promise<TournamentRegistration[]> {
    return prisma.tournamentRegistration.findMany({
      where: {
        tournamentId,
        paymentStatus
      },
      include: {
        team: {
          include: {
            members: true,
            owner: {
              select: {
                email: true
              }
            }
          }
        },
        participatingMembers: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  }

  async deleteRegistration(tournamentId: string, teamId: string): Promise<void> {
    await prisma.tournamentRegistration.delete({
      where: {
        tournamentId_teamId: {
          tournamentId,
          teamId
        }
      }
    });
  }
} 