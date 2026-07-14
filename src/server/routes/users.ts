import { Router } from 'express';
import { authenticateToken, requirePermission } from '../auth.js';
import { userController } from '../controllers/users.js';

export const usersRouter = Router();

// List users
usersRouter.get('/', authenticateToken, requirePermission(['users.view']), userController.list);

// Create user
usersRouter.post('/', authenticateToken, requirePermission(['users.manage']), userController.create);

// Update user
usersRouter.put('/:id', authenticateToken, requirePermission(['users.manage']), userController.update);

// Delete user
usersRouter.delete('/:id', authenticateToken, requirePermission(['users.manage']), userController.remove);
