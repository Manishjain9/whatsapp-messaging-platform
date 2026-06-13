# Quick Start Guide — 5 Minutes to Running

## 1. Database Setup

```bash
# Create MySQL database
mysql -u root -p
> CREATE DATABASE whatsapp_messaging;
> exit;

# Initialize Prisma
cd backend
npx prisma migrate dev --name init
```

## 2. Environment Variables

**Create `backend/.env`**:
```env
DATABASE_URL="mysql://root:@localhost:3306/whatsapp_messaging"
PORT=4000
JWT_SECRET=your-super-secret-key-min-32-chars-long
NODE_ENV=development
REDIS_URL=redis://localhost:6379
WHATSAPP_PHONE_NUMBER_ID=your_phone_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_id
WHATSAPP_VERIFY_TOKEN=verify_token_any_string
WHATSAPP_APP_SECRET=your_app_secret
CORS_ORIGIN=http://localhost:3000
```

## 3. Start Services

**Terminal 1 — Backend**:
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:4000
```

**Terminal 2 — Frontend**:
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 — Redis** (if not running):
```bash
redis-server
```

## 4. Create Admin User

**Option A: Direct SQL**
```sql
USE whatsapp_messaging;
INSERT INTO users (name, email, password, role, isActive, createdAt, updatedAt)
VALUES ('Admin', 'admin@example.com', '$2a$10$N9qo8uLOickgxUgJdJUuE...', 'ADMIN', 1, NOW(), NOW());
```

**Option B: Use bcrypt online** (for test only)
- Go to https://bcrypt-generator.com/
- Hash password "password123" with salt 10
- Use the hash in the SQL above

## 5. Test Login

Navigate to `http://localhost:5173/login`

Login with:
```
Email: admin@example.com
Password: password123
```

## 6. Test First Customer

```bash
# Get token from login response
TOKEN="your_jwt_token"

# Create customer
curl -X POST http://localhost:4000/api/customers \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "mobile": "919876543210",
    "company": "ABC Corp",
    "city": "Mumbai",
    "category": "VIP"
  }'
```

## 7. Check Health

```bash
curl http://localhost:4000/api/health
# Should return: {"status":"ok","timestamp":"..."}
```

## What's Working Now ✅

- ✅ User authentication (JWT)
- ✅ Customer CRUD + CSV import/export
- ✅ Customer groups
- ✅ Message templates
- ✅ PDF catalogue uploads
- ✅ Campaign creation & scheduling
- ✅ WhatsApp Cloud API integration (ready to connect)
- ✅ Message history & delivery tracking
- ✅ Dashboard with stats
- ✅ RBAC (Admin, Manager, Agent roles)
- ✅ Rate limiting & security headers
- ✅ Complete API documentation

## What to Build Next 🔨

1. **Frontend UI Pages** — See `FRONTEND_BUILD_GUIDE.md`
   - Customer management table/forms
   - Campaign wizard
   - Catalogue uploader
   - Message template editor

2. **WhatsApp Connection** — See `SETUP_GUIDE.md`
   - Get Meta Business Account
   - Create app & webhooks
   - Configure credentials in `.env`

3. **CRM Features** — See `CRM_FEATURES_ROADMAP.md`
   - Lead status tracking
   - Click tracking
   - Reminder system
   - Analytics dashboard

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Cannot find module" | `npm install` in that directory |
| "Port 4000 already in use" | `lsof -ti:4000 \| xargs kill -9` |
| "Cannot connect to MySQL" | Check `DATABASE_URL`, ensure MySQL is running |
| "Cannot connect to Redis" | Start Redis: `redis-server` |
| CORS errors | Check `CORS_ORIGIN` in `.env` |
| JWT errors | Verify token format: `Bearer <token>` |

## Architecture Overview

```
                    ┌─────────────┐
                    │   React     │
                    │   Frontend  │
                    │ :3000/5173  │
                    └──────┬──────┘
                           │
                    HTTP/REST API
                           │
                    ┌──────▼──────┐
                    │   Express   │
                    │   Backend   │
                    │   :4000     │
                    └──────┬──────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
    ┌────▼────┐       ┌────▼────┐       ┌───▼────┐
    │  MySQL  │       │  Redis  │       │ Meta   │
    │Database │       │ (BullMQ)│       │ WhatsApp
    └─────────┘       └─────────┘       └────────┘
```

## File Locations

| Item | Path |
|------|------|
| Backend code | `backend/src/` |
| Database schema | `backend/prisma/schema.prisma` |
| Frontend code | `frontend/src/` |
| API routes | `backend/src/routes/` |
| Services | `backend/src/services/` |
| Config | `backend/.env` |
| Docs | `*.md` files in root |

## Next: Complete the Frontend

The heavy lifting (backend, database, API, security) is done. Next step is building the React components. Start here:

1. Read `FRONTEND_BUILD_GUIDE.md`
2. Build `Customers` page with table & forms
3. Build `Campaigns` page with wizard
4. Add remaining pages

Each page takes ~2-4 hours depending on complexity.

## Deploy to Production

When ready, see deployment section in `SETUP_GUIDE.md` for:
- Docker setup
- PM2 process manager
- Nginx reverse proxy
- SSL/HTTPS
- Database backups

---

**Status**: MVP Backend Complete, Frontend Started, Ready for Integration

**Estimated frontend completion**: 5-7 days with one developer
