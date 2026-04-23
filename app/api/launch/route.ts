import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser, signToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Create a pending launch (website → Electron)
export async function POST(req: NextRequest) {
  try {
    const user = await getRequestUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const dbUser = await prisma.user.findUnique({ where: { id: user.userId }, select: { emailVerified: true, email: true } });
    if (!dbUser?.emailVerified) return NextResponse.json({ error: 'Please verify your email before using the service.' }, { status: 403 });

    const body = await req.json() as { jd: string; resume: string; jobTitle?: string; isTrial?: boolean };
    const { jd, resume, jobTitle, isTrial } = body;

    if (!jd || !resume) return NextResponse.json({ error: 'jd and resume required' }, { status: 400 });

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.pendingLaunch.deleteMany({ where: { userId: user.userId } });

    const launch = await prisma.pendingLaunch.create({
      data: { userId: user.userId, jd, resume, jobTitle: jobTitle || null, isTrial: isTrial || false, expiresAt },
    });

    // Generate a desktop JWT so the app can auto-login without re-entering credentials
    const desktopToken = await signToken({ userId: user.userId, email: dbUser.email });

    return NextResponse.json({ launchCode: launch.id, desktopToken });
  } catch (e: unknown) {
    console.error('POST /api/launch error:', e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Electron fetches the pending launch data using the code
export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get('code');
    if (!code) return NextResponse.json({ error: 'Missing code' }, { status: 400 });

    const user = await getRequestUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const launch = await prisma.pendingLaunch.findUnique({ where: { id: code } });
    if (!launch || launch.userId !== user.userId || launch.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Invalid or expired launch code' }, { status: 404 });
    }

    await prisma.pendingLaunch.delete({ where: { id: code } });

    return NextResponse.json({ jd: launch.jd, resume: launch.resume, jobTitle: launch.jobTitle, isTrial: launch.isTrial });
  } catch (e: unknown) {
    console.error('GET /api/launch error:', e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
