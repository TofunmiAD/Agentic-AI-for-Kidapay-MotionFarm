# Agentic QA Framework

This framework combines deterministic Playwright checks with Stagehand-driven browser automation for:

- MotionFarm: https://app-dev.motionfarm.com
- Kidapay: https://app-dev.kidapay.com

## Key focus areas

1. **Maintainable UI automation:** Use Playwright for repeatable checks and Stagehand for exploratory, AI-guided workflows. Keep selectors, assertions, and test data explicit. Account credentials are entered through local browser controls, not AI prompts.
2. **API testing:** Use Playwright's API request support for service checks. The current example is a configurable authenticated health check; add endpoint-specific contract and workflow tests as application API details become available.
3. **Type safety and reliability:** Keep TypeScript strict, validate changes with `npm run typecheck`, and make failures visible instead of silently passing when controls are missing.
4. **CI/CD integration:** Run type-checking, project verification, and configured API smoke tests automatically on pushes and pull requests with GitHub Actions.
5. **Environment and secret management:** Keep credentials and API keys in the ignored `.env` file or CI secret storage. `.env.example` should contain placeholders only.
6. **Evidence and reporting:** Preserve test reports, logs, screenshots, and traces so failures can be reviewed and reproduced.

## Setup

```bash
npm ci
npx playwright install chromium
```

Copy `.env.example` to `.env`. Add `OPENAI_API_KEY` to run the AI-driven agent. The MotionFarm agent also requires dedicated test-account credentials:

```text
MOTIONFARM_BRAND_EMAIL
MOTIONFARM_BRAND_PASSWORD
MOTIONFARM_INFLUENCER_EMAIL
MOTIONFARM_INFLUENCER_PASSWORD
```

Keep credentials in local environment variables or your CI secret store; never commit `.env` or credentials to source control.

## Validation and tests

```bash
npm test                 # verify project files and installed test libraries
npm run typecheck        # strict TypeScript check
npm run test:api         # API health smoke test (requires API_BASE_URL)
npm run test:ui          # live sign-in page checks against both apps
```

The API smoke test calls `API_HEALTH_PATH` (defaults to `/health`) on `API_BASE_URL`. Set `API_AUTH_TOKEN` if the endpoint requires a bearer token. Without `API_BASE_URL`, Playwright reports that test as skipped. Configure these as GitHub Actions variables/secrets to enable the API check in CI.

The UI checks use `MOTIONFARM_BASE_URL` and `KIDAPAY_BASE_URL` when set, otherwise they use the development URLs above. They only verify the sign-in form and controls; they do not sign in or require account credentials. Run them locally only when those environments are reachable.

## Agentic browser runs

```bash
npm run motionfarm
npm run kidapay
npm run proofs            # run both agentic proofs
```

Agentic runs use real browser sessions and can create or modify application data. Use dedicated test environments and accounts. They write reports and logs in the corresponding proof folders.

## CI

GitHub Actions runs dependency installation, TypeScript validation, the project smoke check, and the configured API health test for pushes and pull requests. Live UI and AI agent runs are intentionally not part of CI because they depend on external application availability and credentials.
