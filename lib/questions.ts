// eidolon/lib/questions.ts
// The question graph, as data. Safe to run in the browser — it contains the
// questions and the branching triggers, but NOT the prompt-building logic.
//
// To grow toward the full 50: add more questions to each theme below.

import { Question, Answers } from './types';

const top = (a: Answers, id: string): string | undefined =>
  Array.isArray(a[id]) ? (a[id] as string[])[0] : undefined;

export const QUESTIONS: Question[] = [
  // ---------- THEME 1 · ENERGY & ENGAGEMENT (temperament, fixed) ----------
  { id: 'e_restore', theme: 'energy', mode: 'fixed', type: 'slider',
    dial: 'density / negative space',
    prompt: 'After a full week, restoration looks like…',
    poles: ['A room full of people', 'A room to myself'] },

  { id: 'e_pace', theme: 'energy', mode: 'fixed', type: 'slider',
    dial: 'motion / line energy',
    prompt: 'Your natural pace is…',
    poles: ['Quick, many things', 'Slow, one thing'] },

  { id: 'e_room', theme: 'energy', mode: 'fixed', type: 'select',
    dial: 'scale of the central form',
    prompt: 'The room you take up in a space…',
    options: [
      { value: 'fills', label: 'I fill it — my presence is felt' },
      { value: 'between', label: 'Somewhere in between' },
      { value: 'miss', label: "I'm easy to miss until you look" } ] },

  { id: 'e_gather', theme: 'energy', mode: 'fixed', type: 'select',
    dial: 'number of focal centers',
    prompt: 'At a gathering, you are most often…',
    options: [
      { value: 'center', label: 'Drawing people together' },
      { value: 'one', label: 'Deep in one conversation' },
      { value: 'edge', label: 'Observing from the edge' },
      { value: 'drift', label: 'Drifting between' } ] },

  // ---------- THEME 2 · INNER LANDSCAPE (temperament, lightly adaptive) ----------
  { id: 'i_weather', theme: 'inner', mode: 'fixed', type: 'select',
    dial: 'atmosphere',
    prompt: 'Your inner world, most days, is closest to…',
    options: [
      { value: 'clear', label: 'Clear and bright' },
      { value: 'deep', label: 'Deep and oceanic' },
      { value: 'shifting', label: 'Shifting, changeable skies' },
      { value: 'charged', label: 'Charged, like before a storm' } ] },

  { id: 'i_palette', theme: 'inner', mode: 'fixed', type: 'select',
    dial: 'palette',
    prompt: 'Your emotional palette is more…',
    options: [
      { value: 'warm', label: 'Warm — golds, reds, earth' },
      { value: 'cool', label: 'Cool — blues, greens, depth' },
      { value: 'twilight', label: 'Twilight — purples, greys, in-between' } ] },

  { id: 'i_turbulence', theme: 'inner', mode: 'fixed', type: 'select',
    dial: 'movement of the field',
    prompt: 'Beneath the surface, you run…',
    options: [
      { value: 'still', label: 'Still waters' },
      { value: 'moving', label: 'Moving waters' },
      { value: 'hidden', label: 'Calm on top, deep currents below' } ] },

  { id: 'i_depth', theme: 'inner', mode: 'fixed', type: 'slider',
    dial: 'inner light intensity',
    prompt: 'How deeply do you feel the things that matter?',
    poles: ['Lightly, easily', 'Profoundly'] },

  { id: 'i_light', theme: 'inner', mode: 'fixed', type: 'select',
    dial: 'light level',
    prompt: 'The light in your painting should feel…',
    options: [
      { value: 'single', label: 'Deep tones, a single point of light' },
      { value: 'gentle', label: 'Gentle mid-tones throughout' },
      { value: 'dramatic', label: 'Dramatic — light and dark close together' } ] },

  { id: 'i_intensity_texture', theme: 'inner', mode: 'adaptive', type: 'select',
    dial: 'contrast: hot vs profound',
    prompt: 'That charge — is it more like fire, or like the deep sea?',
    options: [
      { value: 'fire', label: 'Fire — bright, fast, consuming' },
      { value: 'sea', label: 'Deep sea — vast, slow, pressured' } ],
    showIf: (a) => a.i_weather === 'charged' || a.i_turbulence === 'moving' },

  // ---------- THEME 3 · ORDER & FLOW (temperament, fixed) ----------
  { id: 'o_life', theme: 'order', mode: 'fixed', type: 'select',
    dial: 'structure',
    prompt: 'Your life feels more like…',
    options: [
      { value: 'order', label: 'Architecture', sub: 'built, structured' },
      { value: 'flow', label: 'A river', sub: 'flowing, finding its way' },
      { value: 'tension', label: 'Both, held in tension' } ] },

  { id: 'o_plan', theme: 'order', mode: 'fixed', type: 'slider',
    dial: 'composed vs emergent layout',
    prompt: 'Given a blank day…',
    poles: ['I want a plan', 'I want to improvise'] },

  { id: 'o_line', theme: 'order', mode: 'fixed', type: 'select',
    dial: 'line quality',
    prompt: 'A line that feels like you is…',
    options: [
      { value: 'clean', label: 'Clean, straight, intentional' },
      { value: 'organic', label: 'Loose, wandering, organic' },
      { value: 'sharp', label: 'Sharp, angular, broken' } ] },

  { id: 'o_beauty', theme: 'order', mode: 'fixed', type: 'select',
    dial: 'symmetry',
    prompt: 'Beauty lives more in…',
    options: [
      { value: 'symmetry', label: 'Symmetry, proportion, balance' },
      { value: 'irregular', label: 'The irregular, asymmetric, wild' } ] },

  // ---------- THEME 4 · IMAGINATION & OPENNESS (temperament → identity) ----------
  { id: 'm_drawn', theme: 'imagination', mode: 'fixed', type: 'select',
    dial: 'abstraction of the form',
    prompt: 'You are drawn more to…',
    options: [
      { value: 'real', label: 'The realistic, the recognizable' },
      { value: 'abstract', label: 'The abstract, the suggestive' },
      { value: 'dream', label: 'The dreamlike, symbolic' } ] },

  { id: 'm_complexity', theme: 'imagination', mode: 'fixed', type: 'slider',
    dial: 'complexity / layering',
    prompt: 'You love a composition that is…',
    poles: ['Simple, essential', 'Dense, layered'] },

  { id: 'm_idea', theme: 'imagination', mode: 'fixed', type: 'select',
    dial: 'conventional vs unconventional treatment',
    prompt: 'A new idea excites you when it is…',
    options: [
      { value: 'elegant', label: 'Elegant and clear' },
      { value: 'strange', label: 'Strange and unexpected' } ] },

  { id: 'm_beauty_open', theme: 'imagination', mode: 'adaptive', type: 'open',
    dial: 'aesthetic register seed',
    prompt: 'What kind of beauty stops you in your tracks?',
    showIf: (a) => a.m_drawn === 'abstract' || a.m_drawn === 'dream' },

  // ---------- THEME 5 · VALUES & CONNECTION (identity, heavily adaptive) ----------
  { id: 'v_anchor', theme: 'values', mode: 'fixed', type: 'rank',
    dial: 'the focal subject',
    prompt: 'What anchors you? Tap in order, most important first.',
    options: [
      { value: 'people', label: 'The people I love' },
      { value: 'freedom', label: 'Freedom & independence' },
      { value: 'growth', label: 'Growth & becoming' },
      { value: 'belief', label: 'Belief or meaning' },
      { value: 'place', label: 'Place & roots' },
      { value: 'beauty', label: 'Beauty & creation' } ] },

  { id: 'v_reach', theme: 'values', mode: 'fixed', type: 'select',
    dial: 'what the composition reaches toward',
    prompt: 'You are drawn toward a life that feels…',
    options: [
      { value: 'peace', label: 'Peaceful and still' },
      { value: 'intense', label: 'Intense and vivid' },
      { value: 'meaning', label: 'Deep and meaningful' },
      { value: 'free', label: 'Open and free' } ] },

  { id: 'v_world', theme: 'values', mode: 'fixed', type: 'select',
    dial: 'connection (figure-in-field vs singular)',
    prompt: 'Your relationship to the world is more…',
    options: [
      { value: 'part', label: "I'm part of something larger" },
      { value: 'singular', label: "I'm a distinct, singular thing" } ] },

  { id: 'v_moved', theme: 'values', mode: 'fixed', type: 'select',
    dial: 'rootedness vs ascent',
    prompt: 'You are more moved by…',
    options: [
      { value: 'belonging', label: 'Belonging' },
      { value: 'becoming', label: 'Becoming' } ] },

  { id: 'v_freedom', theme: 'values', mode: 'adaptive', type: 'select',
    dial: 'freedom motif',
    prompt: 'Freedom from, or freedom to?',
    options: [
      { value: 'from', label: 'Freedom from something' },
      { value: 'to', label: 'Freedom to do something' } ],
    showIf: (a) => top(a, 'v_anchor') === 'freedom' },

  { id: 'v_growth', theme: 'values', mode: 'adaptive', type: 'select',
    dial: 'growth motif',
    prompt: 'Are you climbing toward something, or shedding something?',
    options: [
      { value: 'climb', label: 'Climbing toward' },
      { value: 'shed', label: 'Shedding' } ],
    showIf: (a) => top(a, 'v_anchor') === 'growth' },

  { id: 'v_people', theme: 'values', mode: 'adaptive', type: 'open',
    dial: 'relational motif',
    prompt: 'Not by name — what are the people you love to you?',
    showIf: (a) => top(a, 'v_anchor') === 'people' },

  { id: 'v_secret', theme: 'values', mode: 'fixed', type: 'open',
    dial: 'the secret center',
    prompt: 'One true thing about you that nobody usually sees?' },
];

// Which questions to show, given what's been answered so far.
// Fixed questions always appear; adaptive ones only when their trigger passes.
export function getVisibleQuestions(a: Answers): Question[] {
  return QUESTIONS.filter(q => q.mode === 'fixed' || (q.showIf ? q.showIf(a) : false));
}
