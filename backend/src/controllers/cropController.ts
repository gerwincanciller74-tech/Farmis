import { Request, Response } from 'express';
import { CropService } from '../services/cropService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class CropController {
  static async getCrops(req: Request, res: Response) {
    try {
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : undefined;
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const status = req.query.status as string | undefined;

      // If farmId is specified, verify access
      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      const crops = await CropService.getCrops({ farmId, status, farmerId: farmerId || undefined });
      return sendSuccess(res, crops, 'Crops retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async getCropById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid crop ID', 400);
      }

      const canAccess = await AuthCheck.canAccessCrop(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized access to this crop record', 403);
      }

      const crop = await CropService.getCropById(id);
      if (!crop) {
        return sendError(res, 'Crop not found', 404);
      }
      return sendSuccess(res, crop, 'Crop details retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createCrop(req: Request, res: Response) {
    try {
      const { farmId, name, variety, areaPlantedHectares, plantingDate, expectedHarvestDate, status, notes } =
        req.body;

      if (!farmId || !name || name.trim().length === 0) {
        return sendError(res, 'Farm ID and crop name are required', 400);
      }

      const numericArea = Number(areaPlantedHectares);
      if (isNaN(numericArea) || numericArea <= 0) {
        return sendError(res, 'Planted area must be a positive number of hectares', 400);
      }

      const canAccess = await AuthCheck.canAccessFarm(Number(farmId), req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to add crops to this farm', 403);
      }

      const crop = await CropService.createCrop({
        farmId: Number(farmId),
        name: name.trim(),
        variety: variety?.trim() || '',
        areaPlantedHectares: numericArea,
        plantingDate: plantingDate || new Date().toISOString().split('T')[0],
        expectedHarvestDate,
        status: status || 'Growing',
        notes: notes?.trim() || '',
      });

      return sendSuccess(res, crop, 'Crop created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateCrop(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid crop ID', 400);
      }

      const canAccess = await AuthCheck.canAccessCrop(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to modify this crop record', 403);
      }

      if (req.body.yieldKg !== undefined && req.body.yieldKg !== null) {
        const yieldVal = Number(req.body.yieldKg);
        if (isNaN(yieldVal) || yieldVal < 0) {
          return sendError(res, 'Yield must be a non-negative number', 400);
        }
      }

      const updated = await CropService.updateCrop(id, req.body);
      if (!updated) {
        return sendError(res, 'Crop not found', 404);
      }
      return sendSuccess(res, updated, 'Crop updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteCrop(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid crop ID', 400);
      }

      const canAccess = await AuthCheck.canAccessCrop(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this crop record', 403);
      }

      const deleted = await CropService.deleteCrop(id);
      if (!deleted) {
        return sendError(res, 'Crop not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Crop deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
