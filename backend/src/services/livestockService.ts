import { JsonDbService } from './jsonDbService';

const GESTATION_DAYS_BY_TYPE: Record<string, number> = {
  Cattle: 283,
  Carabao: 310,
  Goat: 150,
  Swine: 114,
  Sheep: 150,
};

function getGestationDays(animalType: string): number {
  return GESTATION_DAYS_BY_TYPE[animalType] || 150;
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

function computeGestationMetrics(record: any, animalType: string) {
  const totalGestationDays = getGestationDays(animalType);
  const breedMs = new Date(record.breedingDate).getTime();
  const dueMs = new Date(record.expectedDueDate).getTime();
  const nowMs = Date.now();

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysElapsed = isNaN(breedMs) ? 0 : Math.max(0, Math.floor((nowMs - breedMs) / msPerDay));
  const daysRemaining = isNaN(dueMs) ? 0 : Math.ceil((dueMs - nowMs) / msPerDay);
  const progressPercent =
    totalGestationDays > 0
      ? Math.min(100, Math.max(0, Math.round((daysElapsed / totalGestationDays) * 100)))
      : 0;

  return {
    totalGestationDays,
    daysElapsed,
    daysRemaining,
    progressPercent,
  };
}

export class LivestockService {
  static async getLivestock(filters: { farmId?: number; status?: string; farmerId?: number }) {
    let livestock = await JsonDbService.read<any>('livestock');
    const farms = await JsonDbService.read<any>('farms');
    const pregnancies = await JsonDbService.read<any>('pregnancyRecords');

    if (filters.farmerId) {
      const allowedFarmIds = farms
        .filter((f) => f.farmerId === Number(filters.farmerId))
        .map((f) => f.id);
      livestock = livestock.filter((l) => allowedFarmIds.includes(l.farmId));
    }

    if (filters.farmId) {
      livestock = livestock.filter((l) => l.farmId === Number(filters.farmId));
    }

    if (filters.status && filters.status !== 'All') {
      livestock = livestock.filter((l) => l.status.toLowerCase() === filters.status!.toLowerCase());
    }

    return livestock.map((item) => {
      const farm = farms.find((f) => f.id === item.farmId);
      const activePregnancy =
        pregnancies.find(
          (p) =>
            p.livestockId === item.id &&
            (p.status === 'Pregnant' || p.status === 'Monitoring')
        ) || null;
      return {
        ...item,
        farmName: farm ? farm.name : 'Unknown Farm',
        activePregnancy: activePregnancy
          ? {
              ...activePregnancy,
              ...computeGestationMetrics(activePregnancy, item.type),
            }
          : null,
      };
    });
  }

  static async getLivestockById(id: number) {
    const animal = await JsonDbService.findById<any>('livestock', id);
    if (!animal) return null;

    const farm = await JsonDbService.findById<any>('farms', animal.farmId);
    const healthRecords = await JsonDbService.read<any>('healthRecords');
    const pregnancies = await JsonDbService.read<any>('pregnancyRecords');

    const animalHealth = healthRecords.filter((h) => h.livestockId === animal.id);
    const animalPregnancies = pregnancies
      .filter((p) => p.livestockId === animal.id)
      .sort((a, b) => new Date(b.breedingDate).getTime() - new Date(a.breedingDate).getTime())
      .map((p) => ({
        ...p,
        ...computeGestationMetrics(p, animal.type),
      }));

    return {
      ...animal,
      farmName: farm ? farm.name : 'Unknown Farm',
      healthRecords: animalHealth.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
      pregnancyRecords: animalPregnancies,
    };
  }

  static async createLivestock(data: {
    farmId: number;
    tagNumber: string;
    name?: string;
    type: string;
    breed: string;
    birthDate: string;
    gender: 'Male' | 'Female';
    status?: string;
    notes?: string;
  }) {
    if (!data.farmId || !data.tagNumber || !data.type) {
      throw new Error('Farm ID, tag number, and livestock type are required');
    }

    return await JsonDbService.create('livestock', {
      farmId: Number(data.farmId),
      tagNumber: data.tagNumber.trim(),
      name: data.name?.trim() || data.tagNumber.trim(),
      type: data.type || 'Cattle',
      breed: data.breed || 'Standard',
      birthDate: data.birthDate || new Date().toISOString().split('T')[0],
      gender: data.gender || 'Female',
      status: data.status || 'Healthy',
      notes: data.notes || '',
    });
  }

  static async updateLivestock(id: number, updates: any) {
    return await JsonDbService.update('livestock', id, updates);
  }

  static async deleteLivestock(id: number) {
    // Also remove associated health records and pregnancy records
    const healthRecords = await JsonDbService.read<any>('healthRecords');
    const filteredHealth = healthRecords.filter((h) => h.livestockId !== Number(id));
    await JsonDbService.write('healthRecords', filteredHealth);

    const pregnancyRecords = await JsonDbService.read<any>('pregnancyRecords');
    const filteredPregnancies = pregnancyRecords.filter((p) => p.livestockId !== Number(id));
    await JsonDbService.write('pregnancyRecords', filteredPregnancies);

    return await JsonDbService.delete('livestock', id);
  }

  static async addHealthRecord(data: {
    livestockId: number;
    date: string;
    type: string;
    description: string;
    treatmentCost?: number;
    administeredBy?: string;
    nextDueDate?: string;
    notes?: string;
  }) {
    if (!data.livestockId || !data.type || !data.description) {
      throw new Error('Livestock ID, treatment type, and description are required');
    }

    const animal = await JsonDbService.findById<any>('livestock', data.livestockId);
    if (!animal) {
      throw new Error('Livestock not found');
    }

    const newRecord = await JsonDbService.create('healthRecords', {
      livestockId: Number(data.livestockId),
      date: data.date || new Date().toISOString().split('T')[0],
      type: data.type,
      description: data.description.trim(),
      treatmentCost: Number(data.treatmentCost) || 0,
      administeredBy: data.administeredBy || 'Farm Caretaker',
      nextDueDate: data.nextDueDate || null,
      notes: data.notes || '',
    });

    // If treatment cost > 0, also log in financial records under Veterinary & Medicine
    if (newRecord.treatmentCost > 0) {
      const categories = await JsonDbService.read<any>('categories');
      const vetCategory = categories.find((c) => c.name.toLowerCase().includes('veterinary'));
      await JsonDbService.create('financialRecords', {
        farmId: animal.farmId,
        categoryId: vetCategory ? vetCategory.id : 9,
        type: 'Expense',
        amount: newRecord.treatmentCost,
        date: newRecord.date,
        description: `Healthcare [${newRecord.type}] for ${animal.tagNumber} (${animal.name}): ${newRecord.description}`,
        reference: `HEALTH-${newRecord.id}`,
      });
    }

    return newRecord;
  }

  static async deleteHealthRecord(id: number) {
    return await JsonDbService.delete('healthRecords', id);
  }

  // Pregnancy Monitoring Methods
  static async getPregnancies(filters: {
    farmId?: number;
    status?: string;
    farmerId?: number;
    livestockId?: number;
  }) {
    const pregnancies = await JsonDbService.read<any>('pregnancyRecords');
    let livestock = await JsonDbService.read<any>('livestock');
    const farms = await JsonDbService.read<any>('farms');

    if (filters.farmerId) {
      const allowedFarmIds = farms
        .filter((f) => f.farmerId === Number(filters.farmerId))
        .map((f) => f.id);
      livestock = livestock.filter((l) => allowedFarmIds.includes(l.farmId));
    }

    if (filters.farmId) {
      livestock = livestock.filter((l) => l.farmId === Number(filters.farmId));
    }

    const allowedLivestockIds = livestock.map((l) => l.id);
    let results = pregnancies.filter((p) => allowedLivestockIds.includes(p.livestockId));

    if (filters.livestockId) {
      results = results.filter((p) => p.livestockId === Number(filters.livestockId));
    }

    if (filters.status && filters.status !== 'All') {
      results = results.filter(
        (p) => p.status.toLowerCase() === filters.status!.toLowerCase()
      );
    }

    return results
      .map((p) => {
        const animal = livestock.find((l) => l.id === p.livestockId);
        const farm = animal ? farms.find((f) => f.id === animal.farmId) : null;
        return {
          ...p,
          farmId: animal?.farmId || null,
          farmName: farm?.name || 'Unknown Farm',
          tagNumber: animal?.tagNumber || '',
          animalName: animal?.name || '',
          animalType: animal?.type || 'Cattle',
          animalBreed: animal?.breed || '',
          ...computeGestationMetrics(p, animal?.type || 'Cattle'),
        };
      })
      .sort((a, b) => {
        const activeOrder = (s: string) => (s === 'Pregnant' || s === 'Monitoring' ? 0 : 1);
        const diff = activeOrder(a.status) - activeOrder(b.status);
        if (diff !== 0) return diff;
        return new Date(a.expectedDueDate).getTime() - new Date(b.expectedDueDate).getTime();
      });
  }

  static async addPregnancyRecord(data: {
    livestockId: number;
    breedingDate: string;
    expectedDueDate?: string;
    status?: string;
    sireInfo?: string;
    vetCheckDate?: string;
    notes?: string;
  }) {
    if (!data.livestockId || !data.breedingDate) {
      throw new Error('Livestock ID and breeding date are required');
    }

    const animal = await JsonDbService.findById<any>('livestock', Number(data.livestockId));
    if (!animal) {
      throw new Error('Livestock not found');
    }
    if (animal.gender !== 'Female') {
      throw new Error('Pregnancy monitoring can only be recorded for female livestock');
    }

    const gestationDays = getGestationDays(animal.type);
    const calculatedDueDate =
      data.expectedDueDate && data.expectedDueDate.trim()
        ? data.expectedDueDate.trim()
        : addDays(data.breedingDate, gestationDays);

    const newRecord = await JsonDbService.create('pregnancyRecords', {
      livestockId: Number(data.livestockId),
      breedingDate: data.breedingDate,
      expectedDueDate: calculatedDueDate,
      actualBirthDate: null,
      status: data.status || 'Pregnant',
      sireInfo: data.sireInfo?.trim() || '',
      offspringCount: null,
      vetCheckDate: data.vetCheckDate || null,
      notes: data.notes?.trim() || '',
    });

    const farm = await JsonDbService.findById<any>('farms', animal.farmId);
    return {
      ...newRecord,
      farmId: animal.farmId,
      farmName: farm?.name || 'Unknown Farm',
      tagNumber: animal.tagNumber,
      animalName: animal.name,
      animalType: animal.type,
      animalBreed: animal.breed,
      ...computeGestationMetrics(newRecord, animal.type),
    };
  }

  static async updatePregnancyRecord(
    id: number,
    updates: {
      breedingDate?: string;
      expectedDueDate?: string;
      actualBirthDate?: string | null;
      status?: string;
      sireInfo?: string;
      offspringCount?: number | null;
      vetCheckDate?: string | null;
      notes?: string;
    }
  ) {
    const existing = await JsonDbService.findById<any>('pregnancyRecords', Number(id));
    if (!existing) return null;

    const cleanUpdates: any = {};
    if (updates.breedingDate !== undefined) cleanUpdates.breedingDate = updates.breedingDate;
    if (updates.expectedDueDate !== undefined) cleanUpdates.expectedDueDate = updates.expectedDueDate;
    if (updates.actualBirthDate !== undefined)
      cleanUpdates.actualBirthDate = updates.actualBirthDate || null;
    if (updates.status !== undefined) cleanUpdates.status = updates.status;
    if (updates.sireInfo !== undefined) cleanUpdates.sireInfo = updates.sireInfo?.trim() || '';
    if (updates.offspringCount !== undefined) {
      cleanUpdates.offspringCount =
        updates.offspringCount === null || updates.offspringCount === ('' as any)
          ? null
          : Number(updates.offspringCount);
    }
    if (updates.vetCheckDate !== undefined)
      cleanUpdates.vetCheckDate = updates.vetCheckDate || null;
    if (updates.notes !== undefined) cleanUpdates.notes = updates.notes?.trim() || '';

    const updated = await JsonDbService.update('pregnancyRecords', Number(id), cleanUpdates);
    if (!updated) return null;

    const animal = await JsonDbService.findById<any>('livestock', updated.livestockId);
    const farm = animal ? await JsonDbService.findById<any>('farms', animal.farmId) : null;

    return {
      ...updated,
      farmId: animal?.farmId || null,
      farmName: farm?.name || 'Unknown Farm',
      tagNumber: animal?.tagNumber || '',
      animalName: animal?.name || '',
      animalType: animal?.type || 'Cattle',
      animalBreed: animal?.breed || '',
      ...computeGestationMetrics(updated, animal?.type || 'Cattle'),
    };
  }

  static async deletePregnancyRecord(id: number) {
    return await JsonDbService.delete('pregnancyRecords', Number(id));
  }
}
