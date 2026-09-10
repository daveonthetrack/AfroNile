import { describe, expect, it } from 'vitest';
import { createHmac } from 'crypto';
function rawToken(payload: object, algorithm = 'HS256') {
  const header = Buffer.from(JSON.stringify({ alg: algorithm, typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.${createHmac(algorithm === 'HS384' ? 'sha384' : 'sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url')}`;
}
import { signToken, verifyToken, verifyTokenEdge } from '../../../../packages/auth/src/token';
const secret = 'test-only-secret-not-a-production-credential';
const claims = { userId: 'user-1', email: 'listener@example.com', role: 'USER' };
describe('JWT verification parity', () => {
  it('accepts valid signed sessions on server and edge', async () => {
    const token = signToken(claims, secret);
    expect(verifyToken(token, secret)?.userId).toBe('user-1');
    expect((await verifyTokenEdge(token, secret))?.userId).toBe('user-1');
  });
  it.each([
    rawToken(claims),
    rawToken({ ...claims, email: 123, exp: Date.now() / 1000 + 3600 }),
    rawToken({ ...claims, role: 'ROOT', exp: Date.now() / 1000 + 3600 }),
    rawToken({ ...claims, exp: 1 }),
    rawToken({ ...claims, exp: Date.now() / 1000 + 7200, nbf: Date.now() / 1000 + 3600 }),
    rawToken({ ...claims, exp: Date.now() / 1000 + 3600 }, 'HS384'),
    signToken(claims, 'different-secret'),
  ])('rejects invalid claims, expiry, algorithm or signature', async (token) => {
    expect(verifyToken(token, secret)).toBeNull();
    expect(await verifyTokenEdge(token, secret)).toBeNull();
  });
});
