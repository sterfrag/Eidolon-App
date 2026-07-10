# Eidolon

A portrait of how you move through the world. Answer a short, adaptive
questionnaire; a text-to-image model (FLUX, via the free Pollinations network)
paints a one-of-a-kind picture of your inner world from your answers.

## What's inside

```
eidolon-app/
├─ app/
│  ├─ page.tsx              the questionnaire + reveal (runs in the browser)
│  ├─ layout.tsx            page shell
│  ├─ globals.css           the twilight theme
│  └─ api/generate/route.ts THE SERVER — builds the prompt, calls the image model
├─ lib/
│  ├─ types.ts              shared types
│  ├─ questions.ts          the questions + branching (safe for the browser)
│  └─ engine.ts             prompt logic — SERVER ONLY, never imported by the browser
├─ package.json
├─ tsconfig.json
└─ next.config.mjs
```

The split is the whole point: `engine.ts` (your prompt-building IP) is imported
only by the server route, so it never reaches the browser. The browser sends
answers up and gets a finished image back — it never sees the prompt.

## How to run it locally

1. Install **Node.js** (the LTS version) from https://nodejs.org
2. Open a terminal in this folder (the one containing `package.json`).
3. Install dependencies (first time only):

       npm install

4. Start the app:

       npm run dev

5. Open **http://localhost:3000** in your browser.

You need an internet connection — the app calls the image model online. The
first painting takes ~10–20 seconds while the model warms up.

## Changing the image model later

Everything model-specific is in one place: `app/api/generate/route.ts`.
To move to a paid provider (Replicate, Fal, OpenAI's image model, etc.), change
the fetch in that file to call their API with your key. Put the key in a
`.env.local` file (never commit it) and read it with `process.env`. Nothing
else in the app has to change.
