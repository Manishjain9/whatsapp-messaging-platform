import { PrismaClient } from '@prisma/client';
import { createError } from '../utils/errors';
import { storageProvider } from './storage/local.provider';
import { getPaginationParams, getPaginationMeta } from '../utils/pagination';

const prisma = new PrismaClient();

export class CatalogueService {
  async getAll(page: number = 1, limit: number = 10) {
    const { skip } = getPaginationParams({ page, limit });

    const [catalogues, total] = await Promise.all([
      prisma.catalogue.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.catalogue.count(),
    ]);

    return {
      data: catalogues,
      pagination: getPaginationMeta(total, limit, page),
    };
  }

  async getById(id: number) {
    const catalogue = await prisma.catalogue.findUnique({
      where: { id },
    });

    if (!catalogue) {
      throw createError.notFound('Catalogue not found');
    }

    return catalogue;
  }

  async create(file: Express.Multer.File, data: any, userId: number) {
    if (!file) {
      throw createError.badRequest('PDF file is required');
    }

    const filePath = await storageProvider.uploadFile(file, 'catalogues');

    return prisma.catalogue.create({
      data: {
        title: data.title,
        description: data.description,
        filename: file.originalname,
        filePath,
        fileSize: file.size,
        mimeType: file.mimetype,
        createdById: userId,
      },
    });
  }

  async delete(id: number) {
    const catalogue = await this.getById(id);
    await storageProvider.deleteFile(catalogue.filePath);
    return prisma.catalogue.delete({
      where: { id },
    });
  }

  async incrementDownloadCount(id: number) {
    const catalogue = await this.getById(id);
    return prisma.catalogue.update({
      where: { id },
      data: { downloadCount: catalogue.downloadCount + 1 },
    });
  }

  async getDownloadUrl(id: number): Promise<string> {
    const catalogue = await this.getById(id);
    await this.incrementDownloadCount(id);
    return storageProvider.getFileUrl(catalogue.filePath);
  }
}

export const catalogueService = new CatalogueService();
