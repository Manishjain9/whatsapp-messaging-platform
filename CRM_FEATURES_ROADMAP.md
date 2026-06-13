# CRM Features Roadmap (Phase 2)

## Overview

This document outlines how to implement advanced CRM features to transform the messaging platform into a lightweight CRM system. All features are designed to enhance lead tracking, engagement analytics, and customer lifecycle management.

## Feature 1: Lead Status Tracking

### Database Changes

**Update Customer Model in `backend/prisma/schema.prisma`**:

```prisma
enum LeadStatus {
  NEW
  CONTACTED
  INTERESTED
  CONVERTED
  LOST
}

model Customer {
  id        Int       @id @default(autoincrement())
  // ... existing fields ...
  
  leadStatus     LeadStatus @default(NEW)
  contactedAt    DateTime?
  interestedAt   DateTime?
  convertedAt    DateTime?
  lostReason     String?
  lastContactedAt DateTime?
  
  statusHistory  LeadStatusHistory[]
  
  @@index([leadStatus])
  @@index([contactedAt])
  @@map("customers")
}

model LeadStatusHistory {
  id        Int       @id @default(autoincrement())
  customerId Int
  customer  Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  oldStatus LeadStatus
  newStatus LeadStatus
  reason    String?
  userId    Int
  user      User      @relation(fields: [userId], references: [id])
  
  changedAt DateTime  @default(now())
  
  @@index([customerId])
  @@map("lead_status_history")
}
```

**Add User relation**:
```prisma
model User {
  // ... existing fields ...
  statusChanges LeadStatusHistory[]
}
```

### Migration

```bash
npx prisma migrate dev --name add_lead_status
```

### Backend Service

**Create `backend/src/services/lead.service.ts`**:

```typescript
export class LeadService {
  async updateLeadStatus(customerId: number, newStatus: LeadStatus, userId: number, reason?: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) throw createError.notFound('Customer not found');

    const updates: any = { leadStatus: newStatus };
    
    if (newStatus === 'CONTACTED') updates.lastContactedAt = new Date();
    if (newStatus === 'INTERESTED') updates.interestedAt = new Date();
    if (newStatus === 'CONVERTED') updates.convertedAt = new Date();
    if (newStatus === 'LOST') updates.lostReason = reason;

    // Update customer
    const updatedCustomer = await prisma.customer.update({
      where: { id: customerId },
      data: updates,
    });

    // Record in history
    await prisma.leadStatusHistory.create({
      data: {
        customerId,
        oldStatus: customer.leadStatus,
        newStatus,
        reason,
        userId,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'LEAD_STATUS_CHANGED',
        resource: 'Customer',
        resourceId: customerId,
        details: JSON.stringify({ oldStatus: customer.leadStatus, newStatus, reason }),
      },
    });

    return updatedCustomer;
  }

  async getStatusHistory(customerId: number) {
    return prisma.leadStatusHistory.findMany({
      where: { customerId },
      include: { user: { select: { name: true, email: true } } },
      orderBy: { changedAt: 'desc' },
    });
  }

  async getLeadsByStatus(status: LeadStatus, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where: { leadStatus: status },
        skip,
        take: limit,
        orderBy: { lastContactedAt: 'desc' },
      }),
      prisma.customer.count({ where: { leadStatus: status } }),
    ]);

    return { data: customers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }
}
```

### Backend Routes

**Add to `backend/src/routes/customer.routes.ts`**:

```typescript
router.patch('/:id/status', validate(updateLeadStatusSchema), asyncHandler(async (req, res) => {
  const lead = await leadService.updateLeadStatus(
    parseInt(req.params.id),
    req.body.status,
    req.user!.id,
    req.body.reason
  );
  res.json({ success: true, data: lead });
}));

router.get('/:id/status-history', asyncHandler(async (req, res) => {
  const history = await leadService.getStatusHistory(parseInt(req.params.id));
  res.json({ success: true, data: history });
}));

router.get('/status/:status', asyncHandler(async (req, res) => {
  const result = await leadService.getLeadsByStatus(
    req.params.status as LeadStatus,
    parseInt(req.query.page as string) || 1,
    parseInt(req.query.limit as string) || 10
  );
  res.json({ success: true, data: result });
}));
```

### Frontend

**Add Lead Status Badge**:
```tsx
function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const colors = {
    NEW: 'default',
    CONTACTED: 'info',
    INTERESTED: 'warning',
    CONVERTED: 'success',
    LOST: 'error',
  };

  return <Chip label={status} color={colors[status]} />;
}
```

