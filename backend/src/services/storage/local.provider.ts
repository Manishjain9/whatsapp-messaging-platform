import fs from 'fs/promises';
import path from 'path';
import { IStorageProvider } from './IStorageProvider';
import { env } from '../../config/env';

export class LocalStorageProvider implements IStorageProvider {
  private basePath = env.STORAGE_PATH;

  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    const filePath = path.join(folder, file.filename);
    return filePath;
  }

  async deleteFile(filePath: string): Promise<void> {
    const fullPath = path.join(this.basePath, filePath);
    try {
      await fs.unlink(fullPath);
    } catch (error) {
      if ((error as any).code !== 'ENOENT') {
        throw error;
      }
    }
  }

  getFileUrl(filePath: string): string {
    return `/files/${filePath}`;
  }

  async fileExists(filePath: string): Promise<boolean> {
    const fullPath = path.join(this.basePath, filePath);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}

export const storageProvider = new LocalStorageProvider();
