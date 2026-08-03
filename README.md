# CareLoop — Elder Care Medication & Wellness Copilot

Full-stack prototype built from the CareLoop build spec: React + Vite + Tailwind
frontend, Node + Express backend, Groq LLM integration, and a curated
drug-interaction reference dataset as ground truth.

## Structure

```
careloop/
  backend/     Express API, Groq client, OCR service, seed/demo data (JSON)
  frontend/    React + Vite + Tailwind UI (green/brown/white theme)
```

## Setup — 2 commands

```bash
npm install     # installs root, backend, and frontend (npm workspaces)
npm run dev     # runs backend on :4000 and frontend on :5173 together
```

Then open `http://localhost:5173`. The frontend proxies `/api` calls to the backend.

Before the first run, copy `backend/.env.example` to `backend/.env` and set a
real `GROQ_API_KEY` to enable live LLM calls (structuring, interaction
explanations, chatbot, and vision-corrected OCR). Without a real key, the
backend still runs fully — OCR returns raw draft text for manual review, the
interaction checker uses the dataset's stored summary as-is, and the
caregiver chatbot falls back to a small rule-based grounded responder — so
every screen is testable before wiring up a key.

## OCR pipeline (vision-corrected)

`backend/src/services/ocrService.js` handles JPG/PNG/PDF uploads:

- **Images**: a quick Tesseract.js pass produces a rough draft, then the
  actual image (as base64) is sent to a Groq **vision** model
  (`GROQ_VISION_MODEL`, default `meta-llama/llama-4-scout-17b-16e-instruct`)
  along with that draft. The vision model re-reads the real pixels — catching
  smudged digits, look-alike drug names, etc. — and returns the corrected,
  structured medication list. The response flags `correctedByVisionModel: true`.
- **PDFs**: text is pulled from the embedded text layer (`pdf-parse`) and
  structured with the regular text model. A scanned PDF with no text layer
  returns a clear note asking the caregiver to upload it as an image instead,
  rather than guessing.
- Low-confidence fields are always flagged for manual confirmation, never
  silently guessed, on both paths.

## Deploying to Vercel

The frontend (static Vite build) and backend (Express API) deploy as two
separate Vercel projects — this keeps the API's env vars (`GROQ_API_KEY`,
etc.) private and lets each side scale independently.

### 1. Backend — deploy as a Vercel serverless function

Add a `vercel.json` at `backend/`:

```json
{
  "version": 2,
  "builds": [{ "src": "src/server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "src/server.js" }]
}
```

Then:

```bash
cd backend
npm i -g vercel        # once, if not already installed
vercel login
vercel                 # first deploy, follow the prompts
vercel --prod          # promote to production
```

In the Vercel dashboard for this project, set **Settings → Environment
Variables**:

```
GROQ_API_KEY=<your real key>
GROQ_MODEL=openai/gpt-oss-120b
GROQ_VISION_MODEL=meta-llama/llama-4-scout-17b-16e-instruct
GROQ_ENDPOINT=https://api.groq.com/openai/v1/chat/completions
```

Note the deployed URL, e.g. `https://careloop-backend.vercel.app`.

> Serverless caveat: `express.listen()` in `src/server.js` is skipped by
> `@vercel/node` (it wraps the exported app as a handler), and Multer's
> in-memory file storage only lives for the duration of a single request —
> both are fine as-is for this prototype, since every request is self-contained.

### 2. Frontend — deploy as a static Vercel project

Add a `vercel.json` at `frontend/` so client-side routes fall back to `index.html`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Update `frontend/vite.config.js`'s dev proxy is only for local dev — in
production the frontend calls the backend's live URL directly, so add an
env-based API base in `frontend/src/api.js`:

```js
const BASE = import.meta.env.VITE_API_BASE || '/api';
```

Then deploy:

```bash
cd frontend
vercel
vercel --prod
```

In the Vercel dashboard for the frontend project, set:

```
VITE_API_BASE=https://careloop-backend.vercel.app/api
```

and redeploy so the build picks up the env var (Vite inlines `VITE_*` vars at build time).

### 3. Verify

Visit the frontend's Vercel URL — the Prescription intake, chatbot, and every
other tab should now be talking to the live backend instead of localhost.

## What's implemented

