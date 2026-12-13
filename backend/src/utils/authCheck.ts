import { AuthenticatedUser } from '../middlewares/authMiddleware';
import { JsonDbService } from '../services/jsonDbService';

export class AuthCheck {
  /**
   * Checks whether the authenticated user has permission to manage the given farm.
   * Admins have universal permission. Farmers must own the farm.
   */
  static async canAccessFarm(farmId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (!user.farmerId) return false;

    const farm = await JsonDbService.findById<any>('farms', Number(farmId));
    if (!farm) return false;

    return farm.farmerId === user.farmerId;
  }

  /**
   * Checks whether a crop belongs to a farm owned by the user.
   */
  static async canAccessCrop(cropId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const crop = await JsonDbService.findById<any>('crops', Number(cropId));
    if (!crop) return false;

    return await this.canAccessFarm(crop.farmId, user);
  }

  /**
   * Checks whether a livestock record belongs to a farm owned by the user.
   */
  static async canAccessLivestock(livestockId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const animal = await JsonDbService.findById<any>('livestock', Number(livestockId));
    if (!animal) return false;

    return await this.canAccessFarm(animal.farmId, user);
  }

  /**
   * Checks whether a livestock health record belongs to a farm owned by the user.
   */
  static async canAccessHealthRecord(healthId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const record = await JsonDbService.findById<any>('healthRecords', Number(healthId));
    if (!record) return false;

    return await this.canAccessLivestock(record.livestockId, user);
  }

  /**
   * Checks whether a pregnancy record belongs to a farm owned by the user.
   */
  static async canAccessPregnancy(pregnancyId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const record = await JsonDbService.findById<any>('pregnancyRecords', Number(pregnancyId));
    if (!record) return false;

    return await this.canAccessLivestock(record.livestockId, user);
  }

  /**
   * Checks whether an activity belongs to a farm owned by the user.
   */
  static async canAccessActivity(activityId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const activity = await JsonDbService.findById<any>('activities', Number(activityId));
    if (!activity) return false;

    return await this.canAccessFarm(activity.farmId, user);
  }

  /**
   * Checks whether an inventory supply item belongs to the user.
   */
  static async canAccessInput(inputId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const input = await JsonDbService.findById<any>('inputs', Number(inputId));
    if (!input) return false;

    return input.farmerId === user.farmerId;
  }

  /**
   * Checks whether a financial transaction belongs to a farm owned by the user.
   */
  static async canAccessFinance(financeId: number, user?: AuthenticatedUser): Promise<boolean> {
    if (!user) return false;
    if (user.role === 'admin') return true;

    const record = await JsonDbService.findById<any>('financialRecords', Number(financeId));
    if (!record) return false;

    return await this.canAccessFarm(record.farmId, user);
  }
}
