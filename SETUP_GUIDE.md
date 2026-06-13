# Customer Messaging & Catalogue Distribution Platform — Setup Guide

## Overview

This is a production-ready WhatsApp messaging and catalogue distribution platform built with:
- **Backend**: Node.js + Express + Prisma + MySQL + BullMQ
- **Frontend**: React + MUI + TypeScript + Vite
- **Integration**: Meta WhatsApp Cloud API
- **Real-time**: WebSockets & BullMQ queues

## MVP Complete ✅

### Implemented Features

#### Core Modules
1. **Authentication** — JWT-based login/register with role-based access control (ADMIN, MANAGER, AGENT)
2. **Customer Management** — CRUD operations, CSV/Excel import, export functionality
3. **Customer Groups** — Create groups (Dealers, Distributors, Retailers, etc.), assign/unassign customers
4. **Message Templates** — Create templates with variable support ({{name}}, {{company}}, {{city}})
5. **PDF Catalogues** — Upload, version management, download tracking
6. **WhatsApp Integration** — Meta Cloud API for text messages, template messages, document sharing
7. **Campaigns** — Create, schedule, send bulk messages to customers/groups
8. **Message History** — Track all inbound/outbound messages per customer
9. **Dashboard** — Real-time analytics (total customers, campaigns, messages, failed messages)
10. **Webhook Handling** — Receive delivery status updates from Meta

#### Technical Features
- Rate limiting on sensitive endpoints
- RBAC middleware with role-based permissions
- Zod validation for all inputs
- Error handling with proper HTTP status codes
- Pagination for list endpoints
- CORS configured
- Logging with Winston
- Local file storage (S3 ready)
- Multer for file uploads

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- Redis 6.0+
- Meta Business Account with WhatsApp Cloud API access

### Environment Setup

#### Backend

1. **Create MySQL Database**
```bash
mysql -u root -p
CREATE DATABASE whatsapp_messaging;
exit;
```

2. **Configure .env**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```
DATABASE_URL="mysql://root:password@localhost:3306/whatsapp_messaging"
PORT=4000
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_VERIFY_TOKEN=your_verify_token
WHATSAPP_APP_SECRET=your_app_secret
REDIS_URL=redis://localhost:6379
```

3. **Setup Database**
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma generate
```

4. **Start Backend**
```bash
npm run dev
# Server runs on http://localhost:4000
```

#### Frontend

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Start Dev Server**
```bash
npm run dev
# Frontend runs on http://localhost:5173
```

## API Documentation

### Authentication
```
POST /api/auth/login
POST /api/auth/register
GET /api/auth/me
```

### Customers
```
GET /api/customers (paginated, searchable)
GET /api/customers/:id
POST /api/customers
PUT /api/customers/:id
DELETE /api/customers/:id
POST /api/customers/import (CSV/Excel)
GET /api/customers/export (CSV download)
```

### Groups
```
GET /api/groups
GET /api/groups/:id
POST /api/groups
PUT /api/groups/:id
DELETE /api/groups/:id
POST /api/groups/:id/customers (add multiple)
DELETE /api/groups/:id/customers/:customerId (remove)
```

### Templates
```
GET /api/templates
GET /api/templates/:id
POST /api/templates
PUT /api/templates/:id
DELETE /api/templates/:id
```

### Catalogues
```
GET /api/catalogues (paginated)
GET /api/catalogues/:id
POST /api/catalogues (PDF upload)
DELETE /api/catalogues/:id
GET /api/catalogues/:id/download (increment counter)
```

### Campaigns
```
GET /api/campaigns (paginated)
GET /api/campaigns/:id
POST /api/campaigns (DRAFT)
POST /api/campaigns/:id/send (send immediately)
POST /api/campaigns/:id/schedule (schedule)
POST /api/campaigns/:id/cancel
GET /api/campaigns/:id/stats
```

### Messages
```
GET /api/messages/history?customerId=1
POST /api/messages/send
POST /api/messages/:id/retry
```

### WhatsApp
```
GET /api/whatsapp/webhook (verification)
POST /api/whatsapp/webhook (status updates)
```

### Dashboard
```
GET /api/dashboard/stats
```

## WhatsApp Integration Steps

1. **Create Meta Business Account**
   - Go to developers.facebook.com
   - Create a Business App
   - Add WhatsApp product

2. **Get Credentials**
   - Phone Number ID: From WhatsApp > API Setup
   - Access Token: System User token with whatsapp_business_messaging permission
   - Business Account ID: From Settings
   - Verify Token: Create your own (any string)
   - App Secret: From App Settings

3. **Submit Message Templates** (via API or Meta's UI)
   - Templates are required for bulk marketing messages
   - Must be approved by Meta (24-72 hours)
   - Available categories: MARKETING, UTILITY, AUTHENTICATION

4. **Configure Webhook**
   - Set webhook URL in Meta Dashboard: `https://your-domain.com/api/whatsapp/webhook`
   - Verify token matches your .env
   - Subscribe to: messages, message_status

