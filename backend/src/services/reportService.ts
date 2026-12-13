import { JsonDbService } from './jsonDbService';

export class ReportService {
  static async getSummary(farmerId?: number, farmId?: number) {
    let farms = await JsonDbService.read<any>('farms');
    let crops = await JsonDbService.read<any>('crops');
    let livestock = await JsonDbService.read<any>('livestock');
    let activities = await JsonDbService.read<any>('activities');
    let finances = await JsonDbService.read<any>('financialRecords');
    let inputs = await JsonDbService.read<any>('inputs');
    let pregnancies = await JsonDbService.read<any>('pregnancyRecords');
    const categories = await JsonDbService.read<any>('categories');

    if (farmerId) {
      farms = farms.filter((f) => f.farmerId === Number(farmerId));
      const allowedFarmIds = farms.map((f) => f.id);
      crops = crops.filter((c) => allowedFarmIds.includes(c.farmId));
      livestock = livestock.filter((l) => allowedFarmIds.includes(l.farmId));
      activities = activities.filter((a) => allowedFarmIds.includes(a.farmId));
      finances = finances.filter((f) => allowedFarmIds.includes(f.farmId));
      inputs = inputs.filter((i) => i.farmerId === Number(farmerId));
    }

    if (farmId) {
      farms = farms.filter((f) => f.id === Number(farmId));
      crops = crops.filter((c) => c.farmId === Number(farmId));
      livestock = livestock.filter((l) => l.farmId === Number(farmId));
      activities = activities.filter((a) => a.farmId === Number(farmId));
      finances = finances.filter((f) => f.farmId === Number(farmId));
    }

    const allowedLivestockIds = livestock.map((l) => l.id);
    pregnancies = pregnancies.filter((p) => allowedLivestockIds.includes(p.livestockId));

    const totalFarms = farms.length;
    const totalAreaHectares = farms.reduce((sum, f) => sum + Number(f.sizeHectares || 0), 0);
    const activeCrops = crops.filter(
      (c) => c.status !== 'Harvested' && c.status !== 'Failed'
    ).length;
    const totalLivestock = livestock.length;
    const healthyLivestock = livestock.filter((l) => l.status === 'Healthy').length;
    const activePregnancies = pregnancies.filter(
      (p) => p.status === 'Pregnant' || p.status === 'Monitoring'
    );
    const pregnantLivestock = activePregnancies.length;
    const upcomingBirths = activePregnancies
      .slice()
      .sort((a, b) => new Date(a.expectedDueDate).getTime() - new Date(b.expectedDueDate).getTime())
      .slice(0, 5)
      .map((p) => {
        const animal = livestock.find((l) => l.id === p.livestockId);
        const farm = animal ? farms.find((f) => f.id === animal.farmId) : null;
        return {
          ...p,
          tagNumber: animal?.tagNumber || '',
          animalName: animal?.name || '',
          animalType: animal?.type || '',
          farmName: farm?.name || 'Farm',
        };
      });
    const lowStockInputs = inputs.filter(
      (i) => Number(i.quantity) <= Number(i.reorderLevel)
    ).length;

    const totalIncome = finances
      .filter((f) => f.type === 'Income')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const totalExpenses = finances
      .filter((f) => f.type === 'Expense')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const netProfit = totalIncome - totalExpenses;

    const recentActivities = activities
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6)
      .map((act) => {
        const farm = farms.find((f) => f.id === act.farmId);
        return {
          ...act,
          farmName: farm ? farm.name : 'Farm',
        };
      });

    const upcomingTasks = activities
      .filter((a) => a.status === 'Scheduled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5)
      .map((act) => {
        const farm = farms.find((f) => f.id === act.farmId);
        return {
          ...act,
          farmName: farm ? farm.name : 'Farm',
        };
      });

    // Breakdown by category
    const categoryBreakdown = categories.map((cat) => {
      const recordsForCat = finances.filter((f) => f.categoryId === cat.id);
      const totalAmount = recordsForCat.reduce((sum, r) => sum + Number(r.amount || 0), 0);
      return {
        id: cat.id,
        name: cat.name,
        type: cat.type,
        total: totalAmount,
        count: recordsForCat.length,
      };
    }).filter((c) => c.total > 0);

    return {
      totalFarms,
      totalAreaHectares: Number(totalAreaHectares.toFixed(2)),
      activeCrops,
      totalLivestock,
      healthyLivestock,
      pregnantLivestock,
      upcomingBirths,
      lowStockInputs,
      totalIncome,
      totalExpenses,
      netProfit,
      recentActivities,
      upcomingTasks,
      categoryBreakdown,
    };
  }
}
