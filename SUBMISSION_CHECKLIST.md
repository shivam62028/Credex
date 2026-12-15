# Submission checklist

Received: **15 December 2026**. PDF deadline: **21 December 2026, 11:59 PM IST** (release + 6 days). Use an explicit submission-form closing time if it differs. Do not wait until the last hour.

## What this assignment asks for

A free public LLM cost optimizer, with no login and no email gate before results. It must accept multiple workloads, offer AI intake with review and fallback, calculate sourced savings deterministically, capture optional leads in a backend, email reports, and create public report links with dynamic social previews. It is also a product exercise: target users, distribution, economics, real conversations, and honest decisions matter as much as the code.

## Files at repository root

- [x] README.md
- [x] ARCHITECTURE.md
- [x] DEVLOG.md — additionally requested in the submission-form screenshot.
- [x] BUILD_LOG.md — day one notes and five clearly pending daily sections.
- [x] RETRO.md — actual implementation notes; final personal reflection remains pending.
- [x] TESTS.md
- [x] PRICING_SOURCES.md
- [x] MODEL_TIERS.md
- [x] PROMPTS.md
- [x] GTM.md
- [x] UNIT_ECONOMICS.md
- [x] CUSTOMER_CONVERSATIONS.md — real interviews still required; template is not completion.
- [x] LANDING_COPY.md
- [x] METRICS.md
- [x] .github/workflows/ci.yml

File presence alone is not a valid submission. Finish the pending evidence honestly.

## Before submitting the form

- [ ] Provide the destination GitHub repository; push the project with this folder as repository root.
- [ ] Make the repository public. Confirm files can be read while signed out.
- [ ] Make meaningful commits on at least five actual calendar days in the assignment window. Do not backdate.
- [ ] Complete each day's build log with real hours and observations.
- [ ] Conduct three real 10–15-minute customer conversations. Include required context, three genuine quotes each, a surprise, and what changed.
- [ ] Review and finish the five retrospective answers, 150–400 words each.
- [ ] Configure production Postgres, OpenAI, Resend, verified sender, and canonical APP_URL.
- [ ] Check the live provider prices and model tiers once more during submission week.
- [ ] Deploy the complete app. Test the URL in an incognito window.
- [ ] Verify real intake, safe fallback, saved reports across restarts, private lead separation, and transactional email to your own address.
- [ ] Verify the public report's generated social card at a real HTTPS URL.
- [ ] Run mobile Lighthouse on the deployed URL: performance ≥85, accessibility ≥90, best practices ≥90. Record actual scores.
- [ ] Confirm the latest GitHub commit has green CI checks.
- [x] Record a local walkthrough of the implemented flow. Available at `docs/demo/meterline-demo.webm`; the AI-off fallback is shown honestly.
- [ ] Publish the recording or record a narrated replacement after connecting the services. Show live intake, review/edit, calculation, comparisons, sharing, and email. Explain a formula and a trade-off in your own words.
- [ ] Add the real deployment and demo video links to README.md; keep the three real screenshots.
- [ ] Submit one Google Form response with the public repository and live URL.

## Walkthrough preparation

Be ready to explain why caching and batch don't stack here; why routing is an alternative to replacement; why a valid AI JSON response can still contain a bad estimate; how the database reserves a daily budget atomically; and what a quality tier can and cannot prove. Explain the documented DeepSeek two-family exception without inventing another model.
