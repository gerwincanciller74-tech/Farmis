import { JsonDbService } from './jsonDbService';

export class FinanceService {
  static async getCategories() {
    return await JsonDbService.read<any>('categories');
  }

  static async getFinancialRecords(filters: {
    farmId?: number;
    type?: string;
    categoryId?: number;
    startDate?: string;
    endDate?: string;
    farmerId?: number;
  }) {
    let records = await JsonDbService.read<any>('financialRecords');
    const categories = await JsonDbService.read<any>('categories');
    const farms = await JsonDbService.read<any>('farms');

    if (filters.farmerId) {
      const allowedFarmIds = farms
        .filter((f) => f.farmerId === Number(filters.farmerId))
        .map((f) => f.id);
      records = records.filter((r) => allowedFarmIds.includes(r.farmId));
    }

    if (filters.farmId) {
      records = records.filter((r) => r.farmId === Number(filters.farmId));
    }

    if (filters.type && filters.type !== 'All') {
      records = records.filter((r) => r.type.toLowerCase() === filters.type!.toLowerCase());
    }

    if (filters.categoryId) {
      records = records.filter((r) => r.categoryId === Number(filters.categoryId));
    }

    if (filters.startDate) {
      records = records.filter((r) => r.date >= filters.startDate!);
    }

    if (filters.endDate) {
      records = records.filter((r) => r.date <= filters.endDate!);
    }

    return records
      .map((record) => {
        const cat = categories.find((c) => c.id === record.categoryId);
        const farm = farms.find((f) => f.id === record.farmId);
        return {
          ...record,
          categoryName: cat ? cat.name : 'General',
          farmName: farm ? farm.name : 'Unknown Farm',
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static async createFinancialRecord(data: {
    farmId: number;
    categoryId: number;
    type: 'Income' | 'Expense';
    amount: number;
    date: string;
    description: string;
    reference?: string;
  }) {
    if (!data.farmId || !data.categoryId || !data.type || !data.amount) {
      throw new Error('Farm, category, type, and amount are required');
    }

    return await JsonDbService.create('financialRecords', {
      farmId: Number(data.farmId),
      categoryId: Number(data.categoryId),
      type: data.type,
      amount: Number(data.amount),
      date: data.date || new Date().toISOString().split('T')[0],
      description: data.description?.trim() || '',
      reference: data.reference?.trim() || '',
    });
  }

  static async updateFinancialRecord(id: number, updates: any) {
    if (updates.amount !== undefined) updates.amount = Number(updates.amount);
    if (updates.farmId !== undefined) updates.farmId = Number(updates.farmId);
    if (updates.categoryId !== undefined) updates.categoryId = Number(updates.categoryId);

    return await JsonDbService.update('financialRecords', id, updates);
  }

  static async deleteFinancialRecord(id: number) {
    return await JsonDbService.delete('financialRecords', id);
  }
}
