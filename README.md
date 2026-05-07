# Sensor

Always-on team monitoring dashboard. Pulls a real-time signal stream, surfaces dominant themes and sentiment, and uses Gemini to generate AI interventions when anomalies appear in the data.

## Stack

React 19 · TypeScript · Vite · Recharts · `@google/genai`

## Run locally

Prerequisites: Node.js

```bash
npm install
echo "GEMINI_API_KEY=your_key_here" > .env.local
npm run dev
```

## How it works

- `services/analysisEngine` simulates a live data stream and computes metrics + themes
- `services/geminiService` calls Gemini to generate `SensorAlert`s from the current signal
- The dashboard runs a 1-minute heartbeat (`setInterval`) and refreshes metrics, themes, and alerts on each cycle

## Layout

- **Left** — `DataVisualizer` (signal metrics) + theme list with sentiment tags
- **Center** — `TeamPulse` (per-member breakdown)
- **Right** — Sensor Feed of AI-generated interventions
