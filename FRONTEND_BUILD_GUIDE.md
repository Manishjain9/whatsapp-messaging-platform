# Frontend Build Guide

## Overview

The frontend framework is set up with React, Material-UI (MUI), TypeScript, and React Query. API services and Zustand stores are configured. This guide explains how to build out the remaining pages and components.

## Project Structure

```
src/
├── pages/           # Page components (routed)
│   ├── Login.tsx    ✅ (complete)
│   ├── Dashboard.tsx ✅ (complete stub)
│   ├── Customers.tsx (needs build-out)
│   ├── Groups.tsx
│   ├── Templates.tsx
│   ├── Campaigns.tsx
│   └── Catalogues.tsx
├── components/      # Reusable UI components
│   ├── ui/          (tables, forms, dialogs, etc.)
│   ├── layout/      (AppShell, Sidebar, Header)
│   └── domain/      (CustomerForm, TemplateEditor, etc.)
├── services/        # API integrations ✅ (complete)
├── store/           # Zustand stores ✅ (complete)
├── hooks/           # Custom React hooks
├── types/           # TypeScript types
└── utils/           # Helper functions
```

## Building Each Page

### 1. Customers Page

**Location**: `src/pages/Customers.tsx`

**Features to implement**:
- List customers with pagination, search, filters
- Create/edit customer modal form
- Bulk CSV import
- Export as CSV
- Delete customer

**Key components needed**:
- `CustomerTable` — DataGrid-based table showing customers
- `CustomerForm` — Form for add/edit
- `ImportDialog` — CSV upload modal
- `FilterBar` — Search, company, city, state filters

**Sample implementation**:

```tsx
import React, { useState } from 'react';
import {
  Container, Box, Button, Table, TableBody, TableCell,
  TableHead, TableRow, Dialog, TextField, Select
} from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import { customerService } from '../services/customer.service';

export default function Customers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [openForm, setOpenForm] = useState(false);

  const { data, isLoading, refetch } = useQuery(
    ['customers', page, search],
    () => customerService.getAll(page, 10, { search })
  );

  const createMutation = useMutation(
    (data) => customerService.create(data),
    { onSuccess: () => refetch() }
  );

  return (
    <Container>
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <TextField
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button variant="contained" onClick={() => setOpenForm(true)}>
          Add Customer
        </Button>
      </Box>

      {/* Table */}
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Mobile</TableCell>
            <TableCell>Company</TableCell>
            <TableCell>City</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data?.data?.data?.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>{customer.name}</TableCell>
              <TableCell>{customer.mobile}</TableCell>
              <TableCell>{customer.company}</TableCell>
              <TableCell>{customer.city}</TableCell>
              <TableCell>
                {/* Edit/Delete buttons */}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Form Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)}>
        {/* Form fields */}
      </Dialog>
    </Container>
  );
}
```

### 2. Groups Page

**Features**:
- CRUD for customer groups
- Assign/remove customers from groups
- Filter by group type
- Bulk operations

**Components**:
- `GroupTable`
- `GroupForm`
- `GroupMembersList`
- `CustomerSelector` (multi-select)

### 3. Templates Page

**Features**:
- Create/edit message templates
- Variable support ({{name}}, {{company}}, {{city}})
- Live preview
- Track approval status with Meta

**Components**:
- `TemplateEditor` — Rich text editor with variable picker
- `TemplatePreview` — Show rendered template
- `TemplateStatus` — Badge for approval status
- `VariableChip` — Show available variables

**Sample**:
```tsx
<Box>
  <TextField
    multiline
    rows={4}
    label="Message Body"
    value={template.body}
    onChange={(e) => setTemplate({ ...template, body: e.target.value })}
    helperText="Use {{name}}, {{company}}, {{city}} for variables"
  />
  <Typography variant="h6" sx={{ mt: 2 }}>Preview:</Typography>
  <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
    {previewMessage}
  </Box>
</Box>
```

### 4. Campaigns Page

**Features**:
- Campaign wizard (step-by-step)
- Select recipients (customers/groups)
- Choose message type (text/template/catalogue)
- Schedule or send immediately
- View delivery stats

**Components**:
- `CampaignWizard` — Multi-step form
- `RecipientSelector` — Customer/group picker
- `MessageTypeSelector` — Choose send type
- `CampaignStats` — Delivery dashboard
- `StatusBadge` — Campaign status indicator

**Step-by-step wizard**:
```tsx
const [step, setStep] = useState(1);
const [campaign, setCampaign] = useState({
  name: '',
  type: 'WHATSAPP_TEXT',
  message: '',
  recipientType: 'customers',
  recipientIds: [],
});

// Step 1: Basic info
// Step 2: Recipients
// Step 3: Message
// Step 4: Review & send
```

### 5. Catalogues Page

**Features**:
- Upload PDF catalogues
- Version management
- Download tracking/analytics
- Delete catalogues

