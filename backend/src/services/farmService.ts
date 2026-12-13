import { JsonDbService } from './jsonDbService';

export class FarmService {
  static async getFarms(farmerId?: number | null) {
    const farms = await JsonDbService.read<any>('farms');
    const crops = await JsonDbService.read<any>('crops');
    const livestock = await JsonDbService.read<any>('livestock');
    const farmers = await JsonDbService.read<any>('farmers');

    let filtered = farms;
    if (farmerId) {
      filtered = farms.filter((f) => f.farmerId === Number(farmerId));
    }

    return filtered.map((farm) => {
      const farmCrops = crops.filter((c) => c.farmId === farm.id);
      const farmLivestock = livestock.filter((l) => l.farmId === farm.id);
      const owner = farmers.find((f) => f.id === farm.farmerId);

      return {
        ...farm,
        ownerName: owner ? owner.fullName : 'Unknown Farmer',
        cropCount: farmCrops.length,
        livestockCount: farmLivestock.length,
      };
    });
  }

  static async getFarmById(id: number) {
    const farm = await JsonDbService.findById<any>('farms', id);
    if (!farm) return null;

    const crops = await JsonDbService.read<any>('crops');
    const livestock = await JsonDbService.read<any>('livestock');
    const activities = await JsonDbService.read<any>('activities');
    const finances = await JsonDbService.read<any>('financialRecords');
    const farmers = await JsonDbService.read<any>('farmers');

    const farmCrops = crops.filter((c) => c.farmId === farm.id);
    const farmLivestock = livestock.filter((l) => l.farmId === farm.id);
    const farmActivities = activities.filter((a) => a.farmId === farm.id);
    const farmFinances = finances.filter((f) => f.farmId === farm.id);
    const owner = farmers.find((f) => f.id === farm.farmerId);

    const totalIncome = farmFinances
      .filter((f) => f.type === 'Income')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const totalExpenses = farmFinances
      .filter((f) => f.type === 'Expense')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);

    return {
      ...farm,
      owner,
      crops: farmCrops,
      livestock: farmLivestock,
      recentActivities: farmActivities.slice(0, 5),
      financialSummary: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
      },
    };
  }

  static async createFarm(data: {
    farmerId: number;
    name: string;
    location: string;
    sizeHectares: number;
    soilType: string;
    soilDescription?: string;
    status?: string;
    description?: string;
  }) {
    if (!data.name || !data.farmerId) {
      throw new Error('Farm name and valid farmer owner are required.');
    }

    return await JsonDbService.create('farms', {
      farmerId: Number(data.farmerId),
      name: data.name.trim(),
      location: data.location || '',
      sizeHectares: Number(data.sizeHectares) || 0,
      soilType: data.soilType || 'Loamy Soil',
      soilDescription: data.soilDescription?.trim() || '',
      status: data.status || 'Active',
      description: data.description || '',
      createdAt: new Date().toISOString(),
    });
  }

  static async updateFarm(id: number, updates: any) {
    if (updates.sizeHectares !== undefined) {
      updates.sizeHectares = Number(updates.sizeHectares);
    }
    return await JsonDbService.update('farms', id, updates);
  }

  static async deleteFarm(id: number) {
    return await JsonDbService.delete('farms', id);
  }
}
