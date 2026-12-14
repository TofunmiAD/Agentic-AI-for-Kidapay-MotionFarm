import { Stagehand, localBrowser } from "@browserbasehq/stagehand";
import type { Page } from "@browserbasehq/stagehand";
import dotenv from "dotenv";

dotenv.config();

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required. Set it in your environment or .env before running this agent.`);
  }
  return value;
}

async function signIn(page: Page, email: string, password: string) {
  await page.waitForFunction(
    () => Boolean(document.querySelector('input[type="email"]') && document.querySelector('input[type="password"]')),
    undefined,
    { timeout: 30_000 },
  );
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  const signInPath = new URL(await page.url()).pathname;
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(
    (path) => window.location.pathname !== path,
    signInPath,
    { timeout: 30_000 },
  );
}

async function main() {
  console.log("=== AGENTIC AI TEST START | App: MotionFarm | Agent: Stagehand + OpenAI gpt-4o ===");

  const apiKey = requiredEnv("OPENAI_API_KEY");
  const brandEmail = requiredEnv("MOTIONFARM_BRAND_EMAIL");
  const brandPassword = requiredEnv("MOTIONFARM_BRAND_PASSWORD");
  const influencerEmail = requiredEnv("MOTIONFARM_INFLUENCER_EMAIL");
  const influencerPassword = requiredEnv("MOTIONFARM_INFLUENCER_PASSWORD");
  const signInUrl = new URL(
    "/auth/sign-in",
    process.env.MOTIONFARM_BASE_URL ?? "https://app-dev.motionfarm.com",
  ).toString();

  const browser = await localBrowser.launch({
    headless: false,
    viewport: { width: 1440, height: 1100 },
  });

  let stagehand: Stagehand | undefined;
  try {
    stagehand = await Stagehand.create({
      browser,
      model: {
        modelName: "openai/gpt-4o",
        apiKey,
      },
      selfHeal: true,
    });

    const page = await browser.context.newPage(signInUrl);
    await browser.context.setActivePage(page);

    // 1. BRAND FLOW
    await signIn(page, brandEmail, brandPassword);
    await page.screenshot({ path: "./proof-motionfarm/1-logged-in.png" });

    const campaignName = `AGENT-TEST-${Date.now()}`;
    console.log(`Agent creating campaign: ${campaignName}`);

    await stagehand.act(`Create a new campaign named ${campaignName} with budget 50000 NGN, target Instagram, location Lagos age 18-35, and publish it. Describe what you see and click step by step.`);
    await page.screenshot({ path: "./proof-motionfarm/2-campaign-created.png" });

    const check1 = await stagehand.observe(`Check if campaign named ${campaignName} appears in Brand Dashboard. Answer yes or no and where.`);
    console.log("AGENT OBSERVATION DASHBOARD:", check1);

    // 2. INFLUENCER NEGATIVE + VALIDATION
    await stagehand.act("Log out of the current account.");
    await page.goto(signInUrl);
    await signIn(page, influencerEmail, influencerPassword);
    await stagehand.act(`Find campaign ${campaignName} in Discover tab and click Apply, submit dummy link https://instagram.com/p/test123`);
    await page.screenshot({ path: "./proof-motionfarm/3-influencer-applied.png" });

    await stagehand.act("Try to test validation: create campaign with -100 budget and empty title as influencer, confirm it is blocked. Try login with wrong password and confirm error shows. Do not stop, continue.");
    await page.screenshot({ path: "./proof-motionfarm/4-validation.png" });

    console.log("=== AGENTIC AI TEST DONE | Screenshots in proof-motionfarm folder ===");
  } finally {
    try {
      if (stagehand) await stagehand.close();
    } finally {
      await browser.close();
    }
  }
}

main().catch((error) => {
  console.error("MotionFarm agent failed:", error);
  process.exit(1);
});
