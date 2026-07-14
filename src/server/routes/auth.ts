import { Router } from 'express';
import { authenticateToken } from '../auth.js';
import { authController } from '../controllers/auth.js';

export const authRouter = Router();

// Auth: Login
authRouter.post('/login', authController.login);

// Auth: Refresh Session
authRouter.post('/refresh', authenticateToken, authController.refresh);

// Auth: Logout
authRouter.post('/logout', authenticateToken, authController.logout);

// Auth: Update Profile
authRouter.put('/profile', authenticateToken, authController.updateProfile);

// Auth: Me
authRouter.get('/me', authenticateToken, authController.me);
