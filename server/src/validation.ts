import { z } from 'zod';
import { VALID_ROLE_IDS } from './roles.js';

export const APPLICATION_STATUSES = [
  'new',
  'reviewing',
  'task_sent',
  'interview',
  'accepted',
  'rejected',
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export function normalizeUrl(raw: string | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  const withProtocol =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    if (!parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

const optionalUrlField = (label: string) =>
  z
    .string()
    .optional()
    .transform((val) => (val ?? '').trim())
    .refine((val) => val === '' || normalizeUrl(val) !== null, {
      message: `Enter a valid ${label} URL.`,
    })
    .transform((val) => (val === '' ? null : normalizeUrl(val)));

export const applicationSchema = z
  .object({
    roleId: z
      .string()
      .trim()
      .refine((val) => VALID_ROLE_IDS.includes(val), {
        message: 'Select a valid internship track.',
      }),
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name.')
      .max(120, 'Name must be under 120 characters.'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.')
      .max(180, 'Email must be under 180 characters.'),
    githubUrl: optionalUrlField('GitHub'),
    linkedinUrl: optionalUrlField('LinkedIn'),
    portfolioUrl: optionalUrlField('portfolio'),
    availability: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .default('Full-time (3–6 months)'),
    note: z
      .string()
      .optional()
      .transform((val) => (val ?? '').trim() || null)
      .refine((val) => val === null || val.length <= 2000, {
        message: 'Note must be under 2,000 characters.',
      }),
  })
  .refine(
    (data) => Boolean(data.githubUrl || data.linkedinUrl || data.portfolioUrl),
    {
      message: 'Share at least one link (GitHub, LinkedIn, or Portfolio).',
      path: ['links'],
    }
  );

export const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  reviewerNotes: z.string().max(4000, 'Reviewer notes must be under 4,000 characters.').optional(),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'Password is required.'),
});

/**
 * Verifies the uploaded buffer starts with the PDF magic header (%PDF-).
 */
export function hasPdfMagicHeader(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

/**
 * Sanitizes an uploaded filename into a safe ASCII slug for storage paths & headers.
 */
export function sanitizeFileName(name: string): string {
  const base = name.replace(/\.pdf$/i, '');
  const slug = base
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return `${slug || 'resume'}.pdf`;
}
