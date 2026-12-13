import { JsonDbService } from './jsonDbService';

export class CropService {
  static async getCrops(filters: { farmId?: number; status?: string; farmerId?: number }) {
    let crops = await JsonDbService.read<any>('crops');
    const farms = await JsonDbService.read<any>('farms');

    if (filters.farmerId) {
      const allowedFarmIds = farms
        .filter((f) => f.farmerId === Number(filters.farmerId))
        .map((f) => f.id);
      crops = crops.filter((c) => allowedFarmIds.includes(c.farmId));
    }

    if (filters.farmId) {
      crops = crops.filter((c) => c.farmId === Number(filters.farmId));
    }

    if (filters.status && filters.status !== 'All') {
      crops = crops.filter((c) => c.status.toLowerCase() === filters.status!.toLowerCase());
    }

    return crops.map((crop) => {
      const farm = farms.find((f) => f.id === crop.farmId);
      return {
        ...crop,
        farmName: farm ? farm.name : 'Unknown Farm',
      };
    });
  }

  static async getCropById(id: number) {
    const crop = await JsonDbService.findById<any>('crops', id);
    if (!crop) return null;

    const farm = await JsonDbService.findById<any>('farms', crop.farmId);
    const usages = await JsonDbService.read<any>('cropInputUsage');
    const inputs = await JsonDbService.read<any>('inputs');
    const activities = await JsonDbService.read<any>('activities');

    const cropUsages = usages
      .filter((u) => u.cropId === crop.id)
      .map((u) => {
        const inputItem = inputs.find((i) => i.id === u.inputId);
        return {
          ...u,
          inputName: inputItem ? inputItem.name : 'Unknown Input',
          inputUnit: inputItem ? inputItem.unit : '',
        };
      });

    const cropActivities = activities.filter((a) => a.cropId === crop.id);

    return {
      ...crop,
      farmName: farm ? farm.name : 'Unknown Farm',
      inputUsages: cropUsages,
      activities: cropActivities,
    };
  }

  static async createCrop(data: {
    farmId: number;
    name: string;
    variety: string;
    areaPlantedHectares: number;
    plantingDate: string;
    expectedHarvestDate?: string;
    status?: string;
    notes?: string;
  }) {
    if (!data.farmId || !data.name) {
      throw new Error('Farm ID and crop name are required');
    }

    return await JsonDbService.create('crops', {
      farmId: Number(data.farmId),
      name: data.name.trim(),
      variety: data.variety || '',
      areaPlantedHectares: Number(data.areaPlantedHectares) || 0,
      plantingDate: data.plantingDate || new Date().toISOString().split('T')[0],
      expectedHarvestDate: data.expectedHarvestDate || null,
      actualHarvestDate: null,
      status: data.status || 'Growing',
      yieldKg: null,
      notes: data.notes || '',
    });
  }

  static async updateCrop(id: number, updates: any) {
    if (updates.areaPlantedHectares !== undefined) {
      updates.areaPlantedHectares = Number(updates.areaPlantedHectares);
    }
    if (updates.yieldKg !== undefined && updates.yieldKg !== null) {
      updates.yieldKg = Number(updates.yieldKg);
    }
    return await JsonDbService.update('crops', id, updates);
  }

  static async deleteCrop(id: number) {
    return await JsonDbService.delete('crops', id);
  }
}