**Lead Status Update Dialog**:
```tsx
function UpdateLeadStatusDialog({ customer, open, onClose, onSuccess }: Props) {
  const [newStatus, setNewStatus] = useState(customer.leadStatus);
  const [reason, setReason] = useState('');

  const mutation = useMutation(
    () => customerService.updateLeadStatus(customer.id, newStatus, reason),
    { onSuccess }
  );

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogContent>
        <Select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as LeadStatus)}
          fullWidth
        >
          <MenuItem value="NEW">New</MenuItem>
          <MenuItem value="CONTACTED">Contacted</MenuItem>
          <MenuItem value="INTERESTED">Interested</MenuItem>
          <MenuItem value="CONVERTED">Converted</MenuItem>
          <MenuItem value="LOST">Lost</MenuItem>
        </Select>

        {newStatus === 'LOST' && (
          <TextField
            label="Reason"
            multiline
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            fullWidth
            sx={{ mt: 2 }}
          />
        )}

        <Button onClick={() => mutation.mutate()} fullWidth sx={{ mt: 2 }}>
          Update Status
        </Button>
      </DialogContent>
    </Dialog>
  );
}
```

---

## Feature 2: Click Tracking for Messages

### Database Changes

```prisma
model ClickLog {
  id              Int       @id @default(autoincrement())
  messageLogId    Int
  messageLog      MessageLog @relation(fields: [messageLogId], references: [id], onDelete: Cascade)
  
  customerId      Int
  customer        Customer  @relation(fields: [customerId], references: [id])
  
  url             String?
  deviceInfo      String?   // Browser, Device, OS
  ipAddress       String?
  referrer        String?
  clickedAt       DateTime  @default(now())
  
  @@index([messageLogId])
  @@index([customerId])
  @@index([clickedAt])
  @@map("click_logs")
}

model MessageLog {
  // ... existing fields ...
  clicks      ClickLog[]
  clickCount  Int         @default(0)
  uniqueClicks Int       @default(0)
}

model Customer {
  // ... existing fields ...
  clicks      ClickLog[]
}
```

### URL Shortening Service

**`backend/src/services/url.service.ts`** (using short URL generation):

```typescript
import crypto from 'crypto';

export class URLService {
  async generateTrackingUrl(
    originalUrl: string,
    messageLogId: number,
    customerId: number
  ): Promise<string> {
    const shortCode = crypto.randomBytes(6).toString('hex').substring(0, 8);

    await prisma.urlTracking.create({
      data: {
        shortCode,
        originalUrl,
        messageLogId,
        customerId,
      },
    });

    return `${process.env.APP_URL}/track/${shortCode}`;
  }

  async handleClick(shortCode: string, ipAddress: string, userAgent: string) {
    const tracking = await prisma.urlTracking.findUnique({ where: { shortCode } });

    if (tracking) {
      // Log click
      await prisma.clickLog.create({
        data: {
          messageLogId: tracking.messageLogId,
          customerId: tracking.customerId,
          ipAddress,
          deviceInfo: userAgent,
        },
      });

      // Update counts
      await prisma.messageLog.update({
        where: { id: tracking.messageLogId },
        data: {
          clickCount: { increment: 1 },
        },
      });

      // Redirect
      return tracking.originalUrl;
    }

    return null;
  }
}
```

### Webhook for Automatic Tracking

When sending messages with links, automatically convert them to tracking URLs:

```typescript
async sendMessageWithTracking(customerId: number, message: string, messageLogId: number) {
  let trackedMessage = message;

  // Find URLs in message
  const urlRegex = /https?:\/\/[^\s]+/g;
  const urls = message.match(urlRegex) || [];

  for (const url of urls) {
    const trackingUrl = await urlService.generateTrackingUrl(url, messageLogId, customerId);
    trackedMessage = trackedMessage.replace(url, trackingUrl);
  }

  return trackedMessage;
}
```

---

## Feature 3: Catalogue Download Analytics

**Already partially implemented**, but enhance with:

