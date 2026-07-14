import { Response } from 'express';
import { AuthRequest } from '../auth.js';
import { RoleDao } from '../dao.js';

export const roleController = {
  async list(req: AuthRequest, res: Response) {
    try {
      const roles = await RoleDao.getAllRoles();
      const permissions = await RoleDao.getAllPermissions();
      for (const role of roles) {
        role.permissions = await RoleDao.getRolePermissions(role.id);
      }
      res.json({ roles, permissions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req: AuthRequest, res: Response) {
    try {
      const { name, description, permissions } = req.body;
      
      const id = await RoleDao.createRole(name, description || '');
      if (permissions && permissions.length) {
        await RoleDao.setRolePermissions(id, permissions);
      }
      res.json({ id, message: 'Rol creado exitosamente' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, permissions } = req.body;
      
      await RoleDao.updateRole(parseInt(id), name, description || '');
      if (permissions) {
        await RoleDao.setRolePermissions(parseInt(id), permissions);
      }
      res.json({ message: 'Rol actualizado exitosamente' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },

  async remove(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      await RoleDao.deleteRole(parseInt(id));
      res.json({ message: 'Rol eliminado exitosamente' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
