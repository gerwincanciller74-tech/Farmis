import { Request, Response } from 'express';
import { ReportService } from '../services/reportService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class ReportController {
  static async getSummary(req: Request, res: Response) {
    try {
      const isFarmer = req.user?.role === 'farmer';
      const farmerId = isFarmer
        ? req.user?.farmerId
        : req.query.farmerId
        ? Number(req.query.farmerId)
        : undefined;

      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm report', 403);
        }
      }

      const summary = await ReportService.getSummary(farmerId || undefined, farmId);
      return sendSuccess(res, summary, 'Summary report generated');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
