import { PrismaClient, TournamentCategory } from '@prisma/client';

const prisma = new PrismaClient();

export class TournamentCategoryService {
  async createCategory(data: {
    name: string;
    description?: string;
    maxTeamSize: number;
    minTeamSize: number;
  }): Promise<TournamentCategory> {
    return prisma.tournamentCategory.create({
      data
    });
  }

  async getCategoryById(id: string): Promise<TournamentCategory | null> {
    return prisma.tournamentCategory.findUnique({
      where: { id },
      include: {
        tournaments: {
          where: {
            endDate: {
              gt: new Date()
            }
          }
        }
      }
    });
  }

  async getAllCategories(): Promise<TournamentCategory[]> {
    return prisma.tournamentCategory.findMany({
      include: {
        tournaments: {
          where: {
            endDate: {
              gt: new Date()
            }
          }
        }
      }
    });
  }

  async updateCategory(
    id: string,
    data: {
      name?: string;
      description?: string;
      maxTeamSize?: number;
      minTeamSize?: number;
    }
  ): Promise<TournamentCategory> {
    return prisma.tournamentCategory.update({
      where: { id },
      data
    });
  }

  async deleteCategory(id: string): Promise<void> {
    // Check if category has any tournaments
    const category = await prisma.tournamentCategory.findUnique({
      where: { id },
      include: {
        tournaments: true
      }
    });

    if (category?.tournaments.length) {
      throw new Error('Cannot delete category with existing tournaments');
    }

    await prisma.tournamentCategory.delete({
      where: { id }
    });
  }
} 