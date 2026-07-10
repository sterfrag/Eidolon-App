'use client';
// eidolon/app/page.tsx
// The whole user experience. Imports only the question data (safe for the browser);
// the prompt logic lives on the server and is never bundled here.

import { useState } from 'react';
import { getVisibleQuestions } from '@/lib/questions';
import type { Question, Answers, AnswerValue } from '@/lib/types';

type Phase = 'intro' | 'quiz' | 'forming' | 'result';
type Result = { image: string; readout: [string, string][]; tensions: string[] };

export default function Home() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');

  const visible = getVisibleQuestions(answers);
  const current = visible.find(q => !(q.id in answers));
  const progress = visible.length ? Object.keys(answers).length / visible.length : 0;

  function ambientStyle(): React.CSSProperties {
    const pal = ({ warm: '#3a2410', cool: '#10242e', twilight: '#2a2150' } as Record<string, string>)[
      (answers.i_palette as string) ?? 'twilight'
    ] ?? '#2a2150';
    const d = (typeof answers.i_depth === 'number' ? answers.i_depth : 50) / 100;
    return { background: `radial-gradient(120% 80% at 50% ${60 - d * 15}%, ${pal} 0%, #14101f 55%, #0c0915 100%)` };
  }

  async function generate(finalAnswers: Answers) {
    setPhase('forming');
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong');
      setResult(data);
      setPhase('result');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setResult(null);
      setPhase('result');
    }
  }

  function answer(id: string, value: AnswerValue) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    const remaining = getVisibleQuestions(next).some(q => !(q.id in next));
    if (!remaining) generate(next);
  }

  function restart() {
    setAnswers({});
    setResult(null);
    setError('');
    setPhase('intro');
  }

  return (
    <>
      <div className="ambient" style={ambientStyle()} />
      <main className="app">

        {phase === 'intro' && (
          <section className="rise">
            <div className="eyebrow">A portrait of how you move through the world</div>
            <h1>Eido<em>lon</em></h1>
            <p className="lede">
              A handful of questions about who you are. At the end, a real model paints a
              one-of-a-kind picture of your inner world — no two alike.
            </p>
            <button className="btn" onClick={() => setPhase('quiz')}>Begin</button>
            <p className="meta">~3 minutes · the painting is generated live from your answers</p>
          </section>
        )}

        {phase === 'quiz' && current && (
          <section className="rise" key={current.id}>
            <div className="qhead">
              <span className="qnum">{String(Object.keys(answers).length + 1).padStart(2, '0')}</span>
              <div className="progress"><span style={{ width: `${progress * 100}%` }} /></div>
            </div>
            <h2 className="question">{current.prompt}</h2>
            <QuestionBody q={current} onAnswer={answer} />
          </section>
        )}

        {phase === 'forming' && (
          <section className="rise forming">
            <h2 className="question">Painting your inner world…</h2>
            <p className="lede center" style={{ margin: '0 auto' }}>This can take 10–20 seconds.</p>
            <div className="dots"><i /><i /><i /></div>
          </section>
        )}

        {phase === 'result' && (
          <section className="rise">
            {result ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="painting" src={result.image} alt="Your soul painting" />
                {result.tensions.length > 0 && (
                  <p className="cap">Held in tension: {result.tensions.join('; ')}.</p>
                )}
                <div className="readout">
                  {result.readout.map(([k, v]) => (
                    <div className="row" key={k}><span className="k">{k}</span><span className="v">{v}</span></div>
                  ))}
                </div>
              </>
            ) : (
              <p className="err">{error}</p>
            )}
            <div className="actions">
              {result && <button className="btn" onClick={() => generate(answers)}>Paint again</button>}
              <button className="btn ghost" onClick={restart}>Start over</button>
            </div>
          </section>
        )}

      </main>
    </>
  );
}

/* ---------- one component per question type ---------- */
function QuestionBody({ q, onAnswer }: { q: Question; onAnswer: (id: string, v: AnswerValue) => void }) {
  if (q.type === 'select') {
    return (
      <div className="options">
        {q.options!.map(o => (
          <button className="opt" key={o.value} onClick={() => onAnswer(q.id, o.value)}>
            {o.label}{o.sub && <span className="sub">{o.sub}</span>}
          </button>
        ))}
      </div>
    );
  }
  if (q.type === 'slider') return <SliderQ q={q} onAnswer={onAnswer} />;
  if (q.type === 'rank') return <RankQ q={q} onAnswer={onAnswer} />;
  return <OpenQ q={q} onAnswer={onAnswer} />;
}

function SliderQ({ q, onAnswer }: { q: Question; onAnswer: (id: string, v: AnswerValue) => void }) {
  const [v, setV] = useState(50);
  return (
    <div>
      <div className="slider-wrap">
        <div className="slider-poles"><span>{q.poles![0]}</span><span>{q.poles![1]}</span></div>
        <input type="range" min={0} max={100} value={v} onChange={e => setV(Number(e.target.value))} />
      </div>
      <button className="btn" onClick={() => onAnswer(q.id, v)}>Next</button>
    </div>
  );
}

function OpenQ({ q, onAnswer }: { q: Question; onAnswer: (id: string, v: AnswerValue) => void }) {
  const [text, setText] = useState('');
  return (
    <div>
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="A word or two is plenty…" />
      <button className="btn" onClick={() => onAnswer(q.id, text.trim() || '—')}>Next</button>
    </div>
  );
}

function RankQ({ q, onAnswer }: { q: Question; onAnswer: (id: string, v: AnswerValue) => void }) {
  const [order, setOrder] = useState<string[]>([]);
  const pick = (val: string) => {
    if (order.includes(val)) return;
    setOrder([...order, val]);
  };
  const done = order.length === q.options!.length;
  return (
    <div>
      <div className="options">
        {q.options!.map(o => {
          const rank = order.indexOf(o.value);
          return (
            <button
              className={`opt${rank >= 0 ? ' picked' : ''}`}
              key={o.value}
              onClick={() => pick(o.value)}
            >
              {rank >= 0 && <span className="rankbadge">{rank + 1}.</span>}
              {o.label}
            </button>
          );
        })}
      </div>
      <div className="actions" style={{ justifyContent: 'flex-start' }}>
        <button className="btn ghost" onClick={() => setOrder([])}>Clear</button>
        <button className="btn" disabled={!done} onClick={() => onAnswer(q.id, order)}>Next</button>
      </div>
    </div>
  );
}
