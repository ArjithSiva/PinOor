import express from 'express';
import cors from 'cors';
import { env, getServiceStatus } from './env.js';

export function createApp() {
  const app = express();

  const allowedOrigins = env.webOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server / curl requests with no Origin header
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'pinoor-api',
      phase: 'foundation',
      environment: env.nodeEnv,
      configured: getServiceStatus()
    });
  });

  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: 'Route not found' });
  });

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err.message === 'Origin not allowed by CORS' ? 403 : 500;
    res.status(status).json({
      ok: false,
      error: env.nodeEnv === 'production' ? 'Internal server error' : err.message
    });
  });

  return app;
}
