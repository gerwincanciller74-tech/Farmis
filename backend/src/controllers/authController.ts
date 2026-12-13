import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { sendSuccess, sendError } from '../utils/responseHelper';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return sendError(res, 'Username and password are required', 400);
      }

      const session = await UserService.login(username, password);
      if (!session) {
        return sendError(res, 'Invalid username or password', 401);
      }

      return sendSuccess(res, session, 'Login successful');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { username, password, fullName, contactNumber, email, address } = req.body;

      if (!username || username.trim().length < 3) {
        return sendError(res, 'Username must be at least 3 characters long', 400);
      }

      if (!password || password.length < 4) {
        return sendError(res, 'Password must be at least 4 characters long', 400);
      }

      if (!fullName || fullName.trim().length === 0) {
        return sendError(res, 'Full name is required for registration', 400);
      }

      const createdUser = await UserService.createUser({
        username: username.trim(),
        password,
        role: 'farmer',
        fullName: fullName.trim(),
        contactNumber: contactNumber?.trim() || '',
        email: email?.trim() || '',
        address: address?.trim() || '',
      });

      // Automatically log the new user in
      const session = await UserService.login(createdUser.username, password);

      return sendSuccess(res, session, 'Registration successful! Welcome to FarmMIS.', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  static async me(req: Request, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'Not authenticated', 401);
      }

      const profile = await UserService.getUserProfile(req.user.id);
      if (!profile) {
        return sendError(res, 'User profile not found', 404);
      }

      return sendSuccess(res, profile, 'Profile retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 500);
    }
  }

  static async logout(req: Request, res: Response) {
    return sendSuccess(res, null, 'Logged out successfully');
  }
}
