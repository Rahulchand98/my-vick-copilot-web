import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { sessionId } = await req.json() as { sessionId: string };

  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    select: { userId: true, jobTitle: true, durationMin: true, transcript: true },
  });

  if (!interviewSession || interviewSession.userId !== session.userId) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const qa = Array.isArray(interviewSession.transcript) ? interviewSession.transcript as { question: string; answer: string }[] : [];

  if (qa.length === 0) {
    return NextResponse.json({ error: 'No transcript available for this session' }, { status: 400 });
  }

  const transcriptText = qa.map((item, i) =>
    `Q${i + 1}: ${item.question}\nA${i + 1}: ${item.answer}`
  ).join('\n\n');

  const prompt = `You are an expert interview coach. Analyze this interview transcript and provide a concise, honest performance review.

Job/Role: ${interviewSession.jobTitle || 'Not specified'}
Duration: ${interviewSession.durationMin ?? 0} minutes
Questions answered: ${qa.length}

TRANSCRIPT:
${transcriptText}

Provide your analysis in this exact format:

**Overall Rating:** [Excellent / Good / Average / Needs Improvement]

**Key Strengths:**
• [strength 1]
• [strength 2]
• [strength 3]

**Areas to Improve:**
• [area 1]
• [area 2]

**Question Highlights:**
[Brief 1-line assessment of 2-3 notable answers — good or bad]

**Final Verdict:**
[2-3 sentences: honest summary of how the interview went and one key thing to practice before the next one]

Be direct and specific. No fluff.`;

  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }],
  });

  const analysis = (message.content[0] as { type: string; text: string }).text;
  return NextResponse.json({ analysis });
}
