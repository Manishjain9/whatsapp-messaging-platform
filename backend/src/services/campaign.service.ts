import { PrismaClient, CampaignStatus, RecipientStatus } from '@prisma/client';
import { createError } from '../utils/errors';
import { Queue } from 'bullmq';
import redis from '../config/redis';

const prisma = new PrismaClient();
const campaignDispatchQueue = new Queue('campaign-dispatch', { connection: redis });

export class CampaignService {
  async getAll(page: number = 1, limit: number = 10, userId?: number) {
    const skip = (page - 1) * limit;

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        skip,
        take: limit,
        include: { template: true, catalogue: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.campaign.count(),
    ]);

    return {
      data: campaigns,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async getById(id: number) {
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: { template: true, catalogue: true },
    });

    if (!campaign) {
      throw createError.notFound('Campaign not found');
    }

    return campaign;
  }

  async create(data: any, userId: number) {
    const recipients = await this.getRecipientCustomers(data.recipientType, data.recipientIds);

    return prisma.campaign.create({
      data: {
        name: data.name,
        type: data.type,
        message: data.message,
        templateId: data.templateId,
        catalogueId: data.catalogueId,
        whatsappAccountId: data.whatsappAccountId,
        status: CampaignStatus.DRAFT,
        totalRecipients: recipients.length,
        createdById: userId,
      },
    });
  }

  async send(id: number) {
    const campaign = await this.getById(id);

    if (campaign.status !== CampaignStatus.DRAFT) {
      throw createError.badRequest('Can only send draft campaigns');
    }

    // Create campaign recipients
    const recipients = await prisma.campaignRecipient.findMany({
      where: { campaignId: id },
    });

    if (recipients.length === 0) {
      throw createError.badRequest('Campaign has no recipients');
    }

    // Queue the campaign for dispatch
    await campaignDispatchQueue.add(
      'dispatch',
      { campaignId: id },
      { attempts: 3, backoff: { type: 'exponential', delay: 2000 } }
    );

    return prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.RUNNING,
        startedAt: new Date(),
      },
    });
  }

  async schedule(id: number, scheduledAt: Date) {
    const campaign = await this.getById(id);

    if (campaign.status !== CampaignStatus.DRAFT) {
      throw createError.badRequest('Can only schedule draft campaigns');
    }

    return prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.SCHEDULED,
        scheduledAt,
      },
    });
  }

  async cancel(id: number) {
    const campaign = await this.getById(id);

    if (!([CampaignStatus.SCHEDULED, CampaignStatus.RUNNING] as any[]).includes(campaign.status)) {
      throw createError.badRequest('Can only cancel scheduled or running campaigns');
    }

    return prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.CANCELLED },
    });
  }

  async getStats(id: number) {
    const campaign = await this.getById(id);

    const recipients = await prisma.campaignRecipient.groupBy({
      by: ['status'],
      where: { campaignId: id },
      _count: { status: true },
    });

    return {
      ...campaign,
      stats: recipients.reduce((acc, r) => {
        acc[r.status.toLowerCase()] = r._count.status;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  private async getRecipientCustomers(type: string, ids: number[]): Promise<any[]> {
    if (type === 'customers') {
      return prisma.customer.findMany({
        where: { id: { in: ids } },
      });
    } else if (type === 'groups') {
      const groups = await prisma.group.findMany({
        where: { id: { in: ids } },
        include: { customers: { include: { customer: true } } },
      });
      return groups.flatMap((g) => g.customers.map((cg) => cg.customer));
    }
    return [];
  }
}

export const campaignService = new CampaignService();
