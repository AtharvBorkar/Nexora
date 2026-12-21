import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { env } from '../env.js';
import { sendApplicationEmails } from '../mailer.js';
import { CANONICAL_ROLES, findCanonicalRole } from '../roles.js';
import { getSupabaseAdmin } from '../supabase.js';
import {
  applicationSchema,
  hasPdfMagicHeader,
  sanitizeFileName,
} from '../validation.js';

export const publicRouter = Router();

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      cb(new Error('Only PDF resumes (.pdf) are accepted.'));
      return;
    }
    cb(null, true);
  },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many applications submitted from this IP. Please try again in 15 minutes.',
  },
});

function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  return `NXR-${year}-${suffix}`;
}

publicRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'nexora-internships-api',
    supabaseConfigured: env.isSupabaseConfigured,
    adminConfigured: env.isAdminConfigured,
    smtpConfigured: env.isSmtpConfigured,
    timestamp: new Date().toISOString(),
  });
});

publicRouter.get('/roles', async (_req: Request, res: Response) => {
  if (!env.isSupabaseConfigured) {
    res.json({ source: 'canonical', roles: CANONICAL_ROLES });
    return;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('internship_roles')
      .select('id, title, subtitle, category, duration, location, commitment, stack, summary')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      res.json({ source: 'canonical', roles: CANONICAL_ROLES });
      return;
    }

    res.json({ source: 'supabase', roles: data });
  } catch {
    res.json({ source: 'canonical', roles: CANONICAL_ROLES });
  }
});

publicRouter.post(
  '/applications',
  submitLimiter,
  upload.single('resume'),
  async (req: Request, res: Response) => {
    // 1. Validate request fields
    const parsed = applicationSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid application details.',
        fieldErrors,
      });
      return;
    }

    // 2. Validate uploaded PDF file
    const file = req.file;
    if (!file) {
      res.status(400).json({
        error: 'Please attach your resume as a PDF file.',
        fieldErrors: { resume: 'Please attach your resume as a PDF file.' },
      });
      return;
    }

    if (!hasPdfMagicHeader(file.buffer)) {
      res.status(400).json({
        error: 'The uploaded file is not a valid PDF document.',
        fieldErrors: { resume: 'The uploaded file is not a valid PDF document.' },
      });
      return;
    }

    // 3. Ensure Supabase is configured before attempting storage/DB writes
    if (!env.isSupabaseConfigured) {
      res.status(503).json({
        error:
          'Backend storage is not connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env and run server/supabase-schema.sql.',
      });
      return;
    }

    const data = parsed.data;
    const role = findCanonicalRole(data.roleId)!;
    const supabase = getSupabaseAdmin();

    // Retry reference ID on the rare chance of collision
    let referenceId = generateReferenceId();
    const safeOriginalName = sanitizeFileName(file.originalname);
    const now = new Date();
    const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    const storagePath = `${folder}/${referenceId}-${crypto.randomBytes(3).toString('hex')}-${safeOriginalName}`;

    // 4. Upload PDF to private Supabase Storage bucket
    const { error: uploadError } = await supabase.storage
      .from(env.supabaseStorageBucket)
      .upload(storagePath, file.buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      console.error('[applications] Storage upload failed:', uploadError.message);
      res.status(502).json({
        error: 'Could not save your resume PDF right now. Please try again in a moment.',
      });
      return;
    }

    // 5. Insert application row into Postgres (rollback uploaded PDF if insert fails)
    let inserted: { id: string; reference_id: string; created_at: string } | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: row, error: dbError } = await supabase
        .from('applications')
        .insert({
          reference_id: referenceId,
          role_id: data.roleId,
          full_name: data.fullName,
          email: data.email,
          github_url: data.githubUrl,
          linkedin_url: data.linkedinUrl,
          portfolio_url: data.portfolioUrl,
          availability: data.availability,
          note: data.note,
          resume_path: storagePath,
          resume_original_name: file.originalname.slice(0, 180),
          resume_size_bytes: file.size,
          status: 'new',
        })
        .select('id, reference_id, created_at')
        .single();

      if (!dbError && row) {
        inserted = row;
        break;
      }

      if (dbError?.code === '23505' && attempt < 2) {
        referenceId = generateReferenceId();
        continue;
      }

      console.error('[applications] Database insert failed:', dbError?.message);
      // Clean up orphaned PDF in storage
      await supabase.storage.from(env.supabaseStorageBucket).remove([storagePath]);
      res.status(502).json({
        error: 'Could not save your application right now. Please try again in a moment.',
      });
      return;
    }

    if (!inserted) {
      await supabase.storage.from(env.supabaseStorageBucket).remove([storagePath]);
      res.status(500).json({ error: 'Failed to generate a unique application reference.' });
      return;
    }

    // 6. Send confirmation email (non-blocking if SMTP fails)
    sendApplicationEmails({
      referenceId: inserted.reference_id,
      fullName: data.fullName,
      email: data.email,
      roleCode: role.id,
      roleTitle: role.title,
      availability: data.availability,
      resumeName: file.originalname,
    }).catch((err: unknown) => {
      console.error(
        '[mailer] Failed to send email notification:',
        err instanceof Error ? err.message : err
      );
    });

    res.status(201).json({
      referenceId: inserted.reference_id,
      roleCode: role.id,
      roleTitle: role.title,
      fullName: data.fullName,
      email: data.email,
      resumeName: file.originalname,
      submittedAt: inserted.created_at,
    });
  }
);
