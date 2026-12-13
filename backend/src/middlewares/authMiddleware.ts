import { Request, Response, NextFunction } from 'express';
import { JsonDbService } from '../services/jsonDbService';
import { sendError } from '../utils/responseHelper';

export interface AuthenticatedUser {
  id: number;
  username: string;
  role: 'admin' | 'farmer';
  farmerId?: number | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || (req.headers['x-user-id'] as string);
  
  if (!authHeader) {
    return sendError(res, 'Authentication required. Please log in.', 401);
  }

  try {
    let userId: number | null = null;

    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      // Prototype token format: "proto_token_<id>" or just numeric id
      const parts = token.split('_');
      const candidateId = Number(parts[parts.length - 1]);
      if (!isNaN(candidateId)) {
        userId = candidateId;
      }
    } else {
      const candidateId = Number(authHeader);
      if (!isNaN(candidateId)) {
        userId = candidateId;
      }
    }

    if (!userId) {
      return sendError(res, 'Invalid authentication token.', 401);
    }

    const users = await JsonDbService.read<any>('users');
    const user = users.find((u) => u.id === userId);

    if (!user) {
      return sendError(res, 'User session not found or expired.', 401);
    }

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      farmerId: user.farmerId || null,
    };

    next();
  } catch (error: any) {
    return sendError(res, 'Authentication failed', 401, error.message);
  }
};

export const requireRole = (role: 'admin' | 'farmer') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Unauthorized. Please login.', 401);
    }
    if (req.user.role !== role && req.user.role !== 'admin') {
      return sendError(res, `Forbidden. Requires ${role} role permissions.`, 403);
    }
    next();
  };
};
