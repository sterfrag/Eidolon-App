// eidolon/lib/types.ts
// The shared vocabulary of the whole app. Everything else imports from here.

export type ThemeId = 'energy' | 'inner' | 'order' | 'imagination' | 'values';
export type QuestionType = 'select' | 'slider' | 'rank' | 'open';

export interface Option {
  value: string;
  label: string;
  sub?: string;
}

export interface Question {
  id: string;
  theme: ThemeId;
  prompt: string;
  type: QuestionType;
  dial: string;                       // which visual variable this answer feeds
  mode: 'fixed' | 'adaptive';         // fixed = always asked; adaptive = only if showIf passes
  options?: Option[];                 // for 'select' and 'rank'
  poles?: [string, string];           // for 'slider': [left label, right label]
  showIf?: (a: Answers) => boolean;   // adaptive trigger; evaluated against answers so far
}

export type AnswerValue = string | number | string[];
export type Answers = Record<string, AnswerValue>;

export type Palette = 'warm' | 'cool' | 'twilight';

// The dials the painting engine reads. Each answer moves one or more of these.
export interface VisualParams {
  palette: Palette;
  density: number;        // 0..1  how full the canvas is
  scale: number;          // 0..1  size of the central form
  structure: 'order' | 'flow' | 'tension';
  atmosphere: string;     // a short phrase describing the mood/weather
  turbulence: number;     // 0..1  amount of movement
  hiddenDepth: boolean;   // calm surface, movement underneath
  abstraction: 'real' | 'abstract' | 'dream';
  complexity: number;     // 0..1  layering / detail
  light: 'single' | 'gentle' | 'dramatic';
  line: 'clean' | 'organic' | 'sharp';
  anchor: string;         // the focal subject (people, freedom, growth, ...)
  connected: boolean;     // part of a larger field vs a singular, set-apart form
  coreIntensity: number;  // 0..1  how strongly the inner light glows
}

// A detected relationship between two opposed signals.
// These are SYNTHESIZED in the painting, never averaged.
export interface Tension {
  id: string;
  label: string;
  render: string;         // the phrase fed into the prompt to depict the relationship
}
