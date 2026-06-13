import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  type: z.enum(['DEALERS', 'DISTRIBUTORS', 'RETAILERS', 'EXISTING_CLIENTS', 'PROSPECTS', 'CUSTOM']),
});

export const updateGroupSchema = createGroupSchema.partial();

export const addCustomersToGroupSchema = z.object({
  customerIds: z.array(z.number().int()).min(1, 'At least one customer is required'),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type AddCustomersInput = z.infer<typeof addCustomersToGroupSchema>;
