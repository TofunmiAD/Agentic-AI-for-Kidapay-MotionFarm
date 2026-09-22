import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const startedAt = new Date().toISOString();

async function main() {
  const url = "https://app-dev.kidapay.com/sign-in";
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  const log: string[] = [];

  try {
    log.push("[KIDAPAY] Starting Playwright validation for the sign-in flow.");
    log.push(`[KIDAPAY] Target URL: ${url}`);
    log.push(`[KIDAPAY] Started at: ${startedAt}`);

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);

    const form = page.locator("form").first();
    const hasForm = (await form.count()) > 0;
    log.push(`Form detected: ${hasForm ? "yes" : "no"}`);

    const emailField = page
      .locator(
        'input[type="email"], input[name*="email" i], input[name*="user" i], input[name*="username" i], input[id*="email" i]'
      )
      .first();

    const passwordField = page
      .locator(
        'input[type="password"], input[name*="pass" i], input[name*="password" i], input[id*="pass" i]'
      )
      .first();

    const emailVisible = (await emailField.count()) > 0 ? await emailField.isVisible().catch(() => false) : false;
    const passwordVisible = (await passwordField.count()) > 0 ? await passwordField.isVisible().catch(() => false) : false;

    log.push(`Email field visible: ${emailVisible}`);
    log.push(`Password field visible: ${passwordVisible}`);

    if (await emailField.count()) {
      await emailField.fill("invalid@example.com");
      await emailField.evaluate((element) => {
        const input = element as HTMLInputElement;
        return input.value;
      });
    }

    if (await passwordField.count()) {
      await passwordField.fill("WrongPass!123");
      await passwordField.evaluate((element) => {
        const input = element as HTMLInputElement;
        return input.value;
      });
    }

    const submitButton = page
      .locator(
        'button:has-text("Sign"), button:has-text("Log"), button:has-text("Login"), input[type="submit"], button[type="submit"]'
      )
      .first();

    const canSubmit = (await submitButton.count()) > 0;
    log.push(`Submit control detected: ${canSubmit ? "yes" : "no"}`);

    if (canSubmit) {
      await submitButton.click();
    } else {
      await page.keyboard.press("Enter");
    }

    await page.waitForTimeout(2_000);

    const bodyText = await page.locator("body").innerText();
    const sawAuthSignal = /(invalid|incorrect|error|required|denied|wrong|try again|failed)/i.test(bodyText);
    const stillOnAuthPage = page.url().includes("sign-in") || /sign[- ]?in/i.test(bodyText);

    log.push(`Auth signal found: ${sawAuthSignal}`);
    log.push(`Still on sign-in page: ${stillOnAuthPage}`);

    const summary = {
      title: "KIDAPAY LOGIN FLOW VALIDATION",
      app: "Kidapay",
      url,
      generatedAt: startedAt,
      status: sawAuthSignal || stillOnAuthPage ? "completed" : "needs-review",
      checks: [
        { label: "form-present", result: hasForm },
        { label: "email-visible", result: emailVisible },
        { label: "password-visible", result: passwordVisible },
        { label: "submit-control", result: canSubmit },
        { label: "notification-or-redirect", result: sawAuthSignal || stillOnAuthPage },
      ],
      notes: log,
    };

    const outputPath = join(process.cwd(), "proof-kidapay", "agent-thinking-log.txt");
    writeFileSync(outputPath, `${JSON.stringify(summary, null, 2)}\n`, "utf8");

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error("Kidapay browser validation failed:", error);
  process.exit(1);
});
