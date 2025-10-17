import { logger } from './logger';

// Define required env vars for production runtime (not all needed in dev).
const REQUIRED_PROD = [
  'DATABASE_URL',
  'NEXT_PUBLIC_APP_URL',
  'APP_URL'
];

// Optional but recommended for certain features.
const OPTIONAL = [
  'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM',
  'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'
];

export interface EnvStatus {
  missingRequired: string[];
  missingOptional: string[];
  emailMode: 'smtp' | 'log-only';
}

export function inspectEnv(): EnvStatus {
  const missingRequired = REQUIRED_PROD.filter(k => !process.env[k]);
  const missingOptional = OPTIONAL.filter(k => !process.env[k]);
  const emailMode = process.env.SMTP_HOST && process.env.SMTP_PORT ? 'smtp' : 'log-only';
  return { missingRequired, missingOptional, emailMode };
}

export function logEnvWarnings() {
  const { missingRequired, missingOptional, emailMode } = inspectEnv();
  if (missingRequired.length) {
    logger.warn('env.missing.required', { missing: missingRequired });
  }
  if (missingOptional.length) {
    logger.info('env.missing.optional', { missing: missingOptional });
  }
  logger.info('env.emailMode', { mode: emailMode });
}
