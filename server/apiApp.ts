import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  hashPasswordScrypt,
  signAdminToken,
  timingSafeEqualStrings,
  verifyAdminToken,
  verifyPasswordScrypt,
} from './authUtils.ts';
import {
  addApplication,
  addPoster,
  claimAdminCredential,
  deletePoster,
  getAdminCredential,
  listApplications,
  listPosters,
  restoreApplication,
  softDeleteApplication,
  updateApplication,
  updatePoster,
} from './store.ts';
import type {
  ApplicationRecord,
  ApplicationStatus,
  SavedPosterRecord,
} from '../src/types/academy.ts';
import { sanitizeAdminNote, sanitizeApplicationPayload } from '../src/utils/adminLogic.ts';
import { sanitizePosterPayload } from '../src/utils/posterLogic.ts';

dotenv.config();

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_FAILURES = 10;
const loginFailures = new Map<string, { count: number; windowStart: number }>();

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || FALLBACK_SESSION_SECRET;
}

function getConfiguredEnvPassword(): string | null {
  const raw = process.env.ADMIN_PASSWORD?.trim();
  if (!raw || raw === 'MY_ADMIN_PASSWORD') {
    return null;
  }
  return raw;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry) return false;
  if (now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginFailures.delete(ip);
    return false;
  }
  return entry.count >= MAX_LOGIN_FAILURES;
}

