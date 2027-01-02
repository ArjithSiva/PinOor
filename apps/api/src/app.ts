import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { env, getServiceStatus } from './env.js';
import { createDefaultRateLimiter, type RateLimiter } from './db/redis.js';
import {
  createMongoRepository,
  generateComplaintId,
  toPublicComplaint,
  type ComplaintRepository
} from './db/repository.js';
import {
  appealSchema,
  complaintIdSchema,
  createComplaintSchema,
  deviceActionSchema,
  deviceIdQuerySchema,
  flagSchema,
  listQuerySchema,
  loginSchema,
  moderateComplaintSchema,
  officialRefSchema
} from './lib/validation.js';
import { findAllowedWard } from './lib/wardBoundary.js';
import {
  MAX_UPLOAD_BYTES,
  destroyCloudinaryPhoto,
  detectImageMimeFromMagicBytes,
  uploadToCloudinary,
  type PhotoUploader
} from './lib/media.js';
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  createSessionToken,
  getAuthConfig,
  parseCookieHeader,
  requireModerator,
  setSessionCookie,
  verifyModeratorCredentials,
  verifySessionToken,
  type AuthConfig
} from './lib/auth.js';
import { CATEGORY_DEPARTMENTS, type ComplaintDoc } from './types.js';

export interface AppDependencies {
  repo?: ComplaintRepository;
  rateLimiter?: RateLimiter;
  uploader?: PhotoUploader;
  photoDestroyer?: (publicId?: string) => Promise<boolean>;
  authConfig?: () => AuthConfig;
  createLimitPerHour?: number;
  uploadLimitPerHour?: number;
}

function hashDeleteToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function verifyDeleteToken(providedToken: string, storedHash: string): boolean {
  if (!providedToken || !storedHash) return false;
  const computed = hashDeleteToken(providedToken);
  const a = Buffer.from(computed, 'utf8');
  const b = Buffer.from(storedHash, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getClientIp(req: express.Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

export function createApp(deps: AppDependencies = {}) {
  const app = express();
  const repo = deps.repo ?? createMongoRepository();
  const rateLimiter = deps.rateLimiter ?? createDefaultRateLimiter();
  const uploader = deps.uploader ?? uploadToCloudinary;
  const photoDestroyer = deps.photoDestroyer ?? destroyCloudinaryPhoto;
  const authConfig = deps.authConfig ?? getAuthConfig;
  const createLimitPerHour = deps.createLimitPerHour ?? 20;
  const uploadLimitPerHour = deps.uploadLimitPerHour ?? 25;

  const allowedOrigins = env.webOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true
    })
  );

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=()');
    if (env.nodeEnv === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    if (
      req.path.startsWith('/api/auth/') ||
      req.path.startsWith('/api/moderation/') ||
      (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS')
    ) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  // Helper to validate CSRF Origin/Referer for cookie-authenticated routes
  function isCsrfOriginAllowed(req: express.Request): boolean {
    const originHeader = req.headers.origin;
    const refererHeader = req.headers.referer;
    const candidateRaw =
      typeof originHeader === 'string' && originHeader.length > 0
        ? originHeader
        : typeof refererHeader === 'string' && refererHeader.length > 0
          ? refererHeader
          : '';
    if (!candidateRaw) {
      return true;
    }
    try {
      const candidateOrigin = new URL(candidateRaw).origin;
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      const selfOrigin =
        typeof host === 'string' && host.length > 0
          ? `${String(proto).split(',')[0].trim()}://${host.split(',')[0].trim()}`
          : '';
      return allowedOrigins.includes(candidateOrigin) || Boolean(selfOrigin && candidateOrigin === selfOrigin);
    } catch {
      return false;
    }
  }

  // CSRF defense for cookie-authenticated state-changing routes (SameSite=Lax defense-in-depth).
  const verifyCsrfOrigin: express.RequestHandler = (req, res, next) => {
    if (isCsrfOriginAllowed(req)) {
      next();
      return;
    }
    res.status(403).json({ ok: false, error: 'Cross-site request blocked.' });
  };

  function isAuthorizedOwnerOrModerator(req: express.Request, storedDeleteTokenHash?: string): 'owner' | 'moderator' | 'csrf_blocked' | null {
    const headerToken = req.headers['x-delete-token'];
    if (typeof headerToken === 'string' && headerToken.trim().length >= 32 && storedDeleteTokenHash) {
      if (verifyDeleteToken(headerToken.trim(), storedDeleteTokenHash)) {
        return 'owner';
      }
    }
    const config = authConfig();
    if (config.sessionSecret) {
      const cookies = parseCookieHeader(req.headers.cookie);
      const token = cookies[SESSION_COOKIE_NAME];
      const session = token ? verifySessionToken(token, config.sessionSecret) : null;
      if (session) {
        if (!isCsrfOriginAllowed(req)) return 'csrf_blocked';
        return 'moderator';
      }
    }
    return null;
  }

  // Upload endpoint accepts raw image bytes up to MAX_UPLOAD_BYTES + 1 byte check (413 above 2 MB)
  app.post(
    '/api/uploads/photo',
    express.raw({
      type: ['image/jpeg', 'image/png', 'image/webp', 'application/octet-stream'],
      limit: MAX_UPLOAD_BYTES + 1024
    }),
    async (req, res, next) => {
      try {
        const ip = getClientIp(req);
        const rl = await rateLimiter.check(`upload:${ip}`, uploadLimitPerHour, 3600);
        if (!rl.allowed) {
          res.status(429).json({ ok: false, error: 'Too many uploads. Please try again later.' });
          return;
        }

        const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buf.length === 0) {
          res.status(400).json({ ok: false, error: 'Image body is empty.' });
          return;
        }
        if (buf.length > MAX_UPLOAD_BYTES) {
          res.status(413).json({
            ok: false,
            error: 'Photo exceeds the 2 MB upload limit.'
          });
          return;
        }

        const detectedMime = detectImageMimeFromMagicBytes(buf);
        if (!detectedMime) {
          res.status(400).json({
            ok: false,
            error: 'Invalid image format. Only JPEG, PNG, and WebP images are accepted.'
          });
          return;
        }

        const result = await uploader(buf, detectedMime);
        res.status(201).json({
          ok: true,
          url: result.url,
          photoUrl: result.url,
          photoPublicId: result.publicId,
          mimeType: result.mimeType,
          bytes: result.bytes
        });
      } catch (err) {
        const maybeErr = err as { status?: number; type?: string };
        if (maybeErr?.status === 413 || maybeErr?.type === 'entity.too.large') {
          res.status(413).json({
            ok: false,
            error: 'Photo exceeds the 2 MB upload limit.'
          });
          return;
        }
        next(err);
      }
    }
  );

  app.use(express.json({ limit: '512kb' }));

  app.get('/', (_req, res) => {
    res.json({ ok: true, service: 'pinoor-api' });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'pinoor-api',
      phase: 'phase-2-sync',
      environment: env.nodeEnv,
      configured: getServiceStatus()
    });
  });

  // Public complaint listing (excludes resolved pins older than 30 days by default)
  app.get('/api/complaints', async (req, res, next) => {
    try {
      const parsed = listQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid query parameters', issues: parsed.error.issues });
        return;
      }
      const { deviceId, ...filter } = parsed.data;
      const docs = await repo.list(filter);
      res.json({
        ok: true,
        items: docs.map((d) => toPublicComplaint(d, deviceId)),
        serverTime: new Date().toISOString()
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/complaints/:id', async (req, res, next) => {
    try {
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID' });
        return;
      }
      const doc = await repo.getById(idParsed.data);
      if (!doc || doc.hidden) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      const devParsed = deviceIdQuerySchema.safeParse(req.query.deviceId);
      const deviceId = devParsed.success ? devParsed.data : undefined;
      res.json({ ok: true, item: toPublicComplaint(doc, deviceId) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/complaints', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`create:${ip}`, createLimitPerHour, 3600);
      if (!rl.allowed) {
        res.status(429).json({
          ok: false,
          error: 'Rate limit reached. Please wait before submitting another report.'
        });
        return;
      }

      const parsed = createComplaintSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid report data', issues: parsed.error.issues });
        return;
      }
      const input = parsed.data;

      // 1. Idempotency check (safe retries from offline sync outbox)
      if (input.clientRequestId) {
        const existing = await repo.findByClientRequestId(input.clientRequestId);
        if (existing) {
          res.status(200).json({
            ok: true,
            idempotent: true,
            item: toPublicComplaint(existing, input.deviceId)
          });
          return;
        }
      }

      // 2. Server-side Ward 190/191 boundary validation
      const ward = findAllowedWard(input.lat, input.lng);
      if (!ward) {
        res.status(422).json({
          ok: false,
          error: 'Location is outside Pallikaranai Ward 190 and Ward 191.',
          code: 'OUTSIDE_WARD_BOUNDARY'
        });
        return;
      }

      // 3. Server-side duplicate guard (50 m same-category / 15 m any-category)
      const dup = await repo.findNearbyDuplicate(input.lat, input.lng, input.category);
      if (dup) {
        res.status(409).json({
          ok: false,
          error:
            dup.reason === 'same_category'
              ? 'A similar report already exists within 50 m.'
              : 'Another active report exists within 15 m.',
          code: 'DUPLICATE_NEARBY',
          distanceMeters: dup.distanceMeters,
          existing: toPublicComplaint(dup.doc, input.deviceId)
        });
        return;
      }

      const now = new Date().toISOString();
      const todayIso = now.slice(0, 10);
      const plainDeleteToken = input.deleteToken ?? crypto.randomBytes(32).toString('hex');
      const doc: ComplaintDoc = {
        id: generateComplaintId(),
        clientRequestId: input.clientRequestId,
        deleteTokenHash: hashDeleteToken(plainDeleteToken),
        title: input.title,
        category: input.category,
        department: CATEGORY_DEPARTMENTS[input.category],
        status: 'open',
        lat: input.lat,
        lng: input.lng,
        location: { type: 'Point', coordinates: [input.lng, input.lat] },
        localBody: ward.localBody,
        zone: ward.zone,
        wardId: ward.id,
        ward: ward.ward,
        area: ward.area,
        date: todayIso,
        createdAt: now,
        updatedAt: now,
        resolvedAt: null,
        votes: 1,
        upvoterDeviceIds: [],
        reporterDeviceId: input.deviceId,
        overdue: false,
        safetyHazard: Boolean(input.safetyHazard || input.category === 'hazard'),
        locationUnverified: input.locationUnverified,
        boundaryApproximate: true,
        officialRef: input.officialRef
          ? typeof input.officialRef === 'string'
            ? input.officialRef
            : {
                portal: input.officialRef.portal,
                referenceId: input.officialRef.referenceId,
                filedAt: input.officialRef.filedAt || now
              }
          : undefined,
        photoPublicId: input.photoPublicId,
        photoMode: input.photoUrl ? 'before' : 'none',
        captureMeta:
          input.captureMeta || (input.photoUrl ? 'Photo attached (metadata stripped)' : 'No photo attached'),
        evidence: input.photoUrl
          ? [{ kind: 'before', url: input.photoUrl, captureMeta: 'Photo metadata stripped', capturedAt: now }]
          : undefined,
        description: input.description,
        events: [
          {
            date: todayIso,
            status: 'open',
            note: input.isLegacyMigration
              ? 'Uploaded from device saved reports.'
              : 'Submitted to shared ward tracker.'
          }
        ],
        flags: []
      };

      await repo.create(doc);
      res.status(201).json({
        ok: true,
        deleteToken: plainDeleteToken,
        item: toPublicComplaint(doc, input.deviceId)
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/complaints/:id/upvote', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`vote:${ip}`, 120, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many requests.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = deviceActionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Valid deviceId required.' });
        return;
      }
      const result = await repo.toggleUpvote(idParsed.data, parsed.data.deviceId);
      if (result === null) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      if (result === 'self') {
        res.status(403).json({ ok: false, error: 'You cannot upvote your own report.' });
        return;
      }
      res.json({
        ok: true,
        added: result.added,
        item: toPublicComplaint(result.doc, parsed.data.deviceId)
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/complaints/:id/confirm', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`confirm:${ip}`, 30, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many requests.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = deviceActionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Valid deviceId required.' });
        return;
      }
      const result = await repo.confirmFixed(idParsed.data, parsed.data.deviceId);
      if (result === null) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      if (result === 'invalid_status') {
        res.status(409).json({ ok: false, error: 'Only issues awaiting confirmation can be confirmed.' });
        return;
      }
      res.json({ ok: true, item: toPublicComplaint(result, parsed.data.deviceId) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/complaints/:id/appeal', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`appeal:${ip}`, 20, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many requests.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = appealSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Valid deviceId and reason required.' });
        return;
      }
      const updated = await repo.submitAppeal(idParsed.data, parsed.data.deviceId, parsed.data.reason);
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      res.json({ ok: true, item: toPublicComplaint(updated, parsed.data.deviceId) });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/complaints/:id/flag', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`flag:${ip}`, 30, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many flag reports.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = flagSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Valid deviceId and reason required.' });
        return;
      }
      const updated = await repo.addFlag(idParsed.data, {
        id: crypto.randomUUID(),
        deviceId: parsed.data.deviceId,
        reason: parsed.data.reason,
        createdAt: new Date().toISOString()
      });
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      res.status(201).json({ ok: true, flaggedCount: updated.flags.length });
    } catch (err) {
      next(err);
    }
  });

  // Update official portal docket/ticket number (Owner X-Delete-Token OR Moderator cookie + CSRF)
  app.patch('/api/complaints/:id/official-ref', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`officialref:${ip}`, 30, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many requests.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = officialRefSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid official ticket details.', issues: parsed.error.issues });
        return;
      }
      const existing = await repo.getById(idParsed.data);
      if (!existing) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      const authResult = isAuthorizedOwnerOrModerator(req, existing.deleteTokenHash);
      if (authResult === 'csrf_blocked') {
        res.status(403).json({ ok: false, error: 'Cross-site request blocked.' });
        return;
      }
      if (!authResult) {
        res.status(401).json({ ok: false, error: 'Valid delete token or moderator sign-in required.' });
        return;
      }
      const updated = await repo.updateOfficialRef(idParsed.data, {
        portal: parsed.data.portal,
        referenceId: parsed.data.referenceId,
        filedAt: parsed.data.filedAt || new Date().toISOString()
      });
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      res.json({ ok: true, item: toPublicComplaint(updated) });
    } catch (err) {
      next(err);
    }
  });

  // Delete pin (Owner X-Delete-Token OR Moderator cookie + CSRF) + fail-soft Cloudinary cleanup
  app.delete('/api/complaints/:id', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`delete:${ip}`, 20, 3600);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many delete requests.' });
        return;
      }
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const existing = await repo.getById(idParsed.data);
      if (!existing) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      const authResult = isAuthorizedOwnerOrModerator(req, existing.deleteTokenHash);
      if (authResult === 'csrf_blocked') {
        res.status(403).json({ ok: false, error: 'Cross-site request blocked.' });
        return;
      }
      if (!authResult) {
        res.status(401).json({ ok: false, error: 'Valid delete token or moderator sign-in required.' });
        return;
      }
      await repo.deleteById(idParsed.data);
      if (existing.photoPublicId) {
        await photoDestroyer(existing.photoPublicId);
      }
      res.json({ ok: true, deleted: true, id: idParsed.data });
    } catch (err) {
      next(err);
    }
  });

  // Moderator auth (ADMIN_EMAIL + ADMIN_PASSWORD_HASH via bcryptjs, HttpOnly cookie — NO Resend)
  app.post('/api/auth/login', async (req, res, next) => {
    try {
      const ip = getClientIp(req);
      const rl = await rateLimiter.check(`login:${ip}`, 15, 900);
      if (!rl.allowed) {
        res.status(429).json({ ok: false, error: 'Too many sign-in attempts. Wait 15 minutes.' });
        return;
      }
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Email and password are required.' });
        return;
      }
      const config = authConfig();
      const valid = await verifyModeratorCredentials(parsed.data.email, parsed.data.password, config);
      if (!valid) {
        res.status(401).json({ ok: false, error: 'Invalid email or password.' });
        return;
      }
      const token = createSessionToken(config.adminEmail, config.sessionSecret);
      setSessionCookie(res, token);
      res.json({ ok: true, moderator: { email: config.adminEmail, role: 'moderator' } });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', verifyCsrfOrigin, (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  const guard = requireModerator(authConfig);

  app.get('/api/auth/me', guard, (req, res) => {
    const mod = (req as express.Request & { moderator?: { email: string } }).moderator;
    res.json({ ok: true, moderator: { email: mod?.email, role: 'moderator' } });
  });

  app.get('/api/moderation/queue', guard, async (_req, res, next) => {
    try {
      const docs = await repo.listModerationQueue();
      res.json({
        ok: true,
        items: docs.map((d) => ({
          ...toPublicComplaint(d),
          flags: d.flags.map((f) => ({ id: f.id, reason: f.reason, createdAt: f.createdAt }))
        }))
      });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/moderation/:id', verifyCsrfOrigin, guard, async (req, res, next) => {
    try {
      const idParsed = complaintIdSchema.safeParse(req.params.id);
      if (!idParsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid complaint ID.' });
        return;
      }
      const parsed = moderateComplaintSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: 'Invalid moderation update', issues: parsed.error.issues });
        return;
      }
      const updated = await repo.moderate(idParsed.data, parsed.data);
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Complaint not found' });
        return;
      }
      res.json({ ok: true, item: toPublicComplaint(updated) });
    } catch (err) {
      next(err);
    }
  });

  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: 'Route not found' });
  });

  app.use((err: Error & { status?: number; type?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err.status === 413 || err.type === 'entity.too.large') {
      res.status(413).json({
        ok: false,
        error: 'Photo exceeds the 2 MB upload limit.'
      });
      return;
    }
    const status = err.message === 'Origin not allowed by CORS' ? 403 : 500;
    if (env.nodeEnv !== 'test') {
      console.error('[pinoor-api]', err.message);
    }
    res.status(status).json({
      ok: false,
      error: env.nodeEnv === 'production' ? 'Internal server error' : err.message
    });
  });

  return app;
}

const app = createApp();

export default app;
