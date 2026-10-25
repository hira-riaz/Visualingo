# Visualingo

Visualingo is a visual English learning game for adult learners. You see an illustrated everyday scene and describe it out loud or by typing. The app then estimates your English level on the CEFR scale (A1–C1) using a deterministic, rule-based scoring engine.

## What's Inside

- **9 categories, 36 scenes** — Airport, Bank, Hospital, Job Interview, Office, Park, Pharmacy, School, Supermarket, each with its own pastel isometric illustration.
- **Three difficulty tiers** — Easy, Moderate, and Difficult. The tier only decides which categories you can pick from; scoring stays the same.
- **Two scenes per round** — you describe two randomly shuffled scenes from your chosen category, then see your results.
- **Speak or type** — built-in speech recognition with an automatic "Type instead" fallback when the browser doesn't support the microphone.
- **Instant CEFR estimate** — matched vocabulary, grammar signals (connectors, sentence variety, tense usage), and scene coverage combine into a composite score mapped to A1–C1, with a plain-language feedback line.
- **Progress you keep** — every completed round is saved locally on your device: date, category, scenes, tier, level, score, the words you used, and the bonus vocabulary you missed. The Progress screen shows your recent sessions and a vocabulary-growth chart.
- **Honest confidence labels** — every level shown says "Based on your last N sessions," so you always know how much data is behind it.

# Quick Setup Guide

Follow these steps to run the project locally.

## 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd visualingo
```

## 2. Install Bun

If Bun is not already installed, install it from:

https://bun.sh/

Check the installation:

```bash
bun --version
```

## 3. Install Dependencies

Use Bun — **NOT** npm.

```bash
bun install
```

This installs all required packages from `bun.lock`.

## 4. Start the Project

```bash
bun run dev
```

Open the local URL shown in the terminal, usually:

http://localhost:8080

## Important

Do **not** use:

```bash
npm install
npm run dev
```

This project uses Bun and has a `bun.lock` file.

Always use:

```bash
bun install
bun run dev
```

## If You Already Ran npm install

If npm created or modified `node_modules`, clean it before using Bun:

```powershell
Remove-Item -Recurse -Force node_modules
bun install
bun run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
