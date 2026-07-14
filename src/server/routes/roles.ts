import { Router } from 'express';
import { authenticateToken, requirePermission } from '../auth.js';
import { roleController } from '../controllers/roles.js';

export const rolesRouter = Router();

rolesRouter.get('/', authenticateToken, requirePermission(['roles.view']), roleController.list);

rolesRouter.post('/', authenticateToken, requirePermission(['roles.manage']), roleController.create);

rolesRouter.put('/:id', authenticateToken, requirePermission(['roles.manage']), roleController.update);

rolesRouter.delete('/:id', authenticateToken, requirePermission(['roles.manage']), roleController.remove);
