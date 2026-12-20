# Submission checklist

Received: **15 December 2026**. PDF deadline: **21 December 2026, 11:59 PM IST** (release + 6 days). Use an explicit submission-form closing time if it differs. Do not wait until the last hour.

## What this assignment asks for

A free public LLM cost optimizer, with no login and no email gate before results. It must accept multiple workloads, offer AI intake with review and fallback, calculate sourced savings deterministically, capture optional leads in a backend, email reports, and create public report links with dynamic social previews. It is also a product exercise: target users, distribution, economics, real conversations, and honest decisions matter as much as the code.

## Files at repository root

- [x] README.md
- [x] ARCHITECTURE.md
- [x] DEVLOG.md — additionally requested in the submission-form screenshot.
- [x] BUILD_LOG.md — entries for 15 and 20 December; 16–19 December have no recorded work.
- [x] RETRO.md — five reflections based on recorded work and the candidate's 7–8/10 self-rating.
- [x] TESTS.md
- [x] PRICING_SOURCES.md
- [x] MODEL_TIERS.md
- [x] PROMPTS.md
- [x] GTM.md
- [x] UNIT_ECONOMICS.md
- [x] CUSTOMER_CONVERSATIONS.md — one conversation is summarized; two are still required.
- [x] USER_INTERVIEWS.md — one startup intern's feedback, paraphrased because exact quotes were not recorded.
- [x] LANDING_COPY.md
- [x] METRICS.md
- [x] .github/workflows/ci.yml

File presence alone is not a valid submission. Finish the pending evidence honestly.

## Before submitting the form

- [x] Push the project to [shivam62028/Credex](https://github.com/shivam62028/Credex) with the assignment files at the repository root.
- [x] Verify the repository visibility and read the root file list anonymously.
- [ ] Make meaningful commits on at least five actual calendar days in the assignment window. Do not backdate.
- [ ] Complete each day's build log with real hours and observations.
- [ ] Conduct three real 10–15-minute customer conversations. Include required context, three genuine quotes each, a surprise, and what changed.
- [x] Finish the five retrospective answers from recorded work, with missing evidence explicitly acknowledged.
- [x] Connect the dedicated production Neon database and verify the canonical Vercel production URL.
- [x] Configure Gemini free-tier intake and Resend's test sender in Vercel Production. The test sender can deliver only to the Resend account address; public email delivery still needs a verified domain.
- [ ] Check the live provider prices and model tiers once more during submission week.
- [x] Deploy the app to [credex-xi.vercel.app](https://credex-xi.vercel.app) and verify anonymous access, live Gemini intake, and a Resend test email.
- [x] Verify a real intake response, public report persistence, and transactional email to the candidate's own address. Automated tests cover the AI fallback and private lead separation.
- [x] Verify that a production report has social metadata and serves a dynamic PNG at its public HTTPS URL.
- [x] Run mobile Lighthouse on the deployed URL. Measured 97 Performance, 100 Accessibility, and 93 Best Practices.
- [x] Confirm the latest GitHub commit has green CI checks. The [Gemini schema run](https://github.com/shivam62028/Credex/actions/runs/50656410847) passed; recheck after any new push.
- [x] Record a local walkthrough of the implemented flow. Available at `docs/demo/meterline-demo.webm`; the AI-off fallback is shown honestly.
- [x] Publish the walkthrough recording and add it and the production URL to README.md alongside the three screenshots.
- [ ] Update the walkthrough with live intake and email once the production providers are configured.
- [ ] Submit one Google Form response with the public repository and live URL.

## Walkthrough preparation

Be ready to explain why caching and batch don't stack here; why routing is an alternative to replacement; why a valid AI JSON response can still contain a bad estimate; how the database reserves a daily budget atomically; and what a quality tier can and cannot prove. Explain the documented DeepSeek two-family exception without inventing another model.
