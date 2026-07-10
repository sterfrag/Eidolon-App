// eidolon/lib/engine.ts
// SERVER-ONLY. This file is imported only by app/api/generate/route.ts.
// Never import it into a client component, or your prompt logic ships to the browser.
//
//   answersToParams — turns answers into visual dials
//   detectTensions  — finds opposed signals to SYNTHESIZE (never average)
//   buildPrompt     — assembles the painting prompt from params + tensions

import { Answers, VisualParams, Tension, Palette } from './types';

const num = (a: Answers, id: string, fallback = 50): number =>
  typeof a[id] === 'number' ? (a[id] as number) : fallback;
const str = (a: Answers, id: string): string | undefined =>
  typeof a[id] === 'string' ? (a[id] as string) : undefined;
const top = (a: Answers, id: string): string | undefined =>
  Array.isArray(a[id]) ? (a[id] as string[])[0] : undefined;

export function answersToParams(a: Answers): VisualParams {
  const fullness = 1 - num(a, 'e_restore') / 100;
  const scaleMap: Record<string, number> = { fills: 0.9, between: 0.6, miss: 0.35 };
  const turbMap: Record<string, number> = { still: 0.3, moving: 0.9, hidden: 0.6 };

  return {
    palette: (str(a, 'i_palette') as Palette) ?? 'twilight',
    density: 0.4 + fullness * 0.6,
    scale: scaleMap[str(a, 'e_room') ?? 'between'] ?? 0.6,
    structure: (str(a, 'o_life') as VisualParams['structure']) ?? 'flow',
    atmosphere: ({
      clear: 'a luminous, clear, open atmosphere',
      deep: 'a deep, oceanic, profound atmosphere',
      shifting: 'a shifting, changeable, clouded atmosphere',
      charged: 'a charged, electric, storm-laden atmosphere',
    } as Record<string, string>)[str(a, 'i_weather') ?? 'clear'] ?? 'a quiet atmosphere',
    turbulence: turbMap[str(a, 'i_turbulence') ?? 'still'] ?? 0.5,
    hiddenDepth: str(a, 'i_turbulence') === 'hidden',
    abstraction: (str(a, 'm_drawn') as VisualParams['abstraction']) ?? 'abstract',
    complexity: num(a, 'm_complexity') / 100,
    light: (str(a, 'i_light') as VisualParams['light']) ?? 'gentle',
    line: (str(a, 'o_line') as VisualParams['line']) ?? 'organic',
    anchor: top(a, 'v_anchor') ?? 'beauty',
    connected: str(a, 'v_world') === 'part',
    coreIntensity: num(a, 'i_depth') / 100,
  };
}

export function detectTensions(a: Answers): Tension[] {
  const t: Tension[] = [];

  const turbulent = a.i_turbulence === 'moving' || a.i_weather === 'charged';
  const valuesStillness = a.v_reach === 'peace' || ['place', 'belief'].includes(top(a, 'v_anchor') ?? '');
  const imaginative = a.m_drawn === 'abstract' || a.m_drawn === 'dream' || a.m_idea === 'strange';
  const orderly = a.o_life === 'order' || num(a, 'o_plan') < 40;
  const socialOuter = num(a, 'e_restore') < 40;
  const privateSelf = a.v_world === 'singular';
  const deepFeeling = num(a, 'i_depth') > 60;
  const quietOuter = num(a, 'e_restore') > 60;
  const richInner = num(a, 'm_complexity') > 60;

  if (turbulent && valuesStillness)
    t.push({ id: 'storm_stillness', label: 'turbulent, but reaching for calm',
      render: 'a calm, still point held within turbulent surroundings, stillness reached for from inside the movement' });
  if (imaginative && orderly)
    t.push({ id: 'disciplined_wild', label: 'wild imagination, disciplined hand',
      render: 'wild, strange, dreamlike imagery held inside precise and deliberate structure' });
  if (socialOuter && privateSelf)
    t.push({ id: 'social_private', label: 'outwardly open, inwardly private',
      render: 'a luminous, outward-facing surface with one quiet, hidden interior space' });
  if (deepFeeling && orderly)
    t.push({ id: 'deep_held', label: 'feels deeply, holds it firmly',
      render: 'powerful, deep feeling contained within firm, controlled banks' });
  if (quietOuter && richInner)
    t.push({ id: 'rich_quiet', label: 'quiet outside, vast inside',
      render: 'a great deal happening within a still, spacious, quiet field' });

  return t;
}

