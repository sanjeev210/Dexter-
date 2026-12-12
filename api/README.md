# Dexter AI Worker

Optional Cloudflare Worker that powers the **Explain with AI** button. The
static app works fully without it; when `VITE_API_URL` is empty the button is
hidden.

## Why a worker?

The browser must never hold a provider API key. The worker keeps the key in a
Cloudflare secret, validates input, and applies a small per-IP rate limit.

## Deploy

```bash
npm install -g wrangler
wrangler login
wrangler secret put OPENAI_API_KEY
# optional:
# wrangler secret put OPENAI_BASE_URL
# wrangler secret put OPENAI_MODEL
wrangler deploy
```

Then set the deployed URL as a repository variable in GitHub:

```
Settings → Secrets and variables → Actions → Variables → VITE_API_URL
```

## API

`POST /explain`

```json
{
  "word": "lernen",
  "level": "A1",
  "pos": "verb",
  "meaning": "to learn",
  "example": "Ich lerne Deutsch.",
  "language": "hi"
}
```

Response:

```json
{
  "explanation_en": "…",
  "explanation_hi": "…",
  "examples": ["Ich lerne Deutsch. — I learn German."],
  "tip_en": "…",
  "tip_hi": "…"
}
```

Errors use `{ "error": "message" }` with status `400`, `429`, `502`, or `503`.

## Local development

```bash
wrangler dev
```

Use `http://127.0.0.1:8787` as `VITE_API_URL` in `.env.local`.
