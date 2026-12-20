# Development notes

This file records implementation details. `BUILD_LOG.md` is the separate six-day record requested by the brief.

## 2026-12-15

Read the eight-page brief and the submission-form screenshot. The form adds `DEVLOG.md` to the required root files, so both logs are included. The user confirmed receipt on 15 December. The brief's release-plus-six-days rule gives 21 December at 11:59 PM IST; an explicit form closing time should take precedence if different.

Created an isolated `meterline` folder; the existing workspace projects were left alone. Built the workload editor, deterministic engine, intake endpoint, report persistence, public reports, generated OG image, and transactional email integration. Split the UI into named components and formatted the code for review.

The first automated pass ran 32 tests successfully. Type checking caught an incorrect form ref type; the editor scroll target was changed to `HTMLFormElement`. Lint found Next's internal-link rule and the browser-draft hydration effect. Internal navigation uses `Link`; the one deliberate post-hydration restoration has a narrowly documented lint exception.

Pricing was checked on the official provider pages on the date above. DeepSeek publishes two distinct model families, so there is no invented third model to satisfy the brief literally. Cache-prefix minimums and supported context bounds are conservative application assumptions, separated from token prices.

Browser checks caught a locale-dependent hydration failure in public report volumes: the server rendered `2,00,000` while the browser expected `200,000`. Explicit `en-US` number formatting fixes it. Low-contrast helper text was darkened, and a corrupted arrow in the shared-page CTA was replaced with an SVG icon. These were actual integration findings, not invented retrospective examples.

Final local checks: lint and TypeScript pass, the production build succeeds, and all 37 unit/integration tests pass. All four Chromium browser tests pass in both development and production mode. The editor and results have no Axe violations in the tested WCAG A/AA rules. A dependency audit of production packages reports zero known vulnerabilities at the time of this check. Three real screenshots are in `docs/screenshots/`.

No paid API call has been made. No real email has been sent; provider delivery is mocked in the automated tests. OpenAI, Resend, a production database, the public repository, and the live deployment still need configuration. A real, silent browser walkthrough was recorded to `docs/demo/meterline-demo.webm`; it visibly includes the unconfigured-AI fallback rather than a fake extraction result.

## Deployment verification — complete with real measurements

- Production URL: [credex-xi.vercel.app](https://credex-xi.vercel.app). An anonymous request opened the home page, saved a synthetic report, read the public report with its social tags, and downloaded the generated PNG.
- Public repository URL: [shivam62028/Credex](https://github.com/shivam62028/Credex). The first [GitHub Actions run](https://github.com/shivam62028/Credex/actions/runs/50625066946) passed.
- Successful real intake: pending API credentials.
- Successful transactional email to an address owned by the candidate: pending verified sender and credentials.
- Postgres smoke test: the production app wrote and read a public snapshot using its dedicated Neon database. The snapshot omitted the custom workload name.
- Mobile Lighthouse on [the deployed homepage](https://credex-xi.vercel.app): **97 Performance, 100 Accessibility, 93 Best Practices**. Measured with Lighthouse 12.8.2 using the mobile preset.
- Public demo video: [download the recorded walkthrough](https://raw.githubusercontent.com/shivam62028/Credex/main/docs/demo/meterline-demo.webm).

Do not label the project submission-ready while these items or the real customer conversations are missing.

## 2026-12-20 — feedback and usage import

The candidate reported one conversation with an intern at a startup. The person wanted less repeated expense entry and a clearer explanation of input tokens. The exact date and words were not recorded, so USER_INTERVIEWS.md uses a paraphrase and says what is missing. I added an in-browser CSV import for monthly request and token totals and a live input-token calculation beside the editor fields. A direct provider connection would need separate credentials, provider-specific data mapping, and ongoing consent; this change does not claim to provide that.

## 2026-12-20 — live provider checks

OpenAI returned `credit_balance_exhausted` with the candidate's key. Since the candidate could not add paid credits, the intake gained a Gemini free-tier option. The first real Gemini response used the wrong field name and shape, despite returning JSON. I added a response schema and kept Zod validation. A second live request returned HTTP 200 with one reviewable workload and the stated 10,000 requests. The user confirmed that the Resend test report arrived in their account inbox. The saved public report returned HTTP 200, exposed its social image metadata, and served a PNG. Resend's `onboarding@resend.dev` test sender cannot deliver to arbitrary visitors. The missing interview evidence and commit days remain missing.
