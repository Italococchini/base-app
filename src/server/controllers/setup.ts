import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { UserDao } from '../dao.js';
import { migrationSql } from '../migrations.js';

export const setupController = {
  async init(req: Request, res: Response) {
    try {
      await query(migrationSql);
      
      // Create default admin if no users exist
      const userCount = await UserDao.countUsers();
      if (userCount === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await UserDao.createUser('Admin', 'admin@example.com', hashedPassword, 'admin', true);
      }
      
      res.json({ message: 'Database initialized successfully. Default admin: admin@example.com / admin123' });
    } catch (error: any) {
      console.error('Setup error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};
