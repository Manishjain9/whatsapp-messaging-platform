import crypto from 'crypto';
import { PrismaClient, MessageStatus, RecipientStatus } from '@prisma/client';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { createError } from '../../utils/errors';

const prisma = new PrismaClient();

export class WhatsAppWebhookHandler {
  verifyWebhookSignature(body: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', env.WHATSAPP_APP_SECRET)
      .update(body)
      .digest('hex');

    return signature === expectedSignature;
  }

  async handleWebhook(payload: any): Promise<void> {
    try {
      const entry = payload.entry?.[0];
      const changes = entry?.changes?.[0];
      const data = changes?.value;

      if (!data) {
        logger.warn('Invalid webhook payload structure');
        return;
      }

      // Handle message status updates
      if (data.statuses) {
        for (const status of data.statuses) {
          await this.handleStatusUpdate(status);
        }
      }

      // Handle incoming messages
      if (data.messages) {
        for (const message of data.messages) {
          await this.handleIncomingMessage(message, data.contacts?.[0]);
        }
      }
    } catch (error) {
      logger.error('Webhook processing error:', error);
    }
  }

  private async handleStatusUpdate(statusData: any): Promise<void> {
    const { id: messageId, status, timestamp, errors } = statusData;

    let statusEnum: MessageStatus;
    switch (status) {
      case 'sent':
        statusEnum = MessageStatus.SENT;
        break;
      case 'delivered':
        statusEnum = MessageStatus.DELIVERED;
        break;
      case 'read':
        statusEnum = MessageStatus.READ;
        break;
      case 'failed':
        statusEnum = MessageStatus.FAILED;
        break;
      default:
        return;
    }

    // Update message log
    const messageLog = await prisma.messageLog.findUnique({
      where: { whatsappMessageId: messageId },
    });

    if (messageLog) {
      await prisma.messageLog.update({
        where: { id: messageLog.id },
        data: {
          status: statusEnum,
          ...(status === 'sent' && { sentAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'delivered' && { deliveredAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'read' && { readAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'failed' && {
            failedAt: new Date(parseInt(timestamp) * 1000),
            failReason: errors?.[0]?.message || 'Unknown error',
          }),
        },
      });
    }

    // Update campaign recipient status
    const recipient = await prisma.campaignRecipient.findUnique({
      where: { whatsappMessageId: messageId },
    });

    if (recipient) {
      let recipientStatus: RecipientStatus;
      switch (status) {
        case 'sent':
          recipientStatus = RecipientStatus.SENT;
          break;
        case 'delivered':
          recipientStatus = RecipientStatus.DELIVERED;
          break;
        case 'read':
          recipientStatus = RecipientStatus.READ;
          break;
        case 'failed':
          recipientStatus = RecipientStatus.FAILED;
          break;
        default:
          return;
      }

      await prisma.campaignRecipient.update({
        where: { id: recipient.id },
        data: {
          status: recipientStatus,
          ...(status === 'sent' && { sentAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'delivered' && { deliveredAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'read' && { readAt: new Date(parseInt(timestamp) * 1000) }),
          ...(status === 'failed' && {
            failedAt: new Date(parseInt(timestamp) * 1000),
            failReason: errors?.[0]?.message || 'Unknown error',
          }),
        },
      });

      // Update campaign stats
      const campaign = await prisma.campaign.findUnique({
        where: { id: recipient.campaignId },
      });

      if (campaign && (status === 'delivered' || status === 'failed' || status === 'sent')) {
        const updates: any = {};
        if (status === 'sent') updates.sentCount = campaign.sentCount + 1;
        if (status === 'delivered') updates.deliveredCount = campaign.deliveredCount + 1;
        if (status === 'failed') updates.failedCount = campaign.failedCount + 1;

        await prisma.campaign.update({
          where: { id: campaign.id },
          data: updates,
        });
      }
    }

    logger.info(`Message ${messageId} status updated to ${status}`);
  }

  private async handleIncomingMessage(messageData: any, contactData: any): Promise<void> {
    const { id: messageId, from, timestamp, type, text } = messageData;
    const senderName = contactData?.name || from;

    // Find customer by phone number
    const customer = await prisma.customer.findUnique({
      where: { mobile: from },
    });

    if (!customer) {
      logger.warn(`Incoming message from unknown customer: ${from}`);
      return;
    }

    // Create inbound message log
    await prisma.messageLog.create({
      data: {
        customerId: customer.id,
        whatsappAccountId: 1,
        direction: 'INBOUND',
        type: type === 'text' ? 'TEXT' : type.toUpperCase(),
        content: text?.body || '',
        status: MessageStatus.DELIVERED,
        whatsappMessageId: messageId,
        deliveredAt: new Date(parseInt(timestamp) * 1000),
      },
    });

    logger.info(`Inbound message from ${customer.name} (${from})`);
  }
}

export const webhookHandler = new WhatsAppWebhookHandler();
