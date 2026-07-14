import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { redis } from './redis.js';
import { RoleDao } from './dao.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
    fingerprint?: string;
  };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
  const clientFingerprint = req.headers['x-device-fingerprint'] as string;

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado, token requerido' });
  }

  if (!clientFingerprint) {
    return res.status(400).json({ error: 'Fingerprint requerido' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    
    if (verified.fingerprint && verified.fingerprint !== clientFingerprint) {
       return res.status(403).json({ error: 'Token no válido para este dispositivo' });
    }
    
    const sessionActive = await redis.get(`session:${verified.id}:${clientFingerprint}`);
    if (!sessionActive) {
      return res.status(401).json({ error: 'Sesión expirada o cerrada' });
    }
    
    req.user = verified;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Token no válido o expirado' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'No tienes los permisos necesarios' });
    }
    next();
  };
};

export const requirePermission = (permissions: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(403).json({ error: 'No tienes los permisos necesarios', code: 'FORBIDDEN' });
    }
    
    try {
      const rolePermissions = await RoleDao.getRolePermissionsByName(req.user.role);
      const hasPermission = permissions.every(p => rolePermissions.includes(p));
      
      if (!hasPermission) {
        return res.status(403).json({ error: 'No tienes los permisos necesarios', code: 'FORBIDDEN' });
      }
      next();
    } catch (err) {
      return res.status(500).json({ error: 'Error al verificar permisos' });
    }
  };
};
