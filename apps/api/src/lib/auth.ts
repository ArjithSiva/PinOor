import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import { env, isProduction } from '../env.js';

export const SESSION_COOKIE_NAME = 'pinoor_mod_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface ModeratorSession {
  email: string;
  role: 'moderator';
  exp: number;
}

export interface AuthConfig {
  adminEmail: string;
  adminPasswordHash: string;
  sessionSecret: string;
}

export function getAuthConfig(): AuthConfig {
  return {
    adminEmail: env.adminEmail,
    adminPasswordHash: env.adminPasswordHash,
    sessionSecret: env.sessionSecret
  };
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createSessionToken(email: string, secret: string): string {
  const payload: ModeratorSession = {
    email,
    role: 'moderator',
    exp: Date.now() + SESSION_TTL_MS
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): ModeratorSession | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as ModeratorSession;
    if (parsed.role !== 'moderator' || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    if (typeof parsed.email !== 'string' || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

export function setSessionCookie(res: Response, token: string): void {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (isProduction) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(res: Response): void {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isProduction) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export async function verifyModeratorCredentials(
  email: string,
  password: string,
  config: AuthConfig
): Promise<boolean> {
  if (!config.adminEmail || !config.adminPasswordHash || !config.sessionSecret) return false;
  if (email.trim().toLowerCase() !== config.adminEmail.trim().toLowerCase()) return false;
  return bcrypt.compare(password, config.adminPasswordHash);
}

export function requireModerator(getConfig: () => AuthConfig = getAuthConfig) {
  return (req: Request, res: Response, next: NextFunction) => {
    const config = getConfig();
    if (!config.sessionSecret) {
      res.status(503).json({ ok: false, error: 'Moderator authentication not configured' });
      return;
    }
    const cookies = parseCookieHeader(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    const session = token ? verifySessionToken(token, config.sessionSecret) : null;
    if (!session) {
      res.status(401).json({ ok: false, error: 'Moderator sign-in required' });
      return;
    }
    (req as Request & { moderator?: ModeratorSession }).moderator = session;
    next();
  };
}