export function buildPrompt(a: Answers): { prompt: string; params: VisualParams; tensions: Tension[] } {
  const p = answersToParams(a);
  const tensions = detectTensions(a);
  const has = (id: string) => tensions.some(x => x.id === id);

  const palette = ({
    warm: 'a warm palette of gold, amber, deep red and earthy ochre',
    cool: 'a cool palette of deep blue, teal, green and slate',
    twilight: 'a twilight palette of violet, indigo, dusky purple and grey',
  } as Record<Palette, string>)[p.palette];

  const clauses: string[] = [];

  const styleWord = p.abstraction === 'real' ? 'semi-representational'
    : p.abstraction === 'dream' ? 'dreamlike, surreal and symbolic' : 'fully abstract';
  clauses.push(`${styleWord} expressive oil painting of a person's inner world`);
  clauses.push(palette);
  clauses.push(p.atmosphere);

  if (has('storm_stillness')) {
    clauses.push(tensions.find(x => x.id === 'storm_stillness')!.render);
  } else if (p.hiddenDepth) {
    clauses.push('a calm, smooth surface with powerful currents moving beneath it');
  } else {
    clauses.push(p.turbulence > 0.66 ? 'turbulent, flowing and full of movement'
      : p.turbulence < 0.4 ? 'calm, still and tranquil' : 'gently moving');
  }

  if (has('disciplined_wild')) {
    clauses.push(tensions.find(x => x.id === 'disciplined_wild')!.render);
  } else {
    clauses.push(p.structure === 'order' ? 'ordered geometric structure with architectural lines and balance'
      : p.structure === 'tension' ? 'a tension between rigid geometric structure and organic flowing forms'
      : 'organic flowing forms with no straight lines');
  }

  clauses.push(p.complexity > 0.55 ? 'densely layered and intricate, rich with detail to discover'
    : p.complexity < 0.45 ? 'minimal and spare with generous negative space' : 'balanced in density');

  clauses.push(p.light === 'single' ? 'mostly deep dark tones broken by a single glowing point of light'
    : p.light === 'dramatic' ? 'dramatic high contrast between light and shadow, chiaroscuro'
    : 'soft gentle gradients and even mid-tones');

  clauses.push(p.line === 'clean' ? 'clean precise edges'
    : p.line === 'sharp' ? 'sharp angular fractured marks' : 'loose wandering organic brushwork');

  clauses.push(({
    people: 'forms rising and moving together, a quiet sense of companionship',
    freedom: a.v_freedom === 'from' ? 'an enclosure breaking open, a sense of release'
      : 'an open horizon and a sense of boundless space',
    growth: a.v_growth === 'shed' ? 'a transformation, an old form falling away'
      : 'upward ascending movement suggesting becoming',
    belief: 'a sense of the transcendent, light descending from above',
    place: 'a grounded, rooted centre, a sense of home',
    beauty: 'delicate, refined, beautiful detail',
  } as Record<string, string>)[p.anchor] ?? 'a quiet symbolic centre');

  clauses.push(p.coreIntensity > 0.6
    ? 'the central light glowing with deep, intense feeling from beneath the surface'
    : 'a soft, gentle inner glow');

  clauses.push(p.connected
    ? 'the central forms connected to and emerging from the larger field'
    : 'a single distinct central form set apart from its surroundings');

  for (const x of tensions) {
    if (x.id !== 'storm_stillness' && x.id !== 'disciplined_wild') clauses.push(x.render);
  }

  clauses.push('abstract expressionism, atmospheric, emotional, painterly texture, fine art');
  clauses.push('no text, no words, no human figures, no faces');

  return { prompt: clauses.join(', '), params: p, tensions };
}
