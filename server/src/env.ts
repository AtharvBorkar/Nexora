import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root in both dev (server/src) and prod (dist-server)
const envCandidates = [
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../../.env'),
  path.resolve(process.cwd(), '.env'),
];
const envPath = envCandidates.find((p) => fs.existsSync(p));
dotenv.config(envPath ? { path: envPath } : undefined);

function isPlaceholder(value: string): boolean {
  const v = value.trim();
  return (
    !v ||
    v.includes('your-project-ref') ||
    v.includes('your-service-role-secret-key') ||
    v.includes('change-this-to-a-strong-password') ||
    v.includes('replace-with-32-plus-random-chars')
  );
}

const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim();
const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
const adminPassword = (process.env.ADMIN_PASSWORD ?? '').trim();
const adminSessionSecret = (process.env.ADMIN_SESSION_SECRET ?? '').trim();
const smtpHost = (process.env.SMTP_HOST ?? '').trim();
const smtpUser = (process.env.SMTP_USER ?? '').trim();
const smtpPass = (process.env.SMTP_PASS ?? '').trim();

export const env = {
  port: Number(process.env.PORT ?? 4000) || 4000,
  nodeEnv: (process.env.NODE_ENV ?? 'development').trim(),
  isProd: (process.env.NODE_ENV ?? 'development').trim() === 'production',
  frontendOrigin: (process.env.FRONTEND_ORIGIN ?? 'http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  supabaseUrl,
  supabaseServiceRoleKey,
  supabaseStorageBucket: (process.env.SUPABASE_STORAGE_BUCKET ?? 'resumes').trim(),
  isSupabaseConfigured: !isPlaceholder(supabaseUrl) && !isPlaceholder(supabaseServiceRoleKey),

  adminPassword,
  adminSessionSecret,
  isAdminConfigured:
    !isPlaceholder(adminPassword) &&
    adminSessionSecret.length >= 16 &&
    !isPlaceholder(adminSessionSecret),

  smtpHost,
  smtpPort: Number(process.env.SMTP_PORT ?? 587) || 587,
  smtpSecure: (process.env.SMTP_SECURE ?? 'false').toLowerCase() === 'true',
  smtpUser,
  smtpPass,
  smtpFrom: (process.env.SMTP_FROM ?? 'Nexora Careers <careers@nexorapvt.com>').trim(),
  careersNotifyEmail: (process.env.CAREERS_NOTIFY_EMAIL ?? '').trim(),
  isSmtpConfigured: Boolean(smtpHost && smtpUser && smtpPass),
};
