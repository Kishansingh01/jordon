import bcrypt from 'bcryptjs';
import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { isUniqueConstraintError } from '@/lib/prisma-errors';
import { profileSchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const sessionUser = await getSessionUserFromRequest(request);

  if (!sessionUser) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      email: true,
      name: true,
      currencyPreference: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest) {
  const sessionUser = await getSessionUserFromRequest(request);

  if (!sessionUser) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid profile payload.', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    if (parsed.data.newPassword) {
      const passwordMatches = parsed.data.currentPassword
        ? await bcrypt.compare(parsed.data.currentPassword, currentUser.passwordHash)
        : false;

      if (!passwordMatches) {
        return NextResponse.json(
          { error: 'Current password is incorrect.' },
          { status: 401 },
        );
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name: parsed.data.name?.trim() ?? undefined,
        email: parsed.data.email?.toLowerCase(),
        currencyPreference: parsed.data.currencyPreference?.toUpperCase(),
        passwordHash: parsed.data.newPassword
          ? await bcrypt.hash(parsed.data.newPassword, 12)
          : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        currencyPreference: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: 'Unable to update profile at this time.' },
      { status: 500 },
    );
  }
}
