import { z } from 'zod';

export const createCatalogueSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
});

export const updateCatalogueSchema = createCatalogueSchema.partial();

export type CreateCatalogueInput = z.infer<typeof createCatalogueSchema>;
export type UpdateCatalogueInput = z.infer<typeof updateCatalogueSchema>;
