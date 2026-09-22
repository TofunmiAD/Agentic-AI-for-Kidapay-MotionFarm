import { Stagehand, localBrowser } from "@browserbasehq/stagehand";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("=== AGENTIC AI TEST START | App: MotionFarm | Agent: Stagehand + OpenAI gpt-4o ===");

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required. Set it in your environment or .env before running this agent.");
  }

  const browser = await localBrowser.launch({
    headless: false,
    viewport: { width: 1440, height: 1100 },
  });

  const stagehand = await Stagehand.create({
    browser,
    model: {
      modelName: "openai/gpt-4o",
      apiKey,
    },
    logLevel: "info",
    selfHeal: true,
  });

  const page = (await browser.context.pages())[0] ?? (await browser.context.newPage());

  // 1. BRAND FLOW
  await page.goto("https://app-dev.motionfarm.com");
  await stagehand.act("Login as brand user with email brand_test+01@gmail.com and password Test@1234. If login fails, take screenshot and report.");
  await page.screenshot({ path: "./proof-motionfarm/1-logged-in.png" });

  const campaignName = `AGENT-TEST-${Date.now()}`;
  console.log(`Agent creating campaign: ${campaignName}`);

  await stagehand.act(`Create a new campaign named ${campaignName} with budget 50000 NGN, target Instagram, location Lagos age 18-35, and publish it. Describe what you see and click step by step.`);
  await page.screenshot({ path: "./proof-motionfarm/2-campaign-created.png" });

  const check1 = await stagehand.observe(`Check if campaign named ${campaignName} appears in Brand Dashboard. Answer yes or no and where.`);
  console.log("AGENT OBSERVATION DASHBOARD:", check1);

  // 2. INFLUENCER NEGATIVE + VALIDATION
  await stagehand.act("Logout, then login as influencer with email influencer_test+01@gmail.com and password Test@1234");
  await stagehand.act(`Find campaign ${campaignName} in Discover tab and click Apply, submit dummy link https://instagram.com/p/test123`);
  await page.screenshot({ path: "./proof-motionfarm/3-influencer-applied.png" });

  await stagehand.act("Try to test validation: create campaign with -100 budget and empty title as influencer, confirm it is blocked. Try login with wrong password and confirm error shows. Do not stop, continue.");
  await page.screenshot({ path: "./proof-motionfarm/4-validation.png" });

  console.log("=== AGENTIC AI TEST DONE | Screenshots in proof-motionfarm folder ===");
  await stagehand.close();
  await browser.close();
}

main().catch((error) => {
  console.error("MotionFarm agent failed:", error);
  process.exit(1);
});
