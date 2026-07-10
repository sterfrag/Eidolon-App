// eidolon/app/api/generate/route.ts
// Runs ONLY on the server. The browser sends answers; it gets back an image.
// The prompt is built here and sent to the image model here — it never reaches
// the browser, so your engine stays private. Swap the image provider below to
// change models (e.g. Replicate / Fal / OpenAI) — nothing else has to change.

import { NextRequest, NextResponse } from 'next/server';
import { buildPrompt } from '@/lib/engine';
import type { Answers } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let answers: Answers;
  try {
    ({ answers } = await req.json());
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }

  const { prompt, params, tensions } = buildPrompt(answers);
  const seed = Math.floor(Math.random() * 1_000_000);

  // ---- the image model call (FLUX via the free, keyless Pollinations network) ----
  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
    `?width=768&height=1024&nologo=true&seed=${seed}&model=flux`;

  let image: string;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`image service ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    image = `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    return NextResponse.json(
      { error: 'The free image service was busy. Please try again.' },
      { status: 502 },
    );
  }
  // ----------------------------------------------------------------------------

  // A friendly, user-facing readout of the mapping (safe to show — not the prompt).
  const readout: [string, string][] = [
    ['Palette', `${params.palette} tones`],
    ['Structure', params.structure === 'tension' ? 'order and flow in tension'
      : params.structure === 'order' ? 'built, geometric' : 'organic, flowing'],
    ['Movement', params.hiddenDepth ? 'calm surface, deep currents'
      : params.turbulence > 0.66 ? 'turbulent, moving' : 'still'],
    ['Inner light', params.coreIntensity > 0.6 ? 'a deep, intense core' : 'a soft, quiet core'],
    ['Anchor', params.anchor],
    ['Belonging', params.connected ? 'part of something larger' : 'distinct and singular'],
  ];

  return NextResponse.json({
    image,
    readout,
    tensions: tensions.map(t => t.label),
  });
}
