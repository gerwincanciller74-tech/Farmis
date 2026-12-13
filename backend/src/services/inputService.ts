import { JsonDbService } from './jsonDbService';

export class InputService {
  static async getInputs(farmerId?: number) {
    let inputs = await JsonDbService.read<any>('inputs');
    if (farmerId) {
      inputs = inputs.filter((i) => i.farmerId === Number(farmerId));
    }
    return inputs.map((item) => ({
      ...item,
      isLowStock: Number(item.quantity) <= Number(item.reorderLevel),
    }));
  }

  static async createInput(data: {
    farmerId: number;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    unitCost: number;
    reorderLevel: number;
    supplier?: string;
    notes?: string;
  }) {
    if (!data.name || !data.farmerId) {
      throw new Error('Name and farmer ID are required for inventory item');
    }

    return await JsonDbService.create('inputs', {
      farmerId: Number(data.farmerId),
      name: data.name.trim(),
      category: data.category || 'Supplies',
      quantity: Number(data.quantity) || 0,
      unit: data.unit || 'Units',
      unitCost: Number(data.unitCost) || 0,
      reorderLevel: Number(data.reorderLevel) || 5,
      supplier: data.supplier || '',
      notes: data.notes || '',
    });
  }

  static async updateInput(id: number, updates: any) {
    if (updates.quantity !== undefined) updates.quantity = Number(updates.quantity);
    if (updates.unitCost !== undefined) updates.unitCost = Number(updates.unitCost);
    if (updates.reorderLevel !== undefined) updates.reorderLevel = Number(updates.reorderLevel);

    return await JsonDbService.update('inputs', id, updates);
  }

  static async deleteInput(id: number) {
    return await JsonDbService.delete('inputs', id);
  }

  static async recordUsage(data: {
    farmId: number;
    cropId: number;
    inputId: number;
    quantityUsed: number;
    dateUsed?: string;
    notes?: string;
  }) {
    if (!data.farmId || !data.cropId || !data.inputId || !data.quantityUsed) {
      throw new Error('Farm, crop, input, and quantity used are required');
    }

    const input = await JsonDbService.findById<any>('inputs', Number(data.inputId));
    if (!input) {
      throw new Error('Selected input item not found');
    }

    const qtyToDeduct = Number(data.quantityUsed);
    if (qtyToDeduct <= 0) {
      throw new Error('Quantity used must be greater than zero');
    }

    if (input.quantity < qtyToDeduct) {
      throw new Error(
        `Insufficient inventory stock! Available: ${input.quantity} ${input.unit}, Requested: ${qtyToDeduct}`
      );
    }

    // Deduct stock from inputs
    await JsonDbService.update('inputs', input.id, {
      quantity: input.quantity - qtyToDeduct,
    });

    // Record usage
    const usage = await JsonDbService.create('cropInputUsage', {
      farmId: Number(data.farmId),
      cropId: Number(data.cropId),
      inputId: Number(data.inputId),
      quantityUsed: qtyToDeduct,
      dateUsed: data.dateUsed || new Date().toISOString().split('T')[0],
      notes: data.notes || '',
    });

    return {
      usage,
      remainingStock: input.quantity - qtyToDeduct,
    };
  }

  static async getUsageHistory(filters: { farmId?: number; cropId?: number }) {
    let usages = await JsonDbService.read<any>('cropInputUsage');
    const inputs = await JsonDbService.read<any>('inputs');
    const crops = await JsonDbService.read<any>('crops');
    const farms = await JsonDbService.read<any>('farms');

    if (filters.farmId) {
      usages = usages.filter((u) => u.farmId === Number(filters.farmId));
    }
    if (filters.cropId) {
      usages = usages.filter((u) => u.cropId === Number(filters.cropId));
    }

    return usages
      .map((u) => {
        const input = inputs.find((i) => i.id === u.inputId);
        const crop = crops.find((c) => c.id === u.cropId);
        const farm = farms.find((f) => f.id === u.farmId);
        return {
          ...u,
          inputName: input ? input.name : 'Unknown Item',
          inputUnit: input ? input.unit : '',
          cropName: crop ? crop.name : 'Unknown Crop',
          farmName: farm ? farm.name : 'Unknown Farm',
        };
      })
      .sort((a, b) => new Date(b.dateUsed).getTime() - new Date(a.dateUsed).getTime());
  }
}