```prisma
model CatalogueAccessLog {
  id          Int       @id @default(autoincrement())
  catalogueId Int
  catalogue   Catalogue @relation(fields: [catalogueId], references: [id], onDelete: Cascade)
  
  customerId  Int
  customer    Customer  @relation(fields: [customerId], references: [id])
  
  downloadedAt DateTime @default(now())
  deviceInfo  String?
  ipAddress   String?
  
  @@index([catalogueId])
  @@index([customerId])
  @@index([downloadedAt])
  @@map("catalogue_access_logs")
}

model Catalogue {
  // ... existing fields ...
  accessLogs    CatalogueAccessLog[]
  totalViews    Int @default(0)
  uniqueCustomers Int @default(0)
}

model Customer {
  // ... existing fields ...
  catalogueAccess CatalogueAccessLog[]
}
```

### Service

```typescript
async downloadCatalogue(catalogueId: number, customerId: number, ipAddress: string) {
  const catalogue = await prisma.catalogue.findUnique({ where: { id: catalogueId } });

  if (!catalogue) throw createError.notFound('Catalogue not found');

  // Log access
  await prisma.catalogueAccessLog.create({
    data: {
      catalogueId,
      customerId,
      ipAddress,
    },
  });

  // Update counts
  await prisma.catalogue.update({
    where: { id: catalogueId },
    data: { downloadCount: { increment: 1 } },
  });

  return { url: storageProvider.getFileUrl(catalogue.filePath) };
}

async getCatalogueAnalytics(catalogueId: number) {
  const catalogue = await prisma.catalogue.findUnique({
    where: { id: catalogueId },
    include: { accessLogs: true },
  });

  const topCustomers = await prisma.catalogueAccessLog.groupBy({
    by: ['customerId'],
    where: { catalogueId },
    _count: { customerId: true },
    orderBy: { _count: { customerId: 'desc' } },
    take: 10,
  });

  return {
    ...catalogue,
    totalViews: catalogue.accessLogs.length,
    uniqueCustomers: new Set(catalogue.accessLogs.map(l => l.customerId)).size,
    topCustomers,
  };
}
```

---

## Feature 4: Follow-up Reminders

### Database

```prisma
enum ReminderType {
  CALL
  MESSAGE
  EMAIL
  FOLLOW_UP
  MEETING
  TASK
}

enum ReminderStatus {
  PENDING
  COMPLETED
  CANCELLED
  OVERDUE
}

model Reminder {
  id          Int       @id @default(autoincrement())
  customerId  Int
  customer    Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  userId      Int
  user        User      @relation(fields: [userId], references: [id])
  
  title       String
  description String?   @db.LongText
  type        ReminderType
  status      ReminderStatus @default(PENDING)
  
  dueDate     DateTime
  completedAt DateTime?
  
  notifyAt    DateTime? // Notification time (typically 1 hour before)
  isNotified  Boolean   @default(false)
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@index([customerId])
  @@index([userId])
  @@index([dueDate])
  @@index([status])
  @@map("reminders")
}
```

### Service

```typescript
export class ReminderService {
  async createReminder(customerId: number, userId: number, data: any) {
    return prisma.reminder.create({
      data: {
        ...data,
        customerId,
        userId,
        notifyAt: new Date(new Date(data.dueDate).getTime() - 60 * 60 * 1000),
      },
    });
  }

  async getReminders(customerId: number, status?: ReminderStatus) {
    return prisma.reminder.findMany({
      where: { customerId, ...(status && { status }) },
      orderBy: { dueDate: 'asc' },
    });
  }

  async completeReminder(reminderId: number) {
    return prisma.reminder.update({
      where: { id: reminderId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  }

  async getOverdueReminders() {
    return prisma.reminder.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: new Date() },
      },
      include: { customer: true, user: true },
    });
  }

  async getUpcomingReminders(hours = 24) {
    const now = new Date();
    const future = new Date(now.getTime() + hours * 60 * 60 * 1000);

    return prisma.reminder.findMany({
      where: {
        status: 'PENDING',
        notifyAt: { gte: now, lte: future },
        isNotified: false,
      },
      include: { customer: true, user: true },
    });
  }

  async sendReminders() {
    const reminders = await this.getUpcomingReminders();

    for (const reminder of reminders) {
      // Send notification (email, SMS, in-app)
      console.log(`Reminder: ${reminder.title} for ${reminder.customer.name}`);

      await prisma.reminder.update({
        where: { id: reminder.id },
        data: { isNotified: true },
      });
    }
  }
}
```

### Frontend

