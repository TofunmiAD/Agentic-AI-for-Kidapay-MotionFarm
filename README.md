# Agentic QA Proof

This project demonstrates using Agentic AI to test two applications:

- MotionFarm: https://app-dev.motionfarm.com
- Kidapay: https://app-dev.kidapay.com

## Certification Checklist

1. Create Project Structure - complete
2. Install Dependencies - complete
3. Create Configuration Files - complete
4. Create All Source Files - complete
5. Run the Tests - smoke validation completed

## Project Layout

- [package.json](package.json)
- [tsconfig.json](tsconfig.json)
- [README.md](README.md)
- [proof-motionfarm](proof-motionfarm)
- [proof-kidapay](proof-kidapay)
- [scripts/verify-project.ts](scripts/verify-project.ts)

## Setup

```bash
npm install
npx playwright install chromium
```

## Required Environment Variable

Copy [.env.example](.env.example) to `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_key_here
```

## Run Agentic Proofs

```bash
npm run motionfarm
npm run kidapay
```

Or run both together with the stronger proof runner:

```bash
npm run proofs
```

This writes a summary report to `agentic-proof-summary.json` and captures output in each app's `agent-thinking-log.txt` file.

## Smoke Verification

```bash
npm test
```

This validates that the project structure, dependencies, and proof files are present and that the Stagehand and Playwright packages resolve correctly.
