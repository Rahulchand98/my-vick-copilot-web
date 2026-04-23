import { NextResponse } from 'next/server';

export async function GET() {
  const res = await fetch('https://api.github.com/repos/prahulchand98-eng/vick-copilot-app/releases/latest', {
    headers: { 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    next: { revalidate: 300 },
  });

  if (!res.ok) return NextResponse.redirect('https://github.com/prahulchand98-eng/vick-copilot-app/releases/latest');

  const release = await res.json();
  const asset = release.assets?.find((a: { name: string }) => a.name.endsWith('.exe') && !a.name.toLowerCase().includes('portable'));
  const url = asset?.browser_download_url || 'https://github.com/prahulchand98-eng/vick-copilot-app/releases/latest';

  return NextResponse.redirect(url);
}
