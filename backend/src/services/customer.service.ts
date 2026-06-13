import { PrismaClient } from '@prisma/client';
import { createError } from '../utils/errors';
import { getPaginationParams, getPaginationMeta, PaginatedResponse } from '../utils/pagination';
import { normalizePhoneNumber, validatePhoneNumber } from '../utils/phone';
import { parseCSV, CustomerRow } from '../utils/csvParser';

const prisma = new PrismaClient();

export class CustomerService {
  async getAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    company?: string,
    city?: string,
    state?: string,
    category?: string
  ): Promise<PaginatedResponse<any>> {
    const { skip } = getPaginationParams({ page, limit });

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { mobile: { contains: search } },
        { email: { contains: search } },
      ];
    }
    if (company) where.company = { contains: company };
    if (city) where.city = { contains: city };
    if (state) where.state = { contains: state };
    if (category) where.category = category;

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          groups: { include: { group: true } },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      data: customers,
      pagination: getPaginationMeta(total, limit, page),
    };
  }

  async getById(id: number) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        groups: { include: { group: true } },
      },
    });

    if (!customer) {
      throw createError.notFound('Customer not found');
    }

    return customer;
  }

  async create(data: any, userId: number) {
    const normalizedMobile = normalizePhoneNumber(data.mobile);

    if (!validatePhoneNumber(normalizedMobile)) {
      throw createError.badRequest('Invalid mobile number');
    }

    const existing = await prisma.customer.findUnique({
      where: { mobile: normalizedMobile },
    });

    if (existing) {
      throw createError.conflict('Customer with this mobile number already exists');
    }

    return prisma.customer.create({
      data: {
        ...data,
        mobile: normalizedMobile,
        createdById: userId,
      },
      include: {
        groups: { include: { group: true } },
      },
    });
  }

  async update(id: number, data: any) {
    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer) {
      throw createError.notFound('Customer not found');
    }

    if (data.mobile && data.mobile !== customer.mobile) {
      const normalized = normalizePhoneNumber(data.mobile);
      if (!validatePhoneNumber(normalized)) {
        throw createError.badRequest('Invalid mobile number');
      }

      const existing = await prisma.customer.findUnique({
        where: { mobile: normalized },
      });

      if (existing) {
        throw createError.conflict('Mobile number already in use');
      }

      data.mobile = normalized;
    }

    return prisma.customer.update({
      where: { id },
      data,
      include: {
        groups: { include: { group: true } },
      },
    });
  }

  async delete(id: number) {
    await this.getById(id);
    return prisma.customer.delete({
      where: { id },
    });
  }

  async importFromCSV(fileContent: string, userId: number) {
    const rows = await parseCSV(fileContent);
    const results = { success: 0, failed: 0, errors: [] as any[] };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        if (!row.name || !row.mobile) {
          throw new Error('Name and mobile are required');
        }

        const normalized = normalizePhoneNumber(row.mobile);
        if (!validatePhoneNumber(normalized)) {
          throw new Error('Invalid mobile number');
        }

        const existing = await prisma.customer.findUnique({
          where: { mobile: normalized },
        });

        if (!existing) {
          await prisma.customer.create({
            data: {
              name: row.name,
              mobile: normalized,
              company: row.company,
              city: row.city,
              state: row.state,
              email: row.email,
              notes: row.notes,
              category: row.category,
              createdById: userId,
            },
          });
          results.success++;
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          message: (error as Error).message,
        });
      }
    }

    return results;
  }

  async exportToCSV() {
    const customers = await prisma.customer.findMany();

    const headers = ['name', 'mobile', 'company', 'city', 'state', 'email', 'notes', 'category'];
    const rows = customers.map((c) =>
      headers.map((h) => {
        const val = c[h as keyof typeof c] || '';
        return `"${String(val).replace(/"/g, '""')}"`;
      })
    );

    return [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}

export const customerService = new CustomerService();
