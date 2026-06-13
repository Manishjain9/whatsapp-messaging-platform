import { z } from 'zod';

export const createCampaignSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  type: z.enum(['WHATSAPP_TEXT', 'WHATSAPP_TEMPLATE', 'CATALOGUE']),
  message: z.string().optional(),
  templateId: z.number().int().optional(),
  catalogueId: z.number().int().optional(),
  whatsappAccountId: z.number().int().min(1, 'WhatsApp account is required'),
  recipientType: z.enum(['customers', 'groups']),
  recipientIds: z.array(z.number().int()).min(1, 'At least one recipient is required'),
}).refine((data) => {
  if (data.type === 'WHATSAPP_TEXT' && !data.message) return false;
  if (data.type === 'WHATSAPP_TEMPLATE' && !data.templateId) return false;
  if (data.type === 'CATALOGUE' && !data.catalogueId) return false;
  return true;
}, {
  message: 'Invalid campaign configuration for selected type',
});

export const updateCampaignSchema = z.object({
  name: z.string().optional(),
  message: z.string().optional(),
});

export const sendCampaignSchema = z.object({
  scheduledAt: z.string().datetime().optional(),
});

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type SendCampaignInput = z.infer<typeof sendCampaignSchema>;
