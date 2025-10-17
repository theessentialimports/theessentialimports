// Simple environment validation script for startup.
const required = ['DATABASE_URL', 'NEXT_PUBLIC_APP_URL', 'APP_URL'];
const optional = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM'];

const missingRequired = required.filter(k => !process.env[k]);
const missingOptional = optional.filter(k => !process.env[k]);
const emailMode = process.env.SMTP_HOST && process.env.SMTP_PORT ? 'smtp' : 'log-only';

console.log(JSON.stringify({ tag: 'env.check', missingRequired, missingOptional, emailMode }, null, 2));

if (missingRequired.length) {
  console.warn('Missing required env vars. Application may not function correctly.');
  process.exitCode = 0; // Do not hard fail; build may still proceed.
}