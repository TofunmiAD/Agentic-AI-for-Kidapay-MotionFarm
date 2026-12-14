import { expect, test } from "@playwright/test";

const apiBaseUrl = process.env.API_BASE_URL;
const healthPath = process.env.API_HEALTH_PATH || "/health";
const authToken = process.env.API_AUTH_TOKEN;

test("configured API health endpoint returns a successful response", async ({ request }) => {
  if (!apiBaseUrl) {
    test.skip(true, "Set API_BASE_URL to run the API health smoke test.");
    return;
  }

  const endpoint = new URL(healthPath, apiBaseUrl);
  const response = await request.get(endpoint.toString(), {
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
  });

  expect(
    response.ok(),
    `Expected ${endpoint.toString()} to return a 2xx response, received ${response.status()}.`,
  ).toBeTruthy();
});
