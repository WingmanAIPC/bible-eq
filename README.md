# Bible EQ

A personal, interactive study Bible: open to a random chapter when you feel lost, then study it with
verse-by-verse notes, background, cross-references, application, and journaling.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Turn on the AI study tools

Explain, Background, Cross-refs, Live it out, Reflect, Book intro, and Ask use Claude through
[OpenRouter](https://openrouter.ai). Create a key at https://openrouter.ai/keys, add a few dollars of credit, then:

```bash
cp .env.example .env.local   # paste your key after OPENROUTER_API_KEY=
```

Restart `npm run dev`. Everything else (reading, random open, Help for…, journal, habits) works without a key.
Set `OPENROUTER_MODEL` to use a different/cheaper model (e.g. `anthropic/claude-sonnet-5.5`).

## Deploying (GitHub → Vercel)

Vercel builds every push to `main`. In the Vercel project's **Settings → Environment Variables** add:

- `OPENROUTER_API_KEY` — your key
- `SITE_PASSWORD` — strongly recommended, so strangers who find the URL can't spend your credits

Note: journal, habits, and saved verses are stored per browser, so your phone and laptop each keep their own.

## What's where

- `src/lib/books.ts` — 66 books, chapter counts, themes, random-chapter logic
- `src/lib/bible.ts` — Bible text (public-domain WEB/KJV/ASV via getbible.net, bible-api.com backup)
- `src/lib/companion.ts` — the study companion's system prompt and study prompts
- `src/lib/feelings.ts` — curated passages/stories for each "Help for…" topic, verse-of-the-day list
- `src/lib/habits.ts` — default daily habits and the 21-day starter plan
- `src/app/api/ai/route.ts` — streams Claude responses (OpenRouter, or Anthropic directly)
- `src/middleware.ts` — optional site password (`SITE_PASSWORD`)
- Journal, habits, saved verses, and chat history live in your browser's localStorage only.
