import bcrypt from 'bcryptjs';
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { isUniqueConstraintError } from '@/lib/prisma-errors';
import { createSessionToken, setAuthCookie } from '@/lib/auth';
import { registerSchema } from '@/lib/validation';

function mapUser(user: {
  id: string;
  email: string;
  name: string | null;
  currencyPreference: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    currencyPreference: user.currencyPreference,
    createdAt: user.createdAt,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid registration payload.', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { email, password, name, currencyPreference } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name: name?.trim() || null,
        passwordHash,
        currencyPreference: currencyPreference?.toUpperCase() || 'USD',
      },
      select: {
        id: true,
        email: true,
        name: true,
        currencyPreference: true,
        createdAt: true,
      },
    });

    const token = await createSessionToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({ user: mapUser(user) }, { status: 201 });
    setAuthCookie(response, token);

    return response;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: 'Unable to register user at this time.' },
      { status: 500 },
    );
  }
}
