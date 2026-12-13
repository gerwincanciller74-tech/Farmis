import { Request, Response } from 'express';
import { FinanceService } from '../services/financeService';
import { sendSuccess, sendError } from '../utils/responseHelper';
import { AuthCheck } from '../utils/authCheck';

export class FinanceController {
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await FinanceService.getCategories();
      return sendSuccess(res, categories, 'Categories retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async getRecords(req: Request, res: Response) {
    try {
      const farmerId = req.user?.role === 'farmer' ? req.user.farmerId : undefined;
      const farmId = req.query.farmId ? Number(req.query.farmId) : undefined;
      const type = req.query.type as string | undefined;
      const categoryId = req.query.categoryId ? Number(req.query.categoryId) : undefined;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      if (farmId) {
        const canAccess = await AuthCheck.canAccessFarm(farmId, req.user);
        if (!canAccess) {
          return sendError(res, 'Unauthorized access to this farm parcel', 403);
        }
      }

      const records = await FinanceService.getFinancialRecords({
        farmId,
        type,
        categoryId,
        startDate,
        endDate,
        farmerId: farmerId || undefined,
      });

      return sendSuccess(res, records, 'Financial records retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createRecord(req: Request, res: Response) {
    try {
      const { farmId, categoryId, type, amount, date, description, reference } = req.body;
      if (!farmId || !categoryId || !type || !amount) {
        return sendError(res, 'Farm ID, Category ID, Type, and Amount are required', 400);
      }

      const numAmount = Number(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return sendError(res, 'Transaction amount must be greater than zero', 400);
      }

      const canAccess = await AuthCheck.canAccessFarm(Number(farmId), req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to add financial records to this farm', 403);
      }

      const record = await FinanceService.createFinancialRecord({
        farmId: Number(farmId),
        categoryId: Number(categoryId),
        type,
        amount: numAmount,
        date,
        description: description?.trim() || '',
        reference: reference?.trim() || '',
      });

      return sendSuccess(res, record, 'Financial record logged successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async updateRecord(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid financial record ID', 400);
      }

      const canAccess = await AuthCheck.canAccessFinance(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to modify this financial record', 403);
      }

      if (req.body.amount !== undefined) {
        const amt = Number(req.body.amount);
        if (isNaN(amt) || amt <= 0) {
          return sendError(res, 'Amount must be greater than zero', 400);
        }
      }

      const updated = await FinanceService.updateFinancialRecord(id, req.body);
      if (!updated) {
        return sendError(res, 'Record not found', 404);
      }
      return sendSuccess(res, updated, 'Financial record updated');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteRecord(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return sendError(res, 'Invalid financial record ID', 400);
      }

      const canAccess = await AuthCheck.canAccessFinance(id, req.user);
      if (!canAccess) {
        return sendError(res, 'Unauthorized to delete this financial record', 403);
      }

      const deleted = await FinanceService.deleteFinancialRecord(id);
      if (!deleted) {
        return sendError(res, 'Record not found', 404);
      }
      return sendSuccess(res, { deleted }, 'Financial record deleted');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
