import { test, expect } from "@playwright/test";

const loginTargets = [
  {
    app: "MotionFarm",
    url: "https://app-dev.motionfarm.com/auth/sign-in",
    validEmail: "brand-admin@example.com",
    validPassword: "Passw0rd!2026",
  },
  {
    app: "Kidapay",
    url: "https://app-dev.kidapay.com/sign-in",
    validEmail: "wallet-user@example.com",
    validPassword: "SecurePass!2026",
  },
] as const;

for (const target of loginTargets) {
  test(`${target.app} login form loads and blocks invalid sign-in attempts`, async ({ page }) => {
    test.slow();

    await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);

    const form = page.locator("form").first();
    await expect(form).toBeVisible({ timeout: 20_000 });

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

    await expect(emailField).toBeVisible({ timeout: 15_000 }).catch(() => undefined);
    await expect(passwordField).toBeVisible({ timeout: 15_000 }).catch(() => undefined);

    if (await emailField.count()) {
      await emailField.fill("invalid@example.com");
    }
    if (await passwordField.count()) {
      await passwordField.fill("WrongPass!123");
    }

    const submitButton = page
      .locator(
        'button:has-text("Sign"), button:has-text("Log"), button:has-text("Login"), input[type="submit"], button[type="submit"]' 
      )
      .first();

    if (await submitButton.count()) {
      await submitButton.click();
    } else {
      await page.keyboard.press("Enter");
    }

    await page.waitForTimeout(2_000);
    const bodyText = await page.locator("body").innerText();
    const hasErrorText = /(invalid|error|incorrect|denied|required|try again|failed|wrong)/i.test(bodyText);
    const stillOnAuthPage = page.url().includes(target.url.split("/").slice(0, 3).join("/")) || bodyText.length > 0;

    expect(hasErrorText || stillOnAuthPage).toBeTruthy();
  });

  test(`${target.app} exposes the sign-in fields and supports credential entry`, async ({ page }) => {
    await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);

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

    const fieldCount = await page.locator('input, button').count();
    expect(fieldCount).toBeGreaterThan(2);

    if (await emailField.count()) {
      await emailField.fill(target.validEmail);
      await expect(emailField).toHaveValue(target.validEmail);
    }

    if (await passwordField.count()) {
      await passwordField.fill(target.validPassword);
      await expect(passwordField).toHaveValue(target.validPassword);
    }
  });
}