**Components**:
- `CatalogueUpload` — Drag-drop PDF upload
- `CatalogueCard` — Show catalogue metadata + preview
- `PdfPreview` — Embedded PDF viewer (use react-pdf)
- `DownloadStats` — Show download count + trends

### 6. Dashboard Enhancements

**Additional widgets**:
- Recent campaigns list
- Message activity timeline
- Top customers (most contacted)
- Delivery rate graph (recharts)
- Upcoming reminders (if CRM enabled)

## Reusable Components to Build

### UI Components

```tsx
// src/components/ui/DataTable.tsx
interface Column { label: string; field: string; render?: (val) => JSX.Element; }
interface DataTableProps { columns: Column[]; data: any[]; loading?: boolean; pagination?: any; onPageChange?: (page) => void; }

export function DataTable({ columns, data, ... }: DataTableProps) {
  return <Table>...</Table>
}

// src/components/ui/FormDialog.tsx
interface FormDialogProps { open: boolean; title: string; onClose: () => void; onSubmit: (data) => void; children: JSX.Element; }

export function FormDialog({ ... }: FormDialogProps) {
  return <Dialog>...</Dialog>
}

// src/components/ui/ConfirmDialog.tsx
interface ConfirmDialogProps { open: boolean; title: string; message: string; onConfirm: () => void; onCancel: () => void; }

// src/components/ui/Snackbar.tsx
// Use MUI Snackbar + useUIStore for notifications
```

### Layout Components

```tsx
// src/components/layout/AppShell.tsx
export function AppShell({ children }: { children: JSX.Element }) {
  return (
    <Box sx={{ display: 'flex' }}>
      <Sidebar />
      <Box sx={{ flex: 1 }}>
        <TopBar />
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

// src/components/layout/Sidebar.tsx
// Navigation links to all pages

// src/components/layout/TopBar.tsx
// Logo, user profile, logout
```

## Using React Query

```tsx
// Fetch with loading/error states
const { data, isLoading, error } = useQuery(['customers', page], () => customerService.getAll(page));

// Mutations with success handling
const mutation = useMutation(
  (data) => customerService.create(data),
  {
    onSuccess: () => {
      queryClient.invalidateQueries(['customers']);
      showNotification({ type: 'success', message: 'Customer created' });
    },
    onError: (error: any) => {
      showNotification({ type: 'error', message: error.response?.data?.message });
    }
  }
);

mutation.mutate(formData);
```

## Form Handling

```tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createCustomerSchema } from '../validators/customer.schema';

function CustomerForm() {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(createCustomerSchema),
  });

  return (
    <form onSubmit={handleSubmit((data) => console.log(data))}>
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
        )}
      />
    </form>
  );
}
```

## File Upload (CSV/PDF)

```tsx
// CSV Import
const handleImportCSV = async (file: File) => {
  const result = await customerService.import(file);
  console.log(`${result.data.success} imported, ${result.data.failed} failed`);
};

// PDF Upload
const handleUploadPDF = async (file: File) => {
  const formData = new FormData();
  formData.append('catalogue', file);
  formData.append('title', 'Product Catalogue');
  await catalogueService.create(formData);
};
```

## Error Handling & Notifications

```tsx
import { useUIStore } from '../store/ui.store';

function SomeComponent() {
  const showNotification = useUIStore((state) => state.showNotification);

  try {
    await customerService.create(data);
    showNotification({ type: 'success', message: 'Customer created' });
  } catch (error: any) {
    showNotification({
      type: 'error',
      message: error.response?.data?.message || 'Something went wrong'
    });
  }
}
```

## Hooks to Create

```tsx
// src/hooks/usePagination.ts
export function usePagination(initialPage = 1) {
  const [page, setPage] = useState(initialPage);
  const handlePageChange = (newPage: number) => setPage(newPage);
  return { page, setPage, handlePageChange };
}

// src/hooks/useFormField.ts
export function useFormField<T>(initialValue: T) {
  const [value, setValue] = useState(initialValue);
  return {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    reset: () => setValue(initialValue),
  };
}
```

## Environment Variables

Create `frontend/.env.local`:
```
VITE_API_URL=http://localhost:4000/api
```

Update `frontend/vite.config.ts` to inject these.

## Testing Pages

1. **Login** — Test with `admin@example.com` / `password`
2. **Dashboard** — Should show stats
3. **Customers** — Create, list, search
4. **Groups** — Create group, add customers
5. **Templates** — Create template, preview
6. **Campaigns** — Full wizard flow
7. **Catalogues** — Upload PDF, track downloads

## Next Steps

1. Build out one page at a time (suggest: Customers → Groups → Templates)
2. Test API integration with backend
3. Add error handling & loading states
4. Style with MUI theme
5. Deploy to production

---

**Quick tip**: Use MUI's `DataGrid` component for complex tables instead of manual Table components.
