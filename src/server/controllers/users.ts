import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../auth.js';
import { userSchema } from '../schema.js';
import { UserDao } from '../dao.js';

export const userController = {
  async list(req: AuthRequest, res: Response) {
    try {
      const users = await UserDao.getAllUsers();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req: AuthRequest, res: Response) {
    try {
      const data = userSchema.parse(req.body);
      
      if (!data.password) {
        return res.status(400).json({ error: 'La contraseña es obligatoria para nuevos usuarios' });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      const id = await UserDao.createUser(data.name, data.email, hashedPassword, data.role, data.active);
      
      res.status(201).json({ id, message: 'Usuario creado exitosamente' });
    } catch (error: any) {
      if (error.code === '23505') { // unique violation
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
      res.status(400).json({ error: error.errors || error.message });
    }
  },

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const data = userSchema.parse(req.body);
      
      await UserDao.updateUser(parseInt(id), data.name, data.email, data.role, data.active);
      
      // If password is provided, update it separately
      if (data.password) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        await UserDao.updatePassword(parseInt(id), hashedPassword);
      }
      
      res.json({ message: 'Usuario actualizado exitosamente' });
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'El email ya está registrado por otro usuario' });
      }
      res.status(400).json({ error: error.errors || error.message });
    }
  },

  async remove(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      
      if (req.user?.id.toString() === id) {
        return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
      }
      
      await UserDao.deleteUser(parseInt(id));
      res.json({ message: 'Usuario eliminado exitosamente' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
