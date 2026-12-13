import { Request, Response } from 'express';
import { ActivityService } from '../services/activityService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class ActivityController {
  static async getActivities(req: Request, res: Response) {
    try {
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : undefined;
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const search = req.query.search as string | undefined;
      const activityType = req.query.activityType as string | undefined;
      const status = req.query.status as string | undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      const activities = await ActivityService.getActivities({
        farmId,
        search,
        activityType,
        status,
        farmerId: farmerId || undefined,
      });

      return sendSuccess(res, activities, 'Activities retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createActivity(req: Request, res: Response) {
    try {
      const { farmId, activityType, cropId, livestockId, date, description, laborCost, status } =
        req.body;

      if (!farmId || !activityType || !description || description.trim().length === 0) {
        return sendError(res, 'Farm ID, activity type, and description are required', 400);
      }

      const canAccess = await AuthCheck.canAccessFarm(Number(farmId), req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to record activities for this farm', 403);
      }

      const numericLabor = Number(laborCost || 0);
      if (isNaN(numericLabor) || numericLabor < 0) {
        return sendError(res, 'Labor cost must be a non-negative number', 400);
      }

      const activity = await ActivityService.createActivity({
        farmId: Number(farmId),
        activityType,
        cropId: cropId ? Number(cropId) : null,
        livestockId: livestockId ? Number(livestockId) : null,
        date,
        description: description.trim(),
        laborCost: numericLabor,
        status: status || 'Completed',
      });

      return sendSuccess(res, activity, 'Activity logged successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateActivity(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid activity ID', 400);
      }

      const canAccess = await AuthCheck.canAccessActivity(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to modify this activity log', 403);
      }

      if (req.body.laborCost !== undefined) {
        const cost = Number(req.body.laborCost);
        if (isNaN(cost) || cost < 0) {
          return sendError(res, 'Labor cost must be a non-negative number', 400);
        }
      }

      const updated = await ActivityService.updateActivity(id, req.body);
      if (!updated) {
        return sendError(res, 'Activity not found', 404);
      }
      return sendSuccess(res, updated, 'Activity updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteActivity(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid activity ID', 400);
      }

      const canAccess = await AuthCheck.canAccessActivity(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this activity log', 403);
      }

      const deleted = await ActivityService.deleteActivity(id);
      if (!deleted) {
        return sendError(res, 'Activity not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Activity deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
