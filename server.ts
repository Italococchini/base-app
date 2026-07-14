import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import cookieParser from 'cookie-parser';
import { apiRouter } from './src/server/routes/index.js';
import { query } from './src/server/db.js';
import { migrationSql } from './src/server/migrations.js';
import { UserDao } from './src/server/dao.js';
import bcrypt from 'bcryptjs';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // === DB Setup ===
  try {
    console.log('Running database migrations...');
    await query(migrationSql);
    const userCount = await UserDao.countUsers();
    if (userCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await UserDao.createUser('Admin', 'admin@example.com', hashedPassword, 'admin', true);
      console.log('Created default admin user');
    }
  } catch (err) {
    console.error('Failed to run database migrations:', err);
  }

  // === API Routes ===
  app.use('/api', apiRouter);

  // === Vite Middleware for SPA ===
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