| Feature | Where |
|---|---|
| Prescription OCR intake (Tesseract.js draft + Groq **vision** correction for images, pdf-parse for PDFs, low-confidence flagging) | `backend/src/services/ocrService.js`, `frontend/src/pages/Intake.jsx` |
| Drug interaction & timing checker (curated dataset = ground truth) | `backend/src/services/interactionService.js`, `frontend/src/pages/Interactions.jsx` |
| Daily check-in tracker | `backend/src/routes/checkins.js`, `frontend/src/pages/CheckIn.jsx` |
| Grounded caregiver chatbot (cites logged records, never fabricates) | `backend/src/services/chatService.js`, `frontend/src/pages/Chatbot.jsx` |
| Missed-dose pattern detection | `backend/src/services/patternService.js`, `frontend/src/pages/Patterns.jsx` |
| Multi-caregiver coordination log | `backend/src/routes/misc.js`, `frontend/src/pages/Coordination.jsx` |
| Hospital visit / appointment tracking | `backend/src/routes/appointments.js`, `frontend/src/pages/Appointments.jsx` |
| Chat with doctor (message queue, not LLM medical advice) | `backend/src/routes/doctorChat.js`, `frontend/src/pages/DoctorChat.jsx` |

## Demo data

All seed data lives in `backend/src/data/*.json` for patient Elena Ramirez
(78): 4 medications (including a deliberately low-confidence OCR read on
Warfarin), a multi-week check-in log with a recurring Tuesday-evening missed
dose, a flagged Warfarin + Ibuprofen interaction, 2 upcoming + 2 completed
appointments, and pre-seeded chat threads with both doctors — enough to
exercise every feature immediately without any manual setup.

## Non-negotiables honored

- Medical claims (interactions, dosage safety) always cite the reference
  dataset entry — the LLM only rephrases, never originates.
- No auto-diagnosis anywhere; all decision support is explicitly labeled.
- The chatbot answers only from the real logged/uploaded data in
  `backend/src/data/*.json` and is instructed to say so plainly when it
  doesn't have an answer, instead of fabricating one.

## Snowflake demo integration

- **What it is:** a tiny, read-safe demo service that exposes `/api/snowflake/demo`.
- **Purpose:** shows how a Snowflake-backed analytics query could be surfaced
  without requiring a real Snowflake account during local development.
- **Local safety:** the demo uses simulated rows by default and will not
  perform live network calls unless you explicitly enable it and wire a DSN.

To try the demo locally:

1. Copy `backend/.env.example` to `backend/.env`.
2. Ensure `SNOWFLAKE_ENABLED` is `false` (the default) to use the simulated demo.
3. Start the app (`npm run dev`) and visit `http://localhost:4000/api/snowflake/demo`.

If you do want to experiment with a real Snowflake account, set `SNOWFLAKE_ENABLED=true` and
provide `SNOWFLAKE_DSN` in `backend/.env`. Note: this prototype intentionally avoids
performing live queries by default; the service will detect the SDK but still return
simulated rows unless you change the implementation to perform live queries.

### Sample query and demo talking points

Use this short query when demonstrating how analytics from Snowflake could be
surfaceable inside CareLoop (the frontend shows a small table and the SQL):

```sql
SELECT
  medication,
  COUNT(*) AS mentions
FROM analytics.prescriptions
WHERE last_seen >= '2026-07-01'
GROUP BY medication
ORDER BY mentions DESC
LIMIT 5;
```

Talking points for a short demo:

- **What this shows:** top medications recently seen in prescriptions (quick cohort summary).
- **Safety:** the built-in demo returns simulated rows locally so you never need credentials to demo.
- **Extensibility:** swap filters to show per-doctor, per-clinic, or per-age-group summaries.
- **Integration:** the same endpoint can feed charts, alert rules (e.g., sudden rise in one med),
  or export CSVs for clinicians.

If you want, I can also add a small example `demo/analytics.sql` file and a one-line
`coco` workflow command that would push a tiny demo table to Snowflake (for teams that
already have `coco` configured). Let me know if you'd like that.

## coco CLI (compact developer helper)

- **What it is:** `coco` is a small, optional CLI some teams use to manage
  compact dev tasks (seed import, simple migrations, or demo data pushes).
- **Why mention it:** if your team uses a `coco`-style workflow to push analytics
  schemas or demo datasets to Snowflake, this README documents the pattern and
  how the demo endpoint integrates with it.

Quick note on usage (example):

```bash
# install coco globally if your org provides it, or use a local script
# coco push-demo --target snowflake --file demo/analytics.sql
```

Replace the command above with your org's actual `coco` tool invocation. This
project does not include a `coco` binary — the section documents how teams can
connect their existing `coco` workflows to the Snowflake demo endpoint.