```tsx
function ReminderDialog({ customerId, open, onClose, onSuccess }: Props) {
  const [reminder, setReminder] = useState({
    title: '',
    description: '',
    type: 'FOLLOW_UP',
    dueDate: new Date(),
  });

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogContent>
        <TextField
          label="Title"
          value={reminder.title}
          onChange={(e) => setReminder({ ...reminder, title: e.target.value })}
          fullWidth
        />
        <TextField
          label="Description"
          multiline
          rows={3}
          value={reminder.description}
          onChange={(e) => setReminder({ ...reminder, description: e.target.value })}
          fullWidth
          sx={{ mt: 2 }}
        />
        <Select
          value={reminder.type}
          onChange={(e) => setReminder({ ...reminder, type: e.target.value })}
          fullWidth
          sx={{ mt: 2 }}
        >
          <MenuItem value="CALL">Call</MenuItem>
          <MenuItem value="MESSAGE">Message</MenuItem>
          <MenuItem value="FOLLOW_UP">Follow-up</MenuItem>
          <MenuItem value="MEETING">Meeting</MenuItem>
        </Select>
        <TextField
          type="datetime-local"
          value={reminder.dueDate.toISOString().slice(0, 16)}
          onChange={(e) => setReminder({ ...reminder, dueDate: new Date(e.target.value) })}
          fullWidth
          sx={{ mt: 2 }}
        />
      </DialogContent>
    </Dialog>
  );
}

function ReminderList({ customerId }: Props) {
  const { data: reminders } = useQuery(['reminders', customerId], () =>
    reminderService.getReminders(customerId)
  );

  return (
    <Box>
      {reminders?.map((reminder) => (
        <Card key={reminder.id} sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h6">{reminder.title}</Typography>
                <Typography variant="caption">
                  {reminder.type} • Due: {new Date(reminder.dueDate).toLocaleDateString()}
                </Typography>
              </Box>
              {reminder.status === 'PENDING' && (
                <Button
                  size="small"
                  onClick={() => reminderService.completeReminder(reminder.id)}
                >
                  Mark Done
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
```

---

## Implementation Timeline

**Week 1**: Lead Status Tracking
- Database & migration
- Backend service & routes
- Frontend UI (status badge, update dialog)

**Week 2**: Click Tracking
- URL shortening service
- Tracking endpoint
- Analytics dashboard

**Week 3**: Catalogue Analytics
- Enhanced database
- Analytics service
- Frontend analytics page

**Week 4**: Reminders
- Database setup
- Service & APIs
- Calendar widget
- Notification system (email/SMS)

---

## CRM Dashboard Widget

**New Dashboard Section**:

```tsx
<Grid container spacing={3}>
  {/* Lead Status Distribution */}
  <Grid item xs={12} md={6}>
    <Card>
      <CardContent>
        <Typography variant="h6">Lead Status Distribution</Typography>
        <PieChart data={leadStatusData} />
      </CardContent>
    </Card>
  </Grid>

  {/* Overdue Reminders */}
  <Grid item xs={12} md={6}>
    <Card>
      <CardContent>
        <Typography variant="h6">Overdue Reminders</Typography>
        {overdueReminders.map((r) => (
          <Alert severity="error" key={r.id}>
            {r.title} - {r.customer.name}
          </Alert>
        ))}
      </CardContent>
    </Card>
  </Grid>

  {/* Top Catalogues */}
  <Grid item xs={12} md={6}>
    <Card>
      <CardContent>
        <Typography variant="h6">Popular Catalogues</Typography>
        <LineChart data={catalogueAccessTrends} />
      </CardContent>
    </Card>
  </Grid>

  {/* Message Click Rate */}
  <Grid item xs={12} md={6}>
    <Card>
      <CardContent>
        <Typography variant="h6">Message Engagement</Typography>
        <BarChart data={messageClickRates} />
      </CardContent>
    </Card>
  </Grid>
</Grid>
```

---

## Reports

### Lead Pipeline Report
```
NEW: 45 customers | AVG days in stage: 5
CONTACTED: 28 customers | AVG days in stage: 3
INTERESTED: 15 customers | AVG days in stage: 8
CONVERTED: 12 customers | Conversion rate: 26.7%
```

### Engagement Report
```
Total Catalogue Downloads: 156
Unique Customers: 45
Avg Downloads per Customer: 3.5
Top Catalogue: "Product Guide" (42 downloads)

Message Clicks: 89
Click Rate: 12.4%
Top Clicked Link: "www.example.com/offer"
```

---

## Summary

These CRM features transform the platform from a messaging tool into a complete customer lifecycle management system. Implement in phases to maintain stability and gather user feedback.
