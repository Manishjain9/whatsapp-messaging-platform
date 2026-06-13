import { PrismaClient } from '@prisma/client';
import { createError } from '../utils/errors';

const prisma = new PrismaClient();

export class GroupService {
  async getAll(userId?: number) {
    return prisma.group.findMany({
      include: {
        customers: { include: { customer: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: number) {
    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        customers: { include: { customer: true } },
      },
    });

    if (!group) {
      throw createError.notFound('Group not found');
    }

    return group;
  }

  async create(data: any, userId: number) {
    return prisma.group.create({
      data: {
        ...data,
        createdById: userId,
      },
      include: {
        customers: { include: { customer: true } },
      },
    });
  }

  async update(id: number, data: any) {
    await this.getById(id);
    return prisma.group.update({
      where: { id },
      data,
      include: {
        customers: { include: { customer: true } },
      },
    });
  }

  async delete(id: number) {
    await this.getById(id);
    return prisma.group.delete({
      where: { id },
    });
  }

  async addCustomers(id: number, customerIds: number[]) {
    await this.getById(id);

    const existing = await prisma.customerGroup.findMany({
      where: { groupId: id },
      select: { customerId: true },
    });

    const existingIds = existing.map((e) => e.customerId);
    const newIds = customerIds.filter((id) => !existingIds.includes(id));

    if (newIds.length > 0) {
      await prisma.customerGroup.createMany({
        data: newIds.map((customerId) => ({
          customerId,
          groupId: id,
        })),
      });
    }

    return this.getById(id);
  }

  async removeCustomer(groupId: number, customerId: number) {
    await this.getById(groupId);

    await prisma.customerGroup.delete({
      where: { customerId_groupId: { customerId, groupId } },
    });

    return this.getById(groupId);
  }
}

export const groupService = new GroupService();
