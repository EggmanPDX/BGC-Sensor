# CLAUDE.md — BGC-Sensor


## Project Identity
React 19 / TypeScript / Vite / Recharts / @google/genai (Gemini).
Always-on team monitoring dashboard. Simulates a live signal stream, analyzes themes and sentiment, surfaces AI-generated interventions on a 1-minute heartbeat.

## Dev Server
```bash
npm run dev
```

## Git
```bash
pull --rebase && \
push -u origin main
```

## Key Files
- `App.tsx` — root: heartbeat loop, state, layout
- `services/analysisEngine.ts` — simulates data stream, computes metrics + themes
- `services/geminiService.ts` — Gemini calls → `SensorAlert[]`
- `components/DataVisualizer` — signal metrics panel
- `components/TeamPulse` — per-member breakdown
- `components/SentinelReportCard` — AI alert cards

## Env
`.env.local` — `GEMINI_API_KEY` (never commit — covered by `*.local` in .gitignore)
`.env.example` — template for key names

## Remote
`EggmanPDX/BGC-Sensor`
