import jwt, { type SignOptions } from 'jsonwebtoken';

export interface AuthPayload {
  userId: string;
  email: string;
  role: string;
}

function validClaims(value: unknown): value is AuthPayload & { exp: number; nbf?: number } {
  if (!value || typeof value !== 'object') return false;
  const claims = value as Record<string, unknown>;
  return (
    typeof claims.userId === 'string' &&
    claims.userId.length > 0 &&
    typeof claims.email === 'string' &&
    claims.email.includes('@') &&
    typeof claims.role === 'string' &&
    ['USER', 'ADMIN', 'STAFF'].includes(claims.role) &&
    typeof claims.exp === 'number' &&
    Number.isFinite(claims.exp) &&
    claims.exp * 1000 > Date.now() &&
    (claims.nbf === undefined ||
      (typeof claims.nbf === 'number' && claims.nbf * 1000 <= Date.now()))
  );
}

export function signToken(
  payload: AuthPayload,
  secret: string,
  expiresIn: SignOptions['expiresIn'] = '7d',
): string {
  return jwt.sign(payload, secret, { expiresIn, algorithm: 'HS256' });
}

export function verifyToken(token: string, secret: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    return validClaims(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

function decodeBase64Url(value: string): Uint8Array {
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (char) =>
    char.charCodeAt(0),
  );
}

export async function verifyTokenEdge(token: string, secret: string): Promise<AuthPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const decoder = new TextDecoder();
    const parsedHeader: unknown = JSON.parse(decoder.decode(decodeBase64Url(header)));
    if (
      !parsedHeader ||
      typeof parsedHeader !== 'object' ||
      !('alg' in parsedHeader) ||
      parsedHeader.alg !== 'HS256'
    )
      return null;
    const claims: unknown = JSON.parse(decoder.decode(decodeBase64Url(payload)));
    if (!validClaims(claims)) return null;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const verified = await crypto.subtle.verify(
      'HMAC',
      key,
      new Uint8Array(decodeBase64Url(signature)),
      encoder.encode(`${header}.${payload}`),
    );
    return verified ? claims : null;
  } catch {
    return null;
  }
}
