import { Router } from 'express';

import { authRouter } from './auth.js';
import { usersRouter } from './users.js';
import { rolesRouter } from './roles.js';
import { setupController } from '../controllers/setup.js';

export const apiRouter = Router();

// Setup endpoint
apiRouter.post('/setup', setupController.init);

// Mount modular routers
apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/roles', rolesRouter);
