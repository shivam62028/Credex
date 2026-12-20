# Tests

Run `npm ci` first, then `npm test`. The unit suite contains 42 tests across seven files. It does not use a paid key or send email. SQLite tests use an isolated temporary database.

`tests/usage-import.test.ts` checks that imported monthly token totals become the intended per-request averages and that unsupported models or invalid averages are rejected.

## `tests/engine.test.ts` — 13 tests

1. Published list-price calculation in million-token units.
2. Zero-volume cost, savings, and percentage stay finite and zero.
3. Frontier quality excludes lower-tier routing and model options.
4. Code and multi-step tasks have stricter capability floors.
5. Cache calculations charge one warm-up write per twenty uses.
6. Too-short prefixes and tiny traffic volumes receive no cache saving.
7. Batch applies only to the delay-tolerant fraction.
8. Cached input and batch are not discounted twice on the same traffic.
9. Replacement and routing are mutually exclusive; the lever sum exactly reconciles to savings.
10. A routing scenario can win when full-model replacement would violate the quality floor.
11. Already-efficient setups receive no invented additional savings.
12. The assumed 20% commitment is separate from headline savings.
13. Comparison options prefer cache-only pricing when batch would increase the cost.
14. Below-floor current models are flagged rather than described as satisfying a new quality requirement.
15. Nonnegative savings and no bill increase across representative models, batch fractions, and requirements.

## `tests/schema.test.ts` — 8 tests

1. Complete structured intake with inferred-field markers is accepted.
2. Hallucinated model IDs are rejected.
3. Negative volumes, string numbers, invalid fractions, and infinite values are rejected.
4. Unknown fields, unsupported inferred markers, and missing flags are rejected.
5. AI extraction requires one to five lines.
6. Duplicate line IDs are rejected before saving a report.
7. Lead capture requires consent, valid email, and a real UUID shape.
8. Description length is bounded before a provider call.

## `tests/intake.test.ts` — 6 tests

1. Structured output passes validation; provider payload uses strict schema, no storage, and a fixed output cap.
2. Truncation, refusal, malformed JSON, and schema-invalid output fail safely.
3. Failed paid requests are never retried automatically.
4. Configuration cannot raise the hard daily call ceiling; bad limits fail closed.
5. A UTF-8-byte upper bound on accepted input plus capped output costs less than the reservation, and daily reservations stay below $5.

Provider HTTP is mocked. These test the boundary, not the model's understanding of language.

## `tests/storage.test.ts` — 3 tests

1. Concurrent reservations stop exactly at the counter limit.
2. A saved snapshot can be read back, with custom names and embedded email/company strings removed.
3. Malformed and nonexistent public URLs return no report.

## `tests/http.test.ts` — 4 tests

1. Cross-origin writes and unsupported content types are rejected.
2. Streamed bodies are capped even when `Content-Length` is absent.
3. Malformed JSON produces a client error.
4. Vercel's stable production domain is used unless the project specifies an explicit origin.

## `tests/endpoints.test.ts` — 4 tests

1. A private lead is saved, repeated submission does not send a second email, and the mocked email contains the actual report URL.
2. Provider failure produces an honest delivery error; a retry uses the same idempotency key.
3. A zero daily AI allowance returns 429 before any paid provider request.

External provider HTTP is mocked. No real API key or email account is used.

## `tests/e2e/app.spec.ts` — 6 browser tests

Install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`.

- Manual input, browser reload persistence, a computed report, durable public link, server-rendered card tags, a real generated PNG response, and mobile overflow.
- Monthly usage CSV import, per-request token averages, and calculation from imported data.
- JSON export and the email form, including usable report sharing when email delivery is unconfigured.
- AI-off fallback that leaves the calculator usable.
- Mocked AI extraction appears as a reviewable form with estimates marked; calculation does not run until requested.
- Axe checks of the editor and results against WCAG A/AA rules. These complement, rather than replace, keyboard and visual review.

Browser tests start an isolated server on port 3100 with a temporary SQLite database. They do not use live provider keys or write to the preview's database. Screenshots are written to `docs/screenshots/`. Trace files are retained on failure. CI runs lint, type checking, unit tests, build, and Chromium checks on pushes to `main` and pull requests.

For a local production smoke test, build first, then run with `E2E_PRODUCTION=true`. In PowerShell: `$env:E2E_PRODUCTION='true'` followed by `npm run test:e2e`. The test server allows local SQLite only for this run. Do not use that override on a public serverless deployment.

## Checks that still require a deployment

The local suite is not evidence of a real OpenAI response, email delivery, Postgres behavior under concurrency, a reachable public URL, or Lighthouse scores on that URL. Test those with your own connected services and record the actual results in `DEVLOG.md`. The backend intentionally reports a configuration error instead of pretending an unconfigured integration succeeded.

