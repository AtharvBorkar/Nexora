import nodemailer from 'nodemailer';
import { env } from './env.js';

interface ApplicationEmailPayload {
  referenceId: string;
  fullName: string;
  email: string;
  roleCode: string;
  roleTitle: string;
  availability: string;
  resumeName: string;
}

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return cachedTransporter;
}

export async function sendApplicationEmails(
  payload: ApplicationEmailPayload
): Promise<{ mode: 'smtp' | 'preview'; sent: boolean }> {
  const candidateSubject = `Application received — ${payload.roleTitle} (${payload.referenceId})`;
  const candidateText = [
    `Hi ${payload.fullName},`,
    '',
    `Thanks for applying for the ${payload.roleTitle} (${payload.roleCode}) internship at Nexora Private Limited.`,
    '',
    `Reference ID: ${payload.referenceId}`,
    `Availability: ${payload.availability}`,
    `Resume attached: ${payload.resumeName}`,
    '',
    'Our engineering team reviews every submission within 5 business days and will follow up with next steps.',
    '',
    'Best,',
    'Nexora Private Limited Engineering Team',
    'careers@nexorapvt.com',
  ].join('\n');

  if (!env.isSmtpConfigured) {
    console.info(
      `[mailer:preview] SMTP not configured — skipping send.\n` +
        `  To: ${payload.email}\n` +
        `  Subject: ${candidateSubject}\n` +
        `  Reference: ${payload.referenceId} (${payload.roleCode} · ${payload.roleTitle})`
    );
    return { mode: 'preview', sent: false };
  }

  const transporter = getTransporter();

  await transporter.sendMail({
    from: env.smtpFrom,
    to: payload.email,
    subject: candidateSubject,
    text: candidateText,
  });

  if (env.careersNotifyEmail) {
    await transporter.sendMail({
      from: env.smtpFrom,
      to: env.careersNotifyEmail,
      subject: `New Intern Application: ${payload.fullName} — ${payload.roleCode} (${payload.referenceId})`,
      text: [
        `New internship application submitted:`,
        '',
        `Reference ID: ${payload.referenceId}`,
        `Candidate: ${payload.fullName} <${payload.email}>`,
        `Track: ${payload.roleCode} — ${payload.roleTitle}`,
        `Availability: ${payload.availability}`,
        `Resume: ${payload.resumeName}`,
        '',
        'Open the /admin console to review links, update status, and download the PDF resume.',
      ].join('\n'),
    });
  }

  return { mode: 'smtp', sent: true };
}
