import { PrismaClient, MessageStatus } from '@prisma/client';
import { createError } from '../utils/errors';
import { createWhatsAppProvider } from './whatsapp/cloudApi.provider';

const prisma = new PrismaClient();

export class MessageService {
  async getHistoryForCustomer(customerId: number, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.messageLog.findMany({
        where: { customerId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.messageLog.count({ where: { customerId } }),
    ]);

    return {
      data: messages,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async sendDirectMessage(customerId: number, content: string, whatsappAccountId: number) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw createError.notFound('Customer not found');
    }

    const account = await prisma.whatsAppAccount.findUnique({ where: { id: whatsappAccountId } });
    if (!account) {
      throw createError.notFound('WhatsApp account not found');
    }

    const provider = createWhatsAppProvider(account.phoneNumberId, account.accessToken);

    try {
      const result = await provider.sendTextMessage({
        to: customer.mobile,
        body: content,
      });

      const messageLog = await prisma.messageLog.create({
        data: {
          customerId,
          whatsappAccountId,
          direction: 'OUTBOUND',
          type: 'TEXT',
          content,
          status: MessageStatus.SENT,
          whatsappMessageId: result.messageId,
          sentAt: new Date(),
        },
      });

      return messageLog;
    } catch (error) {
      throw createError.internal('Failed to send message');
    }
  }

  async retryFailedMessage(messageLogId: number) {
    const messageLog = await prisma.messageLog.findUnique({ where: { id: messageLogId } });
    if (!messageLog || messageLog.status !== MessageStatus.FAILED) {
      throw createError.badRequest('Message not found or not failed');
    }

    const customer = await prisma.customer.findUnique({ where: { id: messageLog.customerId } });
    const account = await prisma.whatsAppAccount.findUnique({ where: { id: messageLog.whatsappAccountId } });

    if (!customer || !account) {
      throw createError.notFound('Customer or account not found');
    }

    const provider = createWhatsAppProvider(account.phoneNumberId, account.accessToken);

    try {
      const result = await provider.sendTextMessage({
        to: customer.mobile,
        body: messageLog.content || '',
      });

      return prisma.messageLog.update({
        where: { id: messageLogId },
        data: {
          status: MessageStatus.SENT,
          whatsappMessageId: result.messageId,
          sentAt: new Date(),
          failReason: null,
        },
      });
    } catch (error) {
      throw createError.internal('Failed to retry message');
    }
  }
}

export const messageService = new MessageService();
