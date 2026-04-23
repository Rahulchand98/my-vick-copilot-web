import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'change-me-secret');
const COOKIE = 'copilot_token';

export async function signToken(payload: { userId: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(secret);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as { userId: string; email: string };
}

export function createAuthCookie(token: string) {
  return {
    name: COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  };
}

export async function getRequestUser(req: NextRequest) {
  // Check Bearer token first (Electron app)
  const auth = req.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) {
    try { return await verifyToken(auth.slice(7)); } catch { return null; }
  }
  // Fall back to cookie (web browser)
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  try { return await verifyToken(token); } catch { return null; }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  if (!token) return null;
  try { return await verifyToken(token); } catch { return null; }
}
