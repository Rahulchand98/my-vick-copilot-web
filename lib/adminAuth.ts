import { NextRequest } from 'next/server';
import { getRequestUser } from './auth';
import { prisma } from './prisma';

export async function requireAdmin(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, isAdmin: true },
  });
  return user?.isAdmin ? session : null;
}
