import { JsonDbService } from './jsonDbService';

export class ActivityService {
  static async getActivities(filters: {
    farmId?: number;
    search?: string;
    activityType?: string;
    status?: string;
    farmerId?: number;
  }) {
    let activities = await JsonDbService.read<any>('activities');
    const farms = await JsonDbService.read<any>('farms');
    const crops = await JsonDbService.read<any>('crops');
    const livestock = await JsonDbService.read<any>('livestock');

    if (filters.farmerId) {
      const allowedFarmIds = farms
        .filter((f) => f.farmerId === Number(filters.farmerId))
        .map((f) => f.id);
      activities = activities.filter((a) => allowedFarmIds.includes(a.farmId));
    }

    if (filters.farmId) {
      activities = activities.filter((a) => a.farmId === Number(filters.farmId));
    }

    if (filters.activityType && filters.activityType !== 'All') {
      activities = activities.filter(
        (a) => a.activityType.toLowerCase() === filters.activityType!.toLowerCase()
      );
    }

    if (filters.status && filters.status !== 'All') {
      activities = activities.filter(
        (a) => a.status.toLowerCase() === filters.status!.toLowerCase()
      );
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      activities = activities.filter(
        (a) =>
          a.description.toLowerCase().includes(q) ||
          a.activityType.toLowerCase().includes(q)
      );
    }

    return activities
      .map((activity) => {
        const farm = farms.find((f) => f.id === activity.farmId);
        const crop = activity.cropId ? crops.find((c) => c.id === activity.cropId) : null;
        const animal = activity.livestockId
          ? livestock.find((l) => l.id === activity.livestockId)
          : null;

        return {
          ...activity,
          farmName: farm ? farm.name : 'Unknown Farm',
          targetName: crop ? `Crop: ${crop.name}` : animal ? `Livestock: ${animal.name || animal.tagNumber}` : 'General Farm',
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static async createActivity(data: {
    farmId: number;
    activityType: string;
    cropId?: number | null;
    livestockId?: number | null;
    date: string;
    description: string;
    laborCost?: number;
    status?: 'Scheduled' | 'In Progress' | 'Completed';
  }) {
    if (!data.farmId || !data.activityType || !data.description) {
      throw new Error('Farm ID, activity type, and description are required');
    }

    const activity = await JsonDbService.create('activities', {
      farmId: Number(data.farmId),
      activityType: data.activityType,
      cropId: data.cropId ? Number(data.cropId) : null,
      livestockId: data.livestockId ? Number(data.livestockId) : null,
      date: data.date || new Date().toISOString().split('T')[0],
      description: data.description.trim(),
      laborCost: Number(data.laborCost) || 0,
      status: data.status || 'Completed',
    });

    // If labor cost is logged, optionally log as financial record under Labor & Wages
    if (activity.laborCost > 0) {
      const categories = await JsonDbService.read<any>('categories');
      const laborCategory = categories.find((c) => c.name.toLowerCase().includes('labor'));
      await JsonDbService.create('financialRecords', {
        farmId: activity.farmId,
        categoryId: laborCategory ? laborCategory.id : 7,
        type: 'Expense',
        amount: activity.laborCost,
        date: activity.date,
        description: `Labor for [${activity.activityType}]: ${activity.description}`,
        reference: `ACT-${activity.id}`,
      });
    }

    return activity;
  }

  static async updateActivity(id: number, updates: any) {
    if (updates.laborCost !== undefined) {
      updates.laborCost = Number(updates.laborCost);
    }
    return await JsonDbService.update('activities', id, updates);
  }

  static async deleteActivity(id: number) {
    return await JsonDbService.delete('activities', id);
  }
}
