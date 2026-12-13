import { Request, Response } from 'express';
import { InputService } from '../services/inputService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class InputController {
  static async getInputs(req: Request, res: Response) {
    try {
      const farmerId =
        req.user?.role === 'farmer'
          ? req.user.farmerId
          : req.query.farmerId
          ? Number(req.query.farmerId)
          : undefined;

      const items = await InputService.getInputs(farmerId || undefined);
      return sendSuccess(res, items, 'Inputs and inventory retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createInput(req: Request, res: Response) {
    try {
      const { name, category, quantity, unit, unitCost, reorderLevel, supplier, notes } = req.body;
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : req.body.farmerId;

      if (!name || name.trim().length === 0) {
        return sendError(res, 'Item name is required', 400);
      }
      if (!farmerId) {
        return sendError(res, 'Farmer ID is required', 400);
      }

      const numericQty = Number(quantity || 0);
      const numericCost = Number(unitCost || 0);
      const numericReorder = Number(reorderLevel || 0);

      if (isNaN(numericQty) || numericQty < 0) {
        return sendError(res, 'Quantity must be a non-negative number', 400);
      }
      if (isNaN(numericCost) || numericCost < 0) {
        return sendError(res, 'Unit cost must be a non-negative number', 400);
      }
      if (isNaN(numericReorder) || numericReorder < 0) {
        return sendError(res, 'Reorder level must be a non-negative number', 400);
      }

      const input = await InputService.createInput({
        farmerId,
        name: name.trim(),
        category: category || 'Supplies',
        quantity: numericQty,
        unit: unit?.trim() || 'Units',
        unitCost: numericCost,
        reorderLevel: numericReorder,
        supplier: supplier?.trim() || '',
        notes: notes?.trim() || '',
      });

      return sendSuccess(res, input, 'Inventory item added successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateInput(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid input item ID', 400);
      }

      const canAccess = await AuthCheck.canAccessInput(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to modify this inventory item', 403);
      }

      if (req.body.quantity !== undefined && (isNaN(Number(req.body.quantity)) || Number(req.body.quantity) < 0)) {
        return sendError(res, 'Quantity must be non-negative', 400);
      }

      const updated = await InputService.updateInput(id, req.body);
      if (!updated) {
        return sendError(res, 'Input item not found', 404);
      }
      return sendSuccess(res, updated, 'Inventory item updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteInput(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid input item ID', 400);
      }

      const canAccess = await AuthCheck.canAccessInput(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this inventory item', 403);
      }

      const deleted = await InputService.deleteInput(id);
      if (!deleted) {
        return sendError(res, 'Input item not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Inventory item deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async recordUsage(req: Request, res: Response) {
    try {
      const { farmId, cropId, inputId, quantityUsed, dateUsed, notes } = req.body;

      if (!farmId || !cropId || !inputId) {
        return sendError(res, 'Farm ID, crop ID, and input ID are required', 400);
      }

      const numUsed = Number(quantityUsed);
      if (isNaN(numUsed) || numUsed <= 0) {
        return sendError(res, 'Quantity used must be greater than zero', 400);
      }

      // Check user permissions for farm, crop, and input
      const [canFarm, canCrop, canInput] = await Promise.all([
        AuthCheck.canAccessFarm(Number(farmId), req.user),
        AuthCheck.canAccessCrop(Number(cropId), req.user),
        AuthCheck.canAccessInput(Number(inputId), req.user),
      ]);

      if (!canFarm || !canCrop || !canInput) {
        return sendError(res, 'Unauthorized access to the specified farm, crop, or input item', 403);
      }

      const result = await InputService.recordUsage({
        farmId: Number(farmId),
        cropId: Number(cropId),
        inputId: Number(inputId),
        quantityUsed: numUsed,
        dateUsed,
        notes: notes?.trim() || '',
      });

      return sendSuccess(res, result, 'Crop input usage recorded and inventory deducted', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async getUsageHistory(req: Request, res: Response) {
    try {
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const cropId = req.query.cropId ? Number(req.query.cropId) : undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      const history = await InputService.getUsageHistory({ farmId, cropId });
      return sendSuccess(res, history, 'Input usage history retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
