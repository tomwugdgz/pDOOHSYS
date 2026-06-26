import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface TokenPayload {
  sub: number;        // user id
  username: string;
  role: string;
  type: 'access' | 'refresh';
}

export function signToken(payload: Omit<TokenPayload, 'type'>, expiresIn?: string): string {
  const opts: SignOptions = { expiresIn: (expiresIn ?? env.JWT_EXPIRES_IN) as SignOptions['expiresIn'] };
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_SECRET, opts);
}

export function signRefreshToken(payload: Omit<TokenPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'refresh' }, env.JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload & TokenPayload;
  if (!decoded.sub || !decoded.role) throw new Error('Invalid token payload');
  return {
    sub: decoded.sub,
    username: decoded.username,
    role: decoded.role,
    type: decoded.type ?? 'access',
  };
}