## Database Schema

### Key Models
- **User** — Authentication & authorization
- **WhatsAppAccount** — Multiple WA accounts support
- **Customer** — Contact information with mobile, email, category
- **Group** — Customer segments (Dealers, Distributors, etc.)
- **MessageTemplate** — Reusable message templates with variables
- **Catalogue** — PDF storage with version tracking
- **Campaign** — Bulk message campaigns with status tracking
- **CampaignRecipient** — Per-recipient delivery status
- **MessageLog** — Complete message history (inbound/outbound)
- **AuditLog** — Activity tracking for compliance

See `backend/prisma/schema.prisma` for complete schema with indexes.

## Testing Workflow

### Create Admin User (Manual)
```sql
USE whatsapp_messaging;
INSERT INTO users (name, email, password, role, isActive, createdAt, updatedAt) 
VALUES ('Admin User', 'admin@example.com', '$2a$10/...hashedpassword...', 'ADMIN', true, NOW(), NOW());
```

### Test Endpoints
```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Create customer
curl -X POST http://localhost:4000/api/customers \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","mobile":"9876543210","company":"ABC Corp","city":"Mumbai"}'

# Create group
curl -X POST http://localhost:4000/api/groups \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Premium Dealers","type":"DEALERS"}'
```

## CRM Feature Roadmap (Phase 2)

These features will be added to transform this into a lightweight CRM:

### 1. **Lead Status Tracking**
- Add `leadStatus` enum to Customer: New → Contacted → Interested → Converted
- Add status change history tracking
- Filter customers by status
- Status update triggers in campaigns

### 2. **Click Tracking**
- Add `ClickLog` model: messageId, customerId, timestamp, deviceInfo
- Shorten URLs with click tracking (bit.ly/short.link integration)
- Track which customers click catalogue links
- Analytics: Most clicked messages/catalogues

### 3. **Catalogue Download Analytics**
- Already have `downloadCount` on Catalogue
- Add `CatalogueAccessLog`: catalogueId, customerId, timestamp, deviceInfo
- Per-customer download history
- Engagement analytics by catalogue

### 4. **Follow-up Reminders**
- Add `Reminder` model: customerId, dueDate, notes, type (call/message/task)
- Calendar view of reminders
- Automatic reminder notifications
- Mark as completed

### 5. **Activity Timeline**
- Already have `AuditLog`
- Extend with: messages sent, catalogues opened, status changes, reminders
- Per-customer activity feed
- Timeline view on customer detail page

## Deployment Checklist

- [ ] Setup MySQL on production server
- [ ] Setup Redis for BullMQ
- [ ] Configure .env with production secrets
- [ ] Setup HTTPS with SSL certificate
- [ ] Create logs directory: `mkdir -p logs`
- [ ] Install PM2: `npm i -g pm2`
- [ ] Start with PM2: `pm2 start dist/server.js --name "wa-backend"`
- [ ] Configure reverse proxy (Nginx)
- [ ] Setup database backups
- [ ] Configure WhatsApp webhook to production URL
- [ ] Test end-to-end with real WhatsApp account

## Troubleshooting

### Database Connection
```bash
mysql -u root -p whatsapp_messaging
SHOW TABLES;
```

### Redis Connection
```bash
redis-cli ping
# Should return PONG
```

### WhatsApp Webhook Issues
- Verify WEBHOOK_VERIFY_TOKEN matches Meta Dashboard
- Check WHATSAPP_APP_SECRET for HMAC verification
- Monitor logs for webhook errors

### Message Not Sending
- Verify WhatsApp template is APPROVED status
- Check customer mobile number format (should be 91XXXXXXXXXX for India)
- Verify access token is valid
- Check rate limits: Tier 1 = 1000 messages/day

## Support & Maintenance

- Monitor logs: `tail -f logs/error.log`
- Check campaign queue: Redis dashboard or `bull-board` UI
- Database optimization: Run migrations regularly
- Update dependencies: `npm update` quarterly

---

**Built with ❤️ for WhatsApp Business Integration**
