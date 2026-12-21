import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isRequestAuthenticated,
  requireAdmin,
  verifyAdminPassword,
} from '../auth.js';
import { env } from '../env.js';
import { CANONICAL_ROLES } from '../roles.js';
import { getSupabaseAdmin } from '../supabase.js';
import {
  APPLICATION_STATUSES,
  adminLoginSchema,
  sanitizeFileName,
  updateApplicationSchema,
} from '../validation.js';

export const adminRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
  },
});

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readIdParam(req: Request): string {
  const raw = req.params.id;
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: env.isProd,
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  };
}

// Check current admin session & configuration health
adminRouter.get('/session', (req: Request, res: Response) => {
  res.json({
    authenticated: isRequestAuthenticated(req),
    adminConfigured: env.isAdminConfigured,
    supabaseConfigured: env.isSupabaseConfigured,
    smtpConfigured: env.isSmtpConfigured,
  });
});

// Sign in with ADMIN_PASSWORD
adminRouter.post('/login', loginLimiter, (req: Request, res: Response) => {
  if (!env.isAdminConfigured) {
    res.status(503).json({
      error:
        'Admin login is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (16+ chars) in your .env file.',
    });
    return;
  }

  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    res.status(401).json({ error: 'Incorrect admin password.' });
    return;
  }

  const token = createSessionToken();
  res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions());
  res.json({ authenticated: true, token });
});

// Sign out
adminRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

// Protect all routes below
adminRouter.use(requireAdmin);

// List applications with filters + summary counts
adminRouter.get('/applications', async (req: Request, res: Response) => {
  if (!env.isSupabaseConfigured) {
    res.status(503).json({
      error:
        'Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to your .env file.',
    });
    return;
  }

  const roleFilter = typeof req.query.role === 'string' ? req.query.role.trim() : '';
  const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  const supabase = getSupabaseAdmin();

  const { data: allRows, error: countError } = await supabase
    .from('applications')
    .select(
      'id, reference_id, role_id, full_name, email, github_url, linkedin_url, portfolio_url, availability, note, resume_original_name, resume_size_bytes, status, reviewer_notes, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  if (countError) {
    console.error('[admin] Failed to list applications:', countError.message);
    res.status(502).json({ error: 'Failed to load applications from Supabase.' });
    return;
  }

  const rows = allRows ?? [];

  const statusCounts: Record<string, number> = { total: rows.length };
  for (const status of APPLICATION_STATUSES) {
    statusCounts[status] = 0;
  }
  const roleCounts: Record<string, number> = {};
  for (const role of CANONICAL_ROLES) {
    roleCounts[role.id] = 0;
  }

  for (const row of rows) {
    statusCounts[row.status] = (statusCounts[row.status] ?? 0) + 1;
    roleCounts[row.role_id] = (roleCounts[row.role_id] ?? 0) + 1;
  }

  const filtered = rows.filter((row) => {
    if (roleFilter && roleFilter !== 'all' && row.role_id !== roleFilter) return false;
    if (statusFilter && statusFilter !== 'all' && row.status !== statusFilter) return false;
    if (search) {
      const hay = `${row.reference_id} ${row.full_name} ${row.email} ${row.role_id}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  res.json({
    applications: filtered,
    counts: {
      byStatus: statusCounts,
      byRole: roleCounts,
    },
  });
});

// Get single application detail
adminRouter.get('/applications/:id', async (req: Request, res: Response) => {
  const id = readIdParam(req);
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  if (!env.isSupabaseConfigured) {
    res.status(503).json({ error: 'Supabase is not configured.' });
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('applications')
    .select(
      'id, reference_id, role_id, full_name, email, github_url, linkedin_url, portfolio_url, availability, note, resume_original_name, resume_size_bytes, status, reviewer_notes, created_at, updated_at'
    )
    .eq('id', id)
    .single();

  if (error || !data) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }

  res.json({ application: data });
});

// Update application status & reviewer notes
adminRouter.patch('/applications/:id/status', async (req: Request, res: Response) => {
  const id = readIdParam(req);
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  if (!env.isSupabaseConfigured) {
    res.status(503).json({ error: 'Supabase is not configured.' });
    return;
  }

  const parsed = updateApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Invalid update payload.',
    });
    return;
  }

  const updateFields: Record<string, string> = {};
  if (parsed.data.status !== undefined) {
    updateFields.status = parsed.data.status;
  }
  if (parsed.data.reviewerNotes !== undefined) {
    updateFields.reviewer_notes = parsed.data.reviewerNotes;
  }

  if (Object.keys(updateFields).length === 0) {
    res.status(400).json({ error: 'Provide status or reviewerNotes to update.' });
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('applications')
    .update(updateFields)
    .eq('id', id)
    .select(
      'id, reference_id, role_id, full_name, email, github_url, linkedin_url, portfolio_url, availability, note, resume_original_name, resume_size_bytes, status, reviewer_notes, created_at, updated_at'
    )
    .single();

  if (error || !data) {
    res.status(404).json({ error: 'Application not found or could not be updated.' });
    return;
  }

  res.json({ application: data });
});

// Download PDF resume securely from private Supabase Storage bucket
adminRouter.get('/applications/:id/resume', async (req: Request, res: Response) => {
  const id = readIdParam(req);
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  if (!env.isSupabaseConfigured) {
    res.status(503).json({ error: 'Supabase is not configured.' });
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data: row, error: fetchError } = await supabase
    .from('applications')
    .select('reference_id, resume_path, resume_original_name')
    .eq('id', id)
    .single();

  if (fetchError || !row) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }

  if (req.query.mode === 'url') {
    const { data: signed, error: signError } = await supabase.storage
      .from(env.supabaseStorageBucket)
      .createSignedUrl(row.resume_path, 60);

    if (signError || !signed) {
      res.status(502).json({ error: 'Could not generate signed resume URL.' });
      return;
    }

    res.json({ url: signed.signedUrl, expiresIn: 60 });
    return;
  }

  const { data: blob, error: dlError } = await supabase.storage
    .from(env.supabaseStorageBucket)
    .download(row.resume_path);

  if (dlError || !blob) {
    console.error('[admin] Storage download failed:', dlError?.message);
    res.status(404).json({ error: 'Resume PDF could not be retrieved from storage.' });
    return;
  }

  const safeName = sanitizeFileName(`${row.reference_id}-${row.resume_original_name}`);
  const buffer = Buffer.from(await blob.arrayBuffer());

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Length', String(buffer.length));
  res.send(buffer);
});

// Delete an application and its resume PDF
adminRouter.delete('/applications/:id', async (req: Request, res: Response) => {
  const id = readIdParam(req);
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  if (!env.isSupabaseConfigured) {
    res.status(503).json({ error: 'Supabase is not configured.' });
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data: existing, error: fetchError } = await supabase
    .from('applications')
    .select('id, resume_path')
    .eq('id', id)
    .single();

  if (fetchError || !existing) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }

  const { error: deleteError } = await supabase
    .from('applications')
    .delete()
    .eq('id', id);

  if (deleteError) {
    res.status(502).json({ error: 'Could not delete application.' });
    return;
  }

  if (existing.resume_path) {
    await supabase.storage
      .from(env.supabaseStorageBucket)
      .remove([existing.resume_path]);
  }

  res.json({ ok: true, id });
});
