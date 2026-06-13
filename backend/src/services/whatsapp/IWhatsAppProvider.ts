export interface SendTextMessageInput {
  to: string;
  body: string;
}

export interface SendTemplateMessageInput {
  to: string;
  templateName: string;
  language?: string;
  parameters?: Array<{ type: string; text?: string }>;
}

export interface SendDocumentMessageInput {
  to: string;
  documentUrl: string;
  filename?: string;
  caption?: string;
}

export interface SubmitTemplateInput {
  name: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  language: string;
  body: string;
}

export interface IWhatsAppProvider {
  sendTextMessage(input: SendTextMessageInput): Promise<{ messageId: string }>;
  sendTemplateMessage(input: SendTemplateMessageInput): Promise<{ messageId: string }>;
  sendDocumentMessage(input: SendDocumentMessageInput): Promise<{ messageId: string }>;
  submitTemplate(input: SubmitTemplateInput): Promise<{ templateId: string }>;
  getTemplateStatus(templateId: string): Promise<{ status: string }>;
}
