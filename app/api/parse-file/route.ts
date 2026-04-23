import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const name = file.name.toLowerCase();

    let text = '';

    if (name.endsWith('.pdf')) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const pdfParse: (buf: Buffer) => Promise<{ text: string }> = require('pdf-parse');
        const result = await pdfParse(buffer);
        text = result.text;
      } catch {
        // fallback: try reading as text
        text = buffer.toString('utf-8');
      }
    } else if (name.endsWith('.docx') || name.endsWith('.doc')) {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      text = buffer.toString('utf-8');
    }

    const cleaned = text.replace(/\x00/g, '').trim();
    if (!cleaned) return NextResponse.json({ error: 'Could not extract text from this file.' }, { status: 422 });

    return NextResponse.json({ text: cleaned });
  } catch (e: unknown) {
    console.error('parse-file error:', e);
    return NextResponse.json({ error: 'Failed to parse file. Please paste the text manually.' }, { status: 500 });
  }
}
