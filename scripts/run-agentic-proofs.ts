import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const summaryFile = join(root, "agentic-proof-summary.json");
interface AppProof {
  name: string;
  url: string;
  dir: string;
  script: string;
  log: string;
  status: string;
  note?: string;
  exitCode?: number | null;
}

const apps: AppProof[] = [
  {
    name: "MotionFarm",
    url: "https://app-dev.motionfarm.com",
    dir: "proof-motionfarm",
    script: "./proof-motionfarm/motionfarm.agent.ts",
    log: "./proof-motionfarm/agent-thinking-log.txt",
    status: "pending",
  },
  {
    name: "Kidapay",
    url: "https://app-dev.kidapay.com",
    dir: "proof-kidapay",
    script: "./proof-kidapay/kidapay.agent.ts",
    log: "./proof-kidapay/agent-thinking-log.txt",
    status: "pending",
  },
];

const summary = {
  generatedAt: new Date().toISOString(),
  project: "Agentic QA Proof",
  openAiConfigured: Boolean(process.env.OPENAI_API_KEY),
  apps,
  status: "not-run",
};

for (const app of apps) {
  const appDir = join(root, app.dir);
  if (!existsSync(appDir)) {
    mkdirSync(appDir, { recursive: true });
  }

  if (!summary.openAiConfigured) {
    app.status = "blocked_missing_openai_key";
    app.note = "Set OPENAI_API_KEY in .env before executing this agent.";
    continue;
  }

  const result = spawnSync("node", ["--experimental-strip-types", app.script], {
    cwd: root,
    encoding: "utf-8",
    env: { ...process.env },
  });

  const output = [result.stdout ?? "", result.stderr ?? ""].join("\n").trim();
  app.status = result.status === 0 ? "passed" : "failed";
  app.note = output || "No output captured.";
  app.exitCode = result.status ?? null;

  const logPath = join(root, app.log);
  writeFileSync(logPath, output || `No output captured for ${app.name}.\n`, "utf8");
}

summary.status = summary.openAiConfigured ? (apps.every((app) => app.status === "passed") ? "passed" : "partial") : "blocked_missing_openai_key";
writeFileSync(summaryFile, JSON.stringify(summary, null, 2), "utf8");

console.log("=== AGENTIC QA PROOF REPORT ===");
console.log(`Generated: ${summary.generatedAt}`);
console.log(`OpenAI key present: ${summary.openAiConfigured}`);
for (const app of apps) {
  console.log(`${app.name}: ${app.status} | ${app.note}`);
}
console.log(`Summary written to: ${summaryFile}`);

process.exit(0);
