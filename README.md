# Meterline

Meterline helps an engineer or founder work out whether their LLM bill is paying for capability they don't need. Describe a workload or enter it manually, compare a concrete set of model and pricing changes, and save a report without creating an account. The cost calculations are regular TypeScript; an LLM is used only to draft the input form.

Meterline is the fictional company in the Credex assignment. The UI does not pretend that a real Meterline sales service exists.

## Preview

![Workload editor](docs/screenshots/01-workload-desktop.png)

![Savings report](docs/screenshots/02-results-desktop.png)

![Public report on mobile](docs/screenshots/03-report-mobile.png)

**Live deployment:** [credex-xi.vercel.app](https://credex-xi.vercel.app)

**Demo video:** [download the walkthrough recording](https://raw.githubusercontent.com/shivam62028/Credex/main/docs/demo/meterline-demo.webm). It shows workload editing, the manual fallback, results, sharing, and the generated social card.

Live AI extraction and transactional email require production provider credentials. For a free-tier AI option, create a key in Google AI Studio and set `GEMINI_API_KEY` in Vercel Production. When present, it is used before OpenAI. Free-tier availability and limits depend on the Google project. See [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) for the remaining assignment requirements.

For a small demo without a sending domain, Gmail SMTP is also supported. Set `GMAIL_USER` to your Gmail address and `GMAIL_APP_PASSWORD` to a Google app password in Vercel Production, then redeploy. This selects Gmail before Resend and sends from that Gmail address. The app keeps its 100-message daily cap; Gmail's own limits also apply. Never use your normal Google password. Google requires 2-Step Verification to create an app password, and some account types do not offer this option. SMTP cannot guarantee exactly-once delivery after an ambiguous network failure, so check the sent mailbox before retrying a timeout.

## Run locally

Use Node.js 22.14 or newer in the 22.x line. Local development uses Node's SQLite driver and writes `data/meterline.sqlite`; no database account is needed to try it.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env.local` instead of `cp` if preferred. Open <http://localhost:3000>. The two initial workloads are editable examples, not your real usage. Drafts persist in local storage; clearing site data removes them.

You can also import a monthly usage CSV. Download [the example](public/usage-example.csv) and replace its rows with your own model IDs, request counts, and total input/output tokens. The import runs in the browser and converts monthly totals to per-request averages for review. It does not connect to a provider account or track future bills automatically. The editor shows the arithmetic behind monthly input tokens.

With no API keys, the manual calculator, report breakdown, JSON download, and local public reports work. AI intake and email show a clear configuration message. There is no simulated AI response or pretend email delivery.

## Configuration

| Variable                | Purpose                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | Pooled Postgres connection string. Required for a public/serverless deployment.                    |
| `OPENAI_API_KEY`        | Server-only key for the required AI intake. Leave empty to turn AI off.                            |
| `GEMINI_API_KEY`        | Server-only Google AI Studio key. Selected before OpenAI when present.                             |
| `AI_DAILY_CALL_LIMIT`   | Optional lower cap. Hard ceiling is 450 calls/day, reserving $0.01 each.                           |
| `RESEND_API_KEY`        | Server-only transactional email key.                                                               |
| `EMAIL_FROM`            | Sender on a domain you verified in Resend.                                                         |
| `APP_URL`               | Canonical origin override. Required on hosts that do not supply Vercel's production domain.        |
| `METERLINE_BOOKING_URL` | Optional real calendar URL, included in requested call emails.                                     |
| `TRUST_PROXY`           | Set to `true` only if your reverse proxy overwrites `x-real-ip`. Vercel is detected automatically. |
| `ALLOW_LOCAL_DB`        | `true` only for local production smoke tests. Never set this on Vercel.                            |

No variable uses the `NEXT_PUBLIC_` prefix. Do not commit `.env.local`. Use a dedicated intake key, not a key shared with other applications.

## Deploy

1. Push this folder to the public GitHub repository. `package.json` and the assignment Markdown files belong at the repository root.
2. In Vercel, import the GitHub repository. Select the **Next.js** preset and leave the root directory as **./**. The production branch is `main`.
3. Create a Neon or Supabase database and add its pooled connection string as `DATABASE_URL` in Vercel's **Production** environment. Tables are created on the first backend request, so the role needs permission to create them.
4. Add `GEMINI_API_KEY` or `OPENAI_API_KEY`, plus `RESEND_API_KEY` and `EMAIL_FROM` in that same environment. Use a sender verified in Resend for public email delivery. Vercel's system environment variables supply the stable production domain. Set `APP_URL` only if you need to override it, or if those variables are disabled. Leave `ALLOW_LOCAL_DB` unset.
5. Deploy and open the stable production URL in an incognito window. Check manual input, real AI extraction, the public report and its preview image, and email delivery to an address you own.
6. Run mobile Lighthouse against the actual deployed URL. Required minimums: performance 85, accessibility 90, best practices 90. Record real scores in `DEVLOG.md`.

For another host, set a stable HTTPS origin and use a reverse proxy which replaces `x-real-ip`; then set `TRUST_PROXY=true`. Backend writes fail closed in production if a trustworthy IP or database is missing.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser tests start a local development server if one is not already running. They save the three screenshots above and check draft persistence, public storage, metadata, the generated preview image, AI fallback, review-before-calculation, mobile overflow, and accessibility. Unit tests never call a paid provider. [TESTS.md](TESTS.md) lists the coverage.

## Decisions

1. **Next.js and TypeScript:** the public report needs server-rendered metadata and a dynamic image. Keeping that beside the API routes avoids a second deployment and a cross-origin API.
2. **AI for intake, code for money:** AI helps with messy descriptions. It cannot write prices, quality tiers, or savings into the report. Every extracted field is editable.
3. **Conservative cache math:** assume one write per twenty prefix uses, enforce a minimum prefix length, and avoid cache/batch stacking. This leaves some savings unclaimed but makes the explanation easier to defend.
4. **Public snapshots, private leads:** models and traffic volumes belong in an explicitly public report. Email, company, and role are stored separately. Custom workload names are replaced because they can contain company names too.
5. **Postgres in production, SQLite locally:** durable shared counters matter for an AI budget cap. Local setup still works without signing up for three services. The code uses a small SQL adapter rather than introducing an ORM for three tables.

## Read next

- [ARCHITECTURE.md](ARCHITECTURE.md): data flow, safety limits, and scaling plan.
- [PRICING_SOURCES.md](PRICING_SOURCES.md) and [MODEL_TIERS.md](MODEL_TIERS.md): prices, evidence, and judgments.
- [PROMPTS.md](PROMPTS.md): exact intake instructions and schema.
- [BUILD_LOG.md](BUILD_LOG.md), [DEVLOG.md](DEVLOG.md), and [RETRO.md](RETRO.md): work record and implementation notes.
- [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), and [METRICS.md](METRICS.md): the business case, explicitly based on assumptions.

AI coding assistance was used for this implementation and documentation. The remaining candidate work includes three real interviews, the daily build records, and the final retrospective.
