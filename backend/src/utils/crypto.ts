import bcrypt from 'bcryptjs';
import { env } from '../config/env';

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, env.BCRYPT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}
