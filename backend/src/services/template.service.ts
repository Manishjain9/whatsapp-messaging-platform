import { PrismaClient } from '@prisma/client';
import { createError } from '../utils/errors';

const prisma = new PrismaClient();

export class TemplateService {
  async getAll(userId?: number) {
    return prisma.messageTemplate.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: number) {
    const template = await prisma.messageTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw createError.notFound('Template not found');
    }

    return template;
  }

  async create(data: any, userId: number) {
    return prisma.messageTemplate.create({
      data: {
        ...data,
        variables: JSON.stringify(data.variables || []),
        createdById: userId,
      },
    });
  }

  async update(id: number, data: any) {
    await this.getById(id);
    return prisma.messageTemplate.update({
      where: { id },
      data: {
        ...data,
        variables: data.variables ? JSON.stringify(data.variables) : undefined,
      },
    });
  }

  async delete(id: number) {
    await this.getById(id);
    return prisma.messageTemplate.delete({
      where: { id },
    });
  }

  async previewTemplate(templateBody: string, variables: Record<string, string>): Promise<string> {
    let preview = templateBody;
    for (const [key, value] of Object.entries(variables)) {
      preview = preview.replace(`{{${key}}}`, value);
    }
    return preview;
  }
}

export const templateService = new TemplateService();
