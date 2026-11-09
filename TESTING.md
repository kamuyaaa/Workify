# Workify automated testing and quality assurance

## Safety boundary

Automated tests must never use the Render production database or production secrets. Vitest replaces Prisma with isolated mocks for API and business-rule tests. Playwright tests public pages only. To verify migrations against PostgreSQL, create a local `workify_test` database and copy `.env.test.example` to `.env.test` with test-only credentials.

## Tools

| Area | Tool | Current scope |
| --- | --- | --- |
| Unit and API tests | Vitest | Business rules, validation, access control and endpoint workflows |
| Component tests | React Testing Library + jsdom | Login and three-step worker onboarding |
| HTTP integration | Supertest | Express routes without a listening network port |
| Browser E2E | Playwright | Public landing, sign-up and job-exploration journey |
| Coverage | V8 coverage through Vitest | Statements, branches, functions and lines |
| Database migration check | Prisma | Optional isolated test database migration command |

## Commands

```bash
npm test
npm run test:unit
npm run test:api
npm run test:coverage
npx playwright install
npm run test:e2e
npm run test:db
npm run build
```

## Test structure

```text
tests/
  api/marketplace-api.test.js       Express API, validation, roles and workflows
  components/auth-page.test.tsx     Login and signup component behaviour
  e2e/public-pages.spec.ts          Browser-level public journey
  unit/challenge-logic.test.js      Skills and daily-challenge business rules
  setup.ts                          Shared assertions and test-only environment
```

## Current coverage

- Skill cleanup, duplicate removal, 12-skill cap, safe user serialization and AI/fallback challenge validation.
- Worker/client registration, duplicate accounts, JWT failure paths, role-based access and member-only conversations.
- Job-post budgets, approved-job visibility, applications, duplicate-application protection, private conversations, messages and notifications.
- Reports, moderation actions, profile payout/availability validation, daily challenge uniqueness, portfolio evidence and completion rules.
- Login confirmation/error feedback, signup onboarding, required skills, skill search and custom-skill entry.
- Public landing-to-signup and explore-jobs browser journey.

## Latest verified result

Run on 9 November 2026:

| Group | Tests | Result |
| --- | ---: | --- |
| Unit business rules | 9 | Passed |
| API, validation, security and workflow tests | 21 | Passed |
| React component tests | 4 | Passed |
| Playwright public E2E | 1 | Passed |
| **Total** | **35** | **35 passed, 0 failed, 0 skipped** |

Vitest coverage: **63.22% lines**, **59.54% statements**, **49.68% branches**, **65.90% functions**. The HTML report is generated in `coverage/index.html`, which is ignored by Git.

## Limitations and next steps

The suite tests high-risk application behaviour without reaching external services. It does not yet run live CRUD tests against a disposable PostgreSQL database, load test endpoints, or contact live Gemini/Cloudinary services. These are intentionally excluded to protect production data and billing. Future expansion should add disposable PostgreSQL fixtures, authenticated multi-role browser flows, upload contract tests and performance thresholds before enforcing a 90% coverage target.

## Adding tests

1. Add pure rules to `tests/unit`.
2. Add endpoint workflows to `tests/api`, using mocks or a test-only database.
3. Add React interactions to `tests/components` using accessible queries.
4. Add browser journeys to `tests/e2e`; never use production accounts or URLs.
5. Run all commands above before committing.
