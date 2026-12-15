# Architecture

The expensive part of this product should be thinking about a workload, not operating the product. The calculator runs locally and the server only handles intake, saving, and email.

```mermaid
flowchart TD
    A[Workload description] --> B[POST /api/intake]
    B --> C[Length and origin validation]
    C --> D[Shared IP limit and atomic daily reservation]
    D --> E[OpenAI structured output / 20 second timeout]
    E --> F[Zod validation]
    F --> G[Editable workload form]
    H[Manual entry / local browser draft] --> G
    G --> I[User reviews and calculates]
    I --> J[Deterministic TypeScript cost engine]
    K[Versioned catalogue and task tiers] --> J
    J --> L[Results, comparisons, lever chart, JSON]
    L --> M[Explicitly create public link]
    M --> N[Server validates and recalculates]
    N --> O[(Postgres public snapshot)]
    O --> P[Server-rendered report + OG image]
    P --> Q[Optional email form]
    Q --> R[(Separate private leads)]
    R --> S[Resend report email]
```

## Stack

Next.js provides React rendering, server routes, metadata, and `ImageResponse` in one deployment. TypeScript makes the form, catalogue, and report contract explicit. Zod is shared at the client/server boundary. Plain CSS provides the visual design without a dashboard template. Lucide supplies icons. There are no external font calls, analytics scripts, or authentication dependencies.

Postgres is the production database. Local development uses SQLite to make the first run useful without credentials. Both adapters use parameterized statements. The three tables are reports, private leads, and counters. A report is an immutable JSON snapshot containing the prices and recommendations used at creation time; later catalogue changes do not rewrite old reports.

## Intake and review

The LLM receives a capped description and an exact JSON schema, not a tool list. It cannot call the calculator. Unknown models, strings in numeric fields, bad fractions, extra fields, incomplete responses, and missing required flags are rejected. Defaults and conversions must be marked in `inferred`. These markers guide review; schema validation cannot prove the language model correctly understood a description.

The form appears before the calculation button is used. Editing an inferred field removes its marker. A failed AI request leaves existing lines intact and explains how to continue manually. Descriptions are not stored by the app; the provider request sets `store:false`. This does not override the provider's own account-level retention rules.

## Savings calculation

Baseline uses published list prices and any existing cache/batch flags. Eligible models must satisfy the per-task tier floor and our supported input bounds. Full replacement and mixed routing are alternative strategies. Caching is applied to the chosen strategy, including warm-up. Batch is compared against the cached result and is used only when cheaper. Every waterfall stage is non-increasing.

The chart reconciles to `current - optimized`. Commitment is a separate 20% scenario applied to the remaining bill. See `MODEL_TIERS.md` for quality judgments and `PRICING_SOURCES.md` for exclusions. A proposed migration is not a quality guarantee.

## Cost and latency bounds

Intake accepts at most 4,000 characters and an 18,000-byte HTTP body. The fixed `gpt-6-luna` request has a 2,400-token maximum output, no tools, no retries, and a 20-second timeout. A test bounds input conservatively by UTF-8 bytes plus the prompt, schema, and 2,048 overhead tokens. At the checked input/output rates, that is below the $0.01 reservation.

An atomic database upsert reserves one of 450 calls per UTC day **before** a paid request. Failed or timed-out calls still consume the reservation, since a timeout does not prove the provider did no work. The resulting maximum is $4.50/day for this endpoint at the checked rates. A lower environment cap is allowed; a larger value is clamped. Use a dedicated key and re-check rates before changing the model. This application cannot bound unrelated calls made with the same key elsewhere.

Per IP, intake allows 5 calls/hour, report storage 20/hour, and leads 5/hour. Global limits are 2,000 public reports/day and 100 email attempts/day. Counters are durable and shared between server instances. Production rejects requests if proxy configuration or the database is unavailable. Vercel's `x-real-ip` must be the platform-provided header; a custom host must overwrite it at the edge. We hash the IP rather than storing it in plaintext.

At the daily AI cap, the server returns 429 and the manual form remains available. The email form has a honeypot, maximum lengths, explicit consent, and a Resend idempotency key. A delivery failure is reported honestly; retry reuses the same logical lead. It is an immediate-delivery MVP, not a background outbox with guaranteed delivery.

## Privacy

Creating a public link is an explicit action. A public snapshot includes models, volume, task, token counts, and savings. It excludes email, company, role, and user-supplied workload names. Leads are kept in their own table. UUID links are unlisted, not access control; `noindex` discourages indexing but cannot make a public link private. The UI explains this before sharing.

## At 10,000 reports/day

The current 2,000/day ceiling intentionally prevents that volume. To raise it, first measure demand and remove the limit deliberately. Reuse public snapshots by content hash where the visitor opts in, cache report reads and images at the CDN, and move email to a queue with a retrying outbox. Add database migrations, retention jobs, structured operational metrics, and a protected deletion tool for support.

The AI allowance would remain small: visitors can always enter the form manually. If all 10,000 reports needed AI, the present budget would reject most of them. Increase the budget only after measuring cost and conversion; add a challenge on suspicious IPs and reserve estimated microdollars rather than a fixed penny if multiple intake models are introduced. Use a pooled database with tested row contention. Run the same SQL integration suite against a real Postgres service before treating the local SQLite checks as production evidence.
