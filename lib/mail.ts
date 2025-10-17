import { logger } from './logger';
import nodemailer from 'nodemailer';

export interface PasswordResetEmailParams {
  to: string;
  resetLink: string;
  expiresAt: Date;
}

let cachedTransport: nodemailer.Transporter | null = null;

function getTransport() {
  if (cachedTransport) return cachedTransport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
  if (!SMTP_HOST || !SMTP_PORT) {
    logger.warn('mail.smtp.disabled', { reason: 'Missing SMTP env vars, falling back to log-only mode' });
    return null;
  }
  try {
    cachedTransport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === 'true' || Number(SMTP_PORT) === 465,
      auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined
    });
    return cachedTransport;
  } catch (e: any) {
    logger.error('mail.smtp.createTransport.error', { message: e?.message });
    return null;
  }
}

export async function sendPasswordResetEmail({ to, resetLink, expiresAt }: PasswordResetEmailParams) {
  const transport = getTransport();
  const subject = 'Reset your password';
  const text = `You requested a password reset.\n\nReset your password: ${resetLink}\n\nThis link will expire at ${expiresAt.toISOString()}. If you did not request this, you can ignore this email.`;
  const html = `<p>You requested a password reset.</p><p><a href="${resetLink}" style="color:#b45309;font-weight:600">Click here to reset your password</a></p><p>This link will expire at <strong>${expiresAt.toISOString()}</strong>.</p><p>If you did not request this, you can ignore this email.</p>`;

  if (!transport) {
    logger.info('mail.passwordReset.logOnly', { to, resetLink, expiresAt });
    return false; // Indicate not actually sent
  }
  try {
    const from = process.env.MAIL_FROM || `no-reply@${(process.env.MAIL_DOMAIN || 'example.com')}`;
    const info = await transport.sendMail({ from, to, subject, text, html });
    logger.info('mail.passwordReset.sent', { to, messageId: info.messageId, expiresAt });
    return true;
  } catch (e: any) {
    logger.error('mail.passwordReset.error', { to, message: e?.message });
    return false;
  }
}

export function emailCapabilitySummary() {
  const { SMTP_HOST, SMTP_PORT } = process.env;
  return !!SMTP_HOST && !!SMTP_PORT ? 'smtp' : 'log-only';
}