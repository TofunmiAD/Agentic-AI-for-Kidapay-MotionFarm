import { existsSync } from "node:fs";
import { join } from "node:path";

const projectRoot = process.cwd();
const requiredFiles = [
  "package.json",
  ".env.example",
  ".gitignore",
  "tsconfig.json",
  "proof-motionfarm/motionfarm.agent.ts",
  "proof-kidapay/kidapay.agent.ts",
];

const missing = requiredFiles.filter((file) => !existsSync(join(projectRoot, file)));
if (missing.length > 0) {
  console.error("Missing required project files:");
  for (const file of missing) console.error(`- ${file}`);
  process.exit(1);
}

const stagehand = await import("@browserbasehq/stagehand");
if (typeof stagehand.Stagehand !== "function" || !stagehand.localBrowser) {
  throw new Error("Stagehand package is not exporting the expected API.");
}

const playwright = await import("@playwright/test");
if (!playwright.chromium) {
  throw new Error("Playwright Chromium package is missing or not imported correctly.");
}

console.log("✅ Project structure verified");
console.log("✅ Stagehand and Playwright dependencies resolved");
console.log("✅ Agentic QA project is ready for execution");
