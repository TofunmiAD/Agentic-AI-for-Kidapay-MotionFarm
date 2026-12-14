import { expect, test } from "@playwright/test";

const loginTargets = [
  {
    app: "MotionFarm",
    url: new URL(
      "/auth/sign-in",
      process.env.MOTIONFARM_BASE_URL ?? "https://app-dev.motionfarm.com",
    ).toString(),
  },
  {
    app: "Kidapay",
    url: new URL(
      "/sign-in",
      process.env.KIDAPAY_BASE_URL ?? "https://app-dev.kidapay.com",
    ).toString(),
  },
] as const;

for (const target of loginTargets) {
  test(`${target.app} sign-in page exposes required controls`, async ({ page }) => {
    await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });

    await expect(page.locator("form").first()).toBeVisible();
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
    const submitButton = page
      .locator('button[type="submit"], input[type="submit"], button:has-text("Sign in"), button:has-text("Log in")')
      .first();

    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
    await expect(submitButton).toBeVisible();
  });
}
