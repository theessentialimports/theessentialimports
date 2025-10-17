import { prisma } from './prisma';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const USER_COOKIE = 'ti_user';

export interface PublicUser {
  id: string;
  username: string;
  email: string;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  birthDate?: Date | null;
  role: string;
}

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function setUserPassword(userId: string, newPassword: string) {
  const hash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: hash } });
}

export function setUserCookie(userId: string) {
  const store = cookies();
  store.set(USER_COOKIE, userId, {
    path: '/',
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30
  });
}

export function clearUserCookie() {
  const store = cookies();
  store.set(USER_COOKIE, '', { path: '/', httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 0 });
}

export function readUserId(): string | undefined {
  return cookies().get(USER_COOKIE)?.value;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const userId = readUserId();
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  const { id, username, email, name, role, firstName, lastName, birthDate } = user;
  return { id, username, email, name, role, firstName, lastName, birthDate };
}

// PASSWORD RESET TOKEN HELPERS
export async function createPasswordResetToken(userId: string, ttlMinutes = 30) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  await prisma.passwordResetToken.create({ data: { token, userId, expiresAt } });
  return { token, expiresAt };
}

export async function consumePasswordResetToken(token: string) {
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record) return null;
  if (record.usedAt) return null;
  if (record.expiresAt.getTime() < Date.now()) return null;
  await prisma.passwordResetToken.update({ where: { token }, data: { usedAt: new Date() } });
  return record.userId;
}
