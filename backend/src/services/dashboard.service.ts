import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DashboardService {
  async getStats() {
    const [totalCustomers, totalCampaigns, totalMessages, failedMessages] = await Promise.all([
      prisma.customer.count(),
      prisma.campaign.count(),
      prisma.messageLog.count(),
      prisma.messageLog.count({ where: { status: 'FAILED' } }),
    ]);

    const recentCampaigns = await prisma.campaign.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { template: true, catalogue: true },
    });

    const recentMessages = await prisma.messageLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    });

    return {
      stats: {
        totalCustomers,
        totalCampaigns,
        totalMessages,
        failedMessages,
      },
      recentCampaigns,
      recentMessages,
    };
  }
}

export const dashboardService = new DashboardService();
