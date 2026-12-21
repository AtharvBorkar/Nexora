import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';
import { adminRouter } from './routes/admin.js';
import { publicRouter } from './routes/public.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust first proxy when deployed (Render, Railway, Fly, Nginx)
if (env.isProd) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.frontendOrigin.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// API routes
app.use('/api', publicRouter);
app.use('/api/admin', adminRouter);

// Serve built frontend in production (supports SPA routing including /admin)
const distCandidates = [
  path.resolve(__dirname, '../dist'),
  path.resolve(__dirname, '../../dist'),
  path.resolve(process.cwd(), 'dist'),
];
const distDir = distCandidates.find((p) => fs.existsSync(p));
if (distDir) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api(\/|$)).*/, (_req: Request, res: Response) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// 404 for unknown API paths
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Central error handler (Multer errors, CORS, unexpected failures)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        error: 'File exceeds the 5 MB limit. Please upload a smaller PDF.',
        fieldErrors: { resume: 'File exceeds the 5 MB limit. Please upload a smaller PDF.' },
      });
      return;
    }
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof Error) {
    if (err.message.includes('Only PDF resumes')) {
      res.status(400).json({
        error: err.message,
        fieldErrors: { resume: err.message },
      });
      return;
    }
    if (err.message.includes('not allowed by CORS')) {
      res.status(403).json({ error: 'Forbidden origin.' });
      return;
    }
    console.error('[server] Unhandled error:', err.message);
  }

  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(env.port, '127.0.0.1', () => {
  console.log(`\nNexora Internships API listening on http://127.0.0.1:${env.port}`);
  console.log(
    `  Supabase: ${env.isSupabaseConfigured ? 'connected' : 'not configured (add keys to .env)'}`
  );
  console.log(
    `  Admin:    ${env.isAdminConfigured ? 'enabled (/admin)' : 'not configured (set ADMIN_PASSWORD & ADMIN_SESSION_SECRET)'}`
  );
  console.log(
    `  SMTP:     ${env.isSmtpConfigured ? 'live' : 'preview mode (console logs only)'}\n`
  );
});
