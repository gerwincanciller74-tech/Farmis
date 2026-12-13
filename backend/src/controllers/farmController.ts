import { Request, Response } from 'express';
import { FarmService } from '../services/farmService';
import { sendSuccess, sendError } from '../utils/responseHelper';

export class FarmController {
  static async getFarms(req: Request, res: Response) {
    try {
      const isFarmer = req.user?.role === 'farmer';
      const farmerId = isFarmer
        ? req.user?.farmerId
        : req.query.farmerId
        ? Number(req.query.farmerId)
        : null;

      const farms = await FarmService.getFarms(farmerId);
      return sendSuccess(res, farms, 'Farms retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async getFarmById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const farm = await FarmService.getFarmById(id);
      if (!farm) {
        return sendError(res, 'Farm not found', 404);
      }

      // Security check: farmer can only view own farm
      if (req.user?.role === 'farmer' && farm.farmerId !== req.user.farmerId) {
        return sendError(res, 'Unauthorized access to this farm', 403);
      }

      return sendSuccess(res, farm, 'Farm details retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createFarm(req: Request, res: Response) {
    try {
      const { name, location, sizeHectares, soilType, soilDescription, status, description } = req.body;
      let farmerId = req.body.farmerId;

      if (req.user?.role === 'farmer') {
        farmerId = req.user.farmerId;
      }

      if (!name) {
        return sendError(res, 'Farm name is required', 400);
      }

      if (!farmerId) {
        return sendError(res, 'Associated farmer ID is required', 400);
      }

      const farm = await FarmService.createFarm({
        farmerId,
        name,
        location,
        sizeHectares,
        soilType,
        soilDescription,
        status,
        description,
      });

      return sendSuccess(res, farm, 'Farm created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateFarm(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const existing = await FarmService.getFarmById(id);
      if (!existing) {
        return sendError(res, 'Farm not found', 404);
      }

      if (req.user?.role === 'farmer' && existing.farmerId !== req.user.farmerId) {
        return sendError(res, 'Unauthorized to edit this farm', 403);
      }

      const updated = await FarmService.updateFarm(id, req.body);
      return sendSuccess(res, updated, 'Farm updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteFarm(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const existing = await FarmService.getFarmById(id);
      if (!existing) {
        return sendError(res, 'Farm not found', 404);
      }

      if (req.user?.role === 'farmer' && existing.farmerId !== req.user.farmerId) {
        return sendError(res, 'Unauthorized to delete this farm', 403);
      }

      const deleted = await FarmService.deleteFarm(id);
      return sendSuccess(res, { deleted }, 'Farm deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
