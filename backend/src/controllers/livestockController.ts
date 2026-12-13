import { Request, Response } from 'express';
import { LivestockService } from '../services/livestockService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class LivestockController {
  static async getLivestock(req: Request, res: Response) {
    try {
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : undefined;
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const status = req.query.status as string | undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      const items = await LivestockService.getLivestock({
        farmId,
        status,
        farmerId: farmerId || undefined,
      });
      return sendSuccess(res, items, 'Livestock retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async getLivestockById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid livestock ID', 400);
      }

      const canAccess = await AuthCheck.canAccessLivestock(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized access to this livestock record', 403);
      }

      const animal = await LivestockService.getLivestockById(id);
      if (!animal) {
        return sendError(res, 'Livestock not found', 404);
      }
      return sendSuccess(res, animal, 'Livestock details retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createLivestock(req: Request, res: Response) {
    try {
      const { farmId, tagNumber, name, type, breed, birthDate, gender, status, notes } = req.body;
      if (!farmId || !tagNumber || !type) {
        return sendError(res, 'Farm ID, tag number, and type are required', 400);
      }

      const canAccess = await AuthCheck.canAccessFarm(Number(farmId), req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to add livestock to this farm', 403);
      }

      const animal = await LivestockService.createLivestock({
        farmId: Number(farmId),
        tagNumber: tagNumber.trim(),
        name: name?.trim() || tagNumber.trim(),
        type: type.trim(),
        breed: breed?.trim() || 'Standard',
        birthDate,
        gender,
        status: status || 'Healthy',
        notes: notes?.trim() || '',
      });

      return sendSuccess(res, animal, 'Livestock registered successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateLivestock(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid livestock ID', 400);
      }

      const canAccess = await AuthCheck.canAccessLivestock(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to modify this livestock record', 403);
      }

      const updated = await LivestockService.updateLivestock(id, req.body);
      if (!updated) {
        return sendError(res, 'Livestock not found', 404);
      }
      return sendSuccess(res, updated, 'Livestock updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteLivestock(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid livestock ID', 400);
      }

      const canAccess = await AuthCheck.canAccessLivestock(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this livestock record', 403);
      }

      const deleted = await LivestockService.deleteLivestock(id);
      if (!deleted) {
        return sendError(res, 'Livestock not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Livestock removed successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async addHealthRecord(req: Request, res: Response) {
    try {
      const livestockId = Number(req.params.id);
      if (isNaN(livestockId) || livestockId <= 0) {
        return sendError(res, 'Invalid livestock ID', 400);
      }

      const canAccess = await AuthCheck.canAccessLivestock(livestockId, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to add health events to this animal', 403);
      }

      const { date, type, description, treatmentCost, administeredBy, nextDueDate, notes } =
        req.body;

      if (!type || !description) {
        return sendError(res, 'Type and description are required', 400);
      }

      const numericCost = Number(treatmentCost || 0);
      if (isNaN(numericCost) || numericCost < 0) {
        return sendError(res, 'Treatment cost must be a non-negative number', 400);
      }

      const record = await LivestockService.addHealthRecord({
        livestockId,
        date,
        type,
        description,
        treatmentCost: numericCost,
        administeredBy,
        nextDueDate,
        notes,
      });

      return sendSuccess(res, record, 'Health record added successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteHealthRecord(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid health record ID', 400);
      }

      const canAccess = await AuthCheck.canAccessHealthRecord(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this health record', 403);
      }

      const deleted = await LivestockService.deleteHealthRecord(id);
      if (!deleted) {
        return sendError(res, 'Health record not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Health record deleted');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  // Pregnancy Monitoring Endpoints
  static async getPregnancies(req: Request, res: Response) {
    try {
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : undefined;
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const livestockId = req.query.livestockId ? Number(req.query.livestockId) : undefined;
      const status = req.query.status as string | undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      if (livestockId) {
        const canAccess = await AuthCheck.canAccessLivestock(livestockId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this livestock record', 403);
        }
      }

      const records = await LivestockService.getPregnancies({
        farmId,
        status,
        farmerId: farmerId || undefined,
        livestockId,
      });

      return sendSuccess(res, records, 'Pregnancy records retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async addPregnancyRecord(req: Request, res: Response) {
    try {
      const paramLivestockId = req.params.id ? Number(req.params.id) : undefined;
      const livestockId = paramLivestockId || Number(req.body.livestockId);

      if (!livestockId || isNaN(livestockId) || livestockId <= 0) {
        return sendError(res, 'Valid livestock ID is required', 400);
      }

      const canAccess = await AuthCheck.canAccessLivestock(livestockId, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to add pregnancy monitoring to this animal', 403);
      }

      const { breedingDate, expectedDueDate, status, sireInfo, vetCheckDate, notes } = req.body;
      if (!breedingDate) {
        return sendError(res, 'Breeding date is required', 400);
      }

      const record = await LivestockService.addPregnancyRecord({
        livestockId,
        breedingDate,
        expectedDueDate,
        status,
        sireInfo,
        vetCheckDate,
        notes,
      });

      return sendSuccess(res, record, 'Pregnancy record created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updatePregnancyRecord(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid pregnancy record ID', 400);
      }

      const canAccess = await AuthCheck.canAccessPregnancy(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to update this pregnancy record', 403);
      }

      if (
        req.body.offspringCount !== undefined &&
        req.body.offspringCount !== null &&
        req.body.offspringCount !== ''
      ) {
        const count = Number(req.body.offspringCount);
        if (isNaN(count) || count < 0) {
          return sendError(res, 'Offspring count must be a non-negative number', 400);
        }
      }

      const updated = await LivestockService.updatePregnancyRecord(id, req.body);
      if (!updated) {
        return sendError(res, 'Pregnancy record not found', 404);
      }
      return sendSuccess(res, updated, 'Pregnancy record updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deletePregnancyRecord(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid pregnancy record ID', 400);
      }

      const canAccess = await AuthCheck.canAccessPregnancy(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this pregnancy record', 403);
      }

      const deleted = await LivestockService.deletePregnancyRecord(id);
      if (!deleted) {
        return sendError(res, 'Pregnancy record not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Pregnancy record deleted');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