function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginFailures.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(ip: string): void {
  loginFailures.delete(ip);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'অ্যাডমিন অনুমোদন প্রয়োজন।' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verification = verifyAdminToken(token, getSessionSecret());
  if (!verification.valid) {
    res.status(401).json({ error: 'সেশন মেয়াদ শেষ বা অবৈধ। আবার লগইন করুন।' });
    return;
  }
  next();
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed'
    ) {
      res.status(400).json({ error: 'অবৈধ JSON ডেটা পাঠানো হয়েছে।' });
      return;
    }
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      res.status(413).json({ error: 'অনুরোধের আকার খুব বড় (সর্বোচ্চ ৬৪KB)।' });
      return;
    }
    next(err);
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envPassword = getConfiguredEnvPassword();
    const storedCredential = getAdminCredential();
    const configured = Boolean(envPassword || storedCredential);
    res.json({
      configured,
      needsSetup: !configured,
      usingEnvSecret: Boolean(envPassword),
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getConfiguredEnvPassword() || getAdminCredential()) {
      res.status(409).json({
        error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যেই নির্ধারিত আছে। লগইন ফর্ম ব্যবহার করুন।',
      });
      return;
    }

    const password =
      req.body && typeof req.body.password === 'string' ? req.body.password : '';

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের (সর্বোচ্চ ১২৮) হতে হবে।',
      });
      return;
    }

    const { salt, hash } = hashPasswordScrypt(password);
    const claimed = claimAdminCredential({
      salt,
      hash,
      claimedAtIso: new Date().toISOString(),
    });

    if (!claimed) {
      res.status(409).json({
        error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যেই নির্ধারিত হয়ে গেছে।',
      });
      return;
    }

    const token = signAdminToken(getSessionSecret());
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।',
      });
      return;
    }

    const password =
      req.body && typeof req.body.password === 'string' ? req.body.password : '';

    if (!password) {
      res.status(400).json({ error: 'পাসওয়ার্ড লিখুন।' });
      return;
    }

    const envPassword = getConfiguredEnvPassword();
    if (envPassword) {
      if (!timingSafeEqualStrings(password, envPassword)) {
        recordLoginFailure(ip);
        res.status(401).json({ error: 'ভুল পাসওয়ার্ড দিয়েছেন। সঠিক অ্যাডমিন পাসওয়ার্ড দিন।' });
        return;
      }
      clearLoginFailures(ip);
      const token = signAdminToken(getSessionSecret());
      res.json({ token });
      return;
    }

    const storedCredential = getAdminCredential();
    if (!storedCredential) {
      res.status(409).json({
        error: 'এখনো অ্যাডমিন পাসওয়ার্ড সেট করা হয়নি। প্রথমবার সেটআপ সম্পন্ন করুন।',
      });
      return;
    }

    if (!verifyPasswordScrypt(password, storedCredential.salt, storedCredential.hash)) {
      recordLoginFailure(ip);
      res.status(401).json({ error: 'ভুল পাসওয়ার্ড দিয়েছেন। সঠিক অ্যাডমিন পাসওয়ার্ড দিন।' });
      return;
    }

    clearLoginFailures(ip);
    const token = signAdminToken(getSessionSecret());
    res.json({ token });
  });

  // Public student/guardian enrollment application submission
  app.post('/api/applications', (req: Request, res: Response) => {
    const parsed = sanitizeApplicationPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const record: ApplicationRecord = {
      ...parsed.data,
      id: `app-${crypto.randomUUID()}`,
      submittedAtIso: new Date().toISOString(),
      status: 'pending',
      deletedAtIso: null,
    };

    const saved = addApplication(record);
    res.status(201).json({ application: saved });
  });

  // Admin-only routes for viewing & managing applications ("আবেদন")
  app.get('/api/admin/applications', requireAdminAuth, (_req: Request, res: Response) => {
    const applications = listApplications();
    res.json({ applications });
  });

  app.patch('/api/admin/applications/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id || !req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'অবৈধ আবেদন তথ্য।' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const allowedStatuses: ApplicationStatus[] = ['pending', 'contacted', 'enrolled'];
    const patch: { status?: ApplicationStatus; adminNote?: string } = {};

    if (body.status !== undefined) {
      if (typeof body.status !== 'string' || !allowedStatuses.includes(body.status as ApplicationStatus)) {
        res.status(400).json({ error: 'অবৈধ স্ট্যাটাস।' });
        return;
      }
      patch.status = body.status as ApplicationStatus;
    }

    if (body.adminNote !== undefined) {
      if (typeof body.adminNote !== 'string') {
        res.status(400).json({ error: 'অবৈধ নোট তথ্য।' });
        return;
      }
      patch.adminNote = sanitizeAdminNote(body.adminNote);
    }

    if (patch.status === undefined && patch.adminNote === undefined) {
      res.status(400).json({ error: 'আপডেট করার মতো কোনো তথ্য নেই।' });
      return;
    }

    const updated = updateApplication(id, patch);
    if (!updated) {
      res.status(404).json({ error: 'আবেদনটি পাওয়া যায়নি বা ডিলিট করা হয়েছে।' });
      return;
    }
    res.json({ application: updated });
  });

  app.delete('/api/admin/applications/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ error: 'অবৈধ আবেদন আইডি।' });
      return;
    }
    const deleted = softDeleteApplication(id, new Date().toISOString());
    if (!deleted) {
      res.status(404).json({ error: 'আবেদনটি পাওয়া যায়নি বা ইতিমধ্যেই ডিলিট করা হয়েছে।' });
      return;
    }
    res.json({ ok: true, application: deleted });
  });

  app.post('/api/admin/applications/:id/restore', requireAdminAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ error: 'অবৈধ আবেদন আইডি।' });
      return;
    }
    const restored = restoreApplication(id);
    if (!restored) {
      res.status(404).json({ error: 'ডিলিট করা আবেদনটি পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true, application: restored });
  });

  // Admin-only routes for Ad Poster Studio designs
  app.get('/api/admin/posters', requireAdminAuth, (_req: Request, res: Response) => {
    const posters = listPosters();
    res.json({ posters });
  });

  app.post('/api/admin/posters', requireAdminAuth, (req: Request, res: Response) => {
    const parsed = sanitizePosterPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const record: SavedPosterRecord = {
      id: `poster-${crypto.randomUUID()}`,
      updatedAtIso: new Date().toISOString(),
      config: parsed.data,
    };
    const saved = addPoster(record);
    res.status(201).json({ poster: saved });
  });

  app.patch('/api/admin/posters/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const parsed = sanitizePosterPayload(req.body);
    if (!id || !parsed.ok) {
      res.status(400).json({ error: parsed.ok ? 'অবৈধ পোস্টার আইডি।' : parsed.error });
      return;
    }

    const updated = updatePoster(id, parsed.data, new Date().toISOString());
    if (!updated) {
      res.status(404).json({ error: 'পোস্টার ডিজাইনটি পাওয়া যায়নি।' });
      return;
    }
    res.json({ poster: updated });
  });

  app.delete('/api/admin/posters/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ error: 'অবৈধ পোস্টার আইডি।' });
      return;
    }
    const deleted = deletePoster(id);
    if (!deleted) {
      res.status(404).json({ error: 'পোস্টার ডিজাইনটি পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // Always return JSON for unmatched API routes instead of falling through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint পাওয়া যায়নি।' });
  });

  return app;
}
