import { cookies } from 'next/headers';
import { type NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';

export const AUTH_COOKIE_NAME = 'finance_tracker_session';
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
};

type SessionPayload = SessionUser & {
  exp?: number;
  iat?: number;
};

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error('AUTH_SECRET is not configured.');
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser) {
  return new SignJWT({
    id: user.id,
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, getSecretKey());
  return payload as SessionPayload;
}

export function setAuthCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
}

export function clearAuthCookie(response: NextResponse) {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function readAuthTokenFromRequest(request: NextRequest) {
  return request.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function getSessionUserFromRequest(request: NextRequest) {
  const token = readAuthTokenFromRequest(request);

  if (!token) {
    return null;
  }

  try {
    const payload = await verifySessionToken(token);

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name ?? null,
    } satisfies SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUserFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = await verifySessionToken(token);

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name ?? null,
    } satisfies SessionUser;
  } catch {
    return null;
  }
}
