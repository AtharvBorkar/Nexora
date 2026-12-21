import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from './env.js';

export const ADMIN_COOKIE_NAME = 'nexora_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', env.adminSessionSecret)
    .update(payloadB64)
    .digest('base64url');
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!env.isAdminConfigured) return false;
  const candidateHash = crypto.createHash('sha256').update(candidate).digest('hex');
  const expectedHash = crypto.createHash('sha256').update(env.adminPassword).digest('hex');
  return safeEqual(candidateHash, expectedHash);
}

export function createSessionToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !env.isAdminConfigured) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64);
  if (!safeEqual(providedSig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function extractToken(req: Request): string | undefined {
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return undefined;
}

export function isRequestAuthenticated(req: Request): boolean {
  return verifySessionToken(extractToken(req));
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!env.isAdminConfigured) {
    res.status(503).json({
      error:
        'Admin authentication is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (16+ chars) in your .env file.',
    });
    return;
  }

  if (!isRequestAuthenticated(req)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the admin console.' });
    return;
  }

  next();
}
