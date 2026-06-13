import axios from 'axios';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { createError } from '../../utils/errors';
import {
  IWhatsAppProvider,
  SendTextMessageInput,
  SendTemplateMessageInput,
  SendDocumentMessageInput,
  SubmitTemplateInput,
} from './IWhatsAppProvider';

export class MetaCloudAPIProvider implements IWhatsAppProvider {
  private phoneNumberId: string;
  private accessToken: string;
  private apiVersion: string;
  private baseUrl: string;

  constructor(phoneNumberId: string, accessToken: string) {
    this.phoneNumberId = phoneNumberId;
    this.accessToken = accessToken;
    this.apiVersion = env.WHATSAPP_API_VERSION;
    this.baseUrl = `https://graph.facebook.com/${this.apiVersion}`;
  }

  async sendTextMessage(input: SendTextMessageInput): Promise<{ messageId: string }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: input.to,
          type: 'text',
          text: { body: input.body },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { messageId: response.data.messages[0].id };
    } catch (error) {
      logger.error('WhatsApp API error:', error);
      throw createError.internal('Failed to send WhatsApp message');
    }
  }

  async sendTemplateMessage(input: SendTemplateMessageInput): Promise<{ messageId: string }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: input.to,
          type: 'template',
          template: {
            name: input.templateName,
            language: {
              code: input.language || 'en',
            },
            components: input.parameters
              ? [
                  {
                    type: 'body',
                    parameters: input.parameters,
                  },
                ]
              : undefined,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { messageId: response.data.messages[0].id };
    } catch (error) {
      logger.error('WhatsApp API error:', error);
      throw createError.internal('Failed to send WhatsApp template message');
    }
  }

  async sendDocumentMessage(input: SendDocumentMessageInput): Promise<{ messageId: string }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: input.to,
          type: 'document',
          document: {
            link: input.documentUrl,
            filename: input.filename,
            caption: input.caption,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { messageId: response.data.messages[0].id };
    } catch (error) {
      logger.error('WhatsApp API error:', error);
      throw createError.internal('Failed to send WhatsApp document');
    }
  }

  async submitTemplate(input: SubmitTemplateInput): Promise<{ templateId: string }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${env.WHATSAPP_BUSINESS_ACCOUNT_ID}/message_templates`,
        {
          name: input.name,
          category: input.category,
          language: input.language,
          components: [
            {
              type: 'BODY',
              text: input.body,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return { templateId: response.data.id };
    } catch (error) {
      logger.error('WhatsApp API error:', error);
      throw createError.internal('Failed to submit template to WhatsApp');
    }
  }

  async getTemplateStatus(templateId: string): Promise<{ status: string }> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${templateId}`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      return { status: response.data.status };
    } catch (error) {
      logger.error('WhatsApp API error:', error);
      throw createError.internal('Failed to get template status');
    }
  }
}

export const createWhatsAppProvider = (phoneNumberId: string, accessToken: string) => {
  return new MetaCloudAPIProvider(phoneNumberId, accessToken);
};
