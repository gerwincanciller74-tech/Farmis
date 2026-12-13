import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { sendSuccess, sendError } from '../utils/responseHelper';

export class UserController {
  static async getAllUsers(req: Request, res: Response) {
    try {
      const users = await UserService.getAllUsers();
      return sendSuccess(res, users, 'Users retrieved successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async createUser(req: Request, res: Response) {
    try {
      const { username, password, role, fullName, contactNumber, email, address } = req.body;
      if (!username) {
        return sendError(res, 'Username is required', 400);
      }

      const newUser = await UserService.createUser({
        username,
        password: password || 'farmer123',
        role: role || 'farmer',
        fullName,
        contactNumber,
        email,
        address,
      });

      return sendSuccess(res, newUser, 'User created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async deleteUser(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (req.user && req.user.id === id) {
        return sendError(res, 'You cannot delete your own active administrator account', 400);
      }

      const deleted = await UserService.deleteUser(id);
      if (!deleted) {
        return sendError(res, 'User not found', 404);
      }

      return sendSuccess(res, null, 'User deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }
}
