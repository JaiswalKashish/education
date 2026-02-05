import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '../types/models.js';

const secret = process.env.JWT_SECRET || 'gram-seva-secret';

export interface AuthRequest extends Request { user?: { id: string; role: Role; name: string; areas: string[]; }; }

export const authRequired = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '') || '';
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.user = jwt.verify(token, secret) as AuthRequest['user'];
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const roleRequired = (...roles: Role[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  return next();
};

export const signToken = (payload: {id: string; role: Role; name: string; areas: string[]}) => jwt.sign(payload, secret, { expiresIn: '10h' });
