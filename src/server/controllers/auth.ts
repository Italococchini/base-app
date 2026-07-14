import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, AuthRequest } from '../auth.js';
import { loginSchema } from '../schema.js';
import { redis } from '../redis.js';
import { UserDao, RoleDao } from '../dao.js';

export const authController = {
  async login(req: AuthRequest, res: Response) {
    try {
      const { email, password, fingerprint } = loginSchema.parse(req.body);
      
      const user = await UserDao.getUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ error: 'Credenciales inválidas o usuario inactivo' });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }
      
      const maxSessions = parseInt(process.env.MAX_SIMULTANEOUS_SESSIONS || '2', 10);
      const timeoutSeconds = parseInt(process.env.SESSION_TIMEOUT_SECONDS || '60', 10);
      
      const activeKeys = await redis.keys(`session:${user.id}:*`);
      const sessionKey = `session:${user.id}:${fingerprint}`;
      
      if (!activeKeys.includes(sessionKey) && activeKeys.length >= maxSessions) {
        return res.status(403).json({ error: 'Límite de pantallas simultáneas alcanzado' });
      }
      
      await redis.set(sessionKey, 'active', 'EX', timeoutSeconds);
      
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, fingerprint },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });
      
      const permissions = await RoleDao.getRolePermissionsByName(user.role);
      
      res.json({ 
        message: 'Login exitoso', 
        user: { id: user.id, name: user.name, email: user.email, role: user.role, permissions } 
      });
    } catch (error: any) {
      res.status(400).json({ error: error.errors || error.message });
    }
  },

  async refresh(req: AuthRequest, res: Response) {
    const fingerprint = req.headers['x-device-fingerprint'] as string;
    const timeoutSeconds = parseInt(process.env.SESSION_TIMEOUT_SECONDS || '60', 10);
    
    if (req.user && fingerprint) {
      await redis.set(`session:${req.user.id}:${fingerprint}`, 'active', 'EX', timeoutSeconds);
      res.json({ message: 'Session refreshed' });
    } else {
      res.status(400).json({ error: 'Bad request' });
    }
  },

  async logout(req: AuthRequest, res: Response) {
    const fingerprint = req.headers['x-device-fingerprint'];
    
    if (req.user && fingerprint) {
      await redis.del(`session:${req.user.id}:${fingerprint}`);
    }

    res.clearCookie('token');
    res.json({ message: 'Logout exitoso' });
  },

  async me(req: AuthRequest, res: Response) {
    try {
      const user = await UserDao.getUserById(req.user?.id as number);
      if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
      const permissions = await RoleDao.getRolePermissionsByName(user.role);
      res.json({ ...user, permissions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateProfile(req: AuthRequest, res: Response) {
    try {
      const { name, email, password } = req.body;
      const user = await UserDao.getUserById(req.user?.id as number);
      
      if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

      await UserDao.updateUser(user.id, name || user.name, email || user.email, user.role, user.active);
      
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        await UserDao.updatePassword(user.id, hashedPassword);
      }
      
      res.json({ message: 'Perfil actualizado exitosamente' });
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
      res.status(500).json({ error: error.message });
    }
  }
};
