import { PrismaClient, Team, TeamMember } from '@prisma/client';

const prisma = new PrismaClient();

export class TeamService {
  async createTeam(name: string, ownerId: string): Promise<Team> {
    return prisma.team.create({
      data: {
        name,
        ownerId,
        members: {
          create: {
            gameUsername: name, // Default leader username
            isLeader: true
          }
        }
      },
      include: {
        members: true
      }
    });
  }

  async getTeamById(id: string): Promise<Team | null> {
    return prisma.team.findUnique({
      where: { id },
      include: {
        members: true,
        owner: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });
  }

  async getTeamsByOwnerId(ownerId: string): Promise<Team[]> {
    return prisma.team.findMany({
      where: { ownerId },
      include: {
        members: true
      }
    });
  }

  async addTeamMember(
    teamId: string,
    memberData: {
      gameUsername: string;
      pubgMobileId?: string;
      pubgPcId?: string;
      pubgLiteId?: string;
    }
  ): Promise<TeamMember> {
    return prisma.teamMember.create({
      data: {
        teamId,
        ...memberData
      }
    });
  }

  async updateTeamMember(
    teamId: string,
    memberId: string,
    memberData: {
      gameUsername?: string;
      pubgMobileId?: string;
      pubgPcId?: string;
      pubgLiteId?: string;
    }
  ): Promise<TeamMember> {
    return prisma.teamMember.update({
      where: {
        id: memberId,
        teamId // Ensure member belongs to the team
      },
      data: memberData
    });
  }

  async removeTeamMember(teamId: string, memberId: string): Promise<void> {
    // Don't allow removing the leader
    const member = await prisma.teamMember.findUnique({
      where: { id: memberId }
    });

    if (member?.isLeader) {
      throw new Error('Cannot remove team leader');
    }

    await prisma.teamMember.delete({
      where: {
        id: memberId,
        teamId // Ensure member belongs to the team
      }
    });
  }

  async deleteTeam(id: string): Promise<void> {
    console.log(id, "checking id");
    
    // First, check if team exists
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        registrations: true,
        members: true
      }
    });

    if (!team) {
      throw new Error('Team not found');
    }

    // Check if team has active tournament registrations
    const activeRegistrations = team.registrations.filter(reg => 
      reg.paymentStatus === 'VERIFIED' || reg.paymentStatus === 'PENDING'
    );

    if (activeRegistrations.length > 0) {
      throw new Error('Cannot delete team with active tournament registrations. Please withdraw from tournaments first.');
    }
    
    // Use a transaction to ensure all related records are deleted properly
    await prisma.$transaction(async (tx) => {
      // First, delete team positions (if any)
      await tx.teamPosition.deleteMany({
        where: { teamId: id }
      });

      // Delete tournament registrations
      await tx.tournamentRegistration.deleteMany({
        where: { teamId: id }
      });

      // Delete many-to-many relationships with tournaments
      await tx.$executeRaw`DELETE FROM "_TournamentTeams" WHERE "B" = ${id}`;

      // Delete many-to-many relationships with matches
      await tx.$executeRaw`DELETE FROM "_MatchTeams" WHERE "B" = ${id}`;

      // Delete team members
      await tx.teamMember.deleteMany({
        where: { teamId: id }
      });

      // Finally, delete the team itself
      await tx.team.delete({
        where: { id }
      });
    });
  }

  async validateTeamSize(teamId: string, tournamentCategoryId: string): Promise<boolean> {
    const [team, category] = await Promise.all([
      prisma.team.findUnique({
        where: { id: teamId },
        include: { members: true }
      }),
      prisma.tournamentCategory.findUnique({
        where: { id: tournamentCategoryId }
      })
    ]);

    if (!team || !category) {
      throw new Error('Team or tournament category not found');
    }

    const memberCount = team.members.length;
    return memberCount >= category.minTeamSize && memberCount <= category.maxTeamSize;
  }
} 