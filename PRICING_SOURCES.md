# Pricing sources

All rates below are USD per **1 million tokens**, checked **2026-12-15** against official pages. They are versioned in `src/lib/catalog.ts`, not scraped at request time. Read the current provider page again before submitting if prices have changed. The report stores its original snapshot.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-15.
- GPT-6.1 Terra: input $1 / output $5 — same official URL — checked 2026-12-15.
- GPT-6 Luna: input $0.10 / output $0.50 — same official URL — checked 2026-12-15.
- Prompt caching, 30-minute write / read: Astra $10 / $0.40; Terra $1.25 / $0.05; Luna $0.125 / $0.01 — same official URL — checked 2026-12-15.
- Batch token prices are 50% of standard for these entries — same official URL — checked 2026-12-15.

Use the **Standard** table, not Fast, Ultrafast, regional, or promotional pricing. The 12-hour write tier is not modeled.

## Anthropic

- Claude Fable 5.2: input $8 / output $40 — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-15.
- Claude Sonnet 5.5: input $2 / output $10 — same official URL — checked 2026-12-15.
- Claude Haiku 5.5, prompts up to 100k: input $0.10 / output $0.50 — same official URL — checked 2026-12-15.
- Prompt caching, five-minute write / read: Fable $10 / $0.20; Sonnet $2.50 / $0.10; Haiku $0.125 / $0.01 — same official URL — checked 2026-12-15.
- Batch: 50% discount — same official URL — checked 2026-12-15.

Haiku's higher long-input price band is excluded by the application's token limits. One-hour cache writes and fast mode are not modeled.

## Google

- Gemini 4 Carbon: input $4 / output $20 — <https://aistudio.google.com/docs/pricing> — checked 2026-12-15.
- Gemini 4 Neon: input $3 / output $15 — same official URL — checked 2026-12-15.
- Gemini 4 Hydrogen: input $1.50 / output $7.50 — same official URL — checked 2026-12-15.
- Implicit cache read: Carbon $0.20; Neon $0.15; Hydrogen $0.075. Cache misses use standard input prices; no separate write premium is included as of the checked date — same official URL — checked 2026-12-15.
- Batch: 50% of standard input/output prices — same official URL — checked 2026-12-15.

**Scheduled change:** the page announces Gemini 4 cache-write changes effective 2027-01-12. Update this snapshot and the catalogue before relying on the calculator after that change. Deprecated Gemini 4 Argon is excluded rather than priced as a separately available model.

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-15.
- Mistral Small 4: input $0.15 / output $0.60 — same official URL — checked 2026-12-15.
- Ministral 3 3B: input $0.10 / output $0.10 — same official URL — checked 2026-12-15.
- Large 4 cache read: $0.07. Small 4 and Ministral have no listed cache read rate in this snapshot, so we claim no cache savings for them — same official URL — checked 2026-12-15.
- Batch: 50% discount — <https://docs.mistral.ai/inference/batch-processing> — checked 2026-12-15.
- Cache behavior: <https://docs.mistral.ai/inference/conversations/advanced/prompt-caching> — checked 2026-12-15. Cache misses are charged at ordinary input prices in the calculation.

## DeepSeek

- DeepSeek V4 Pro, peak: input $1.32 / output $3.96 — <https://api-docs.deepseek.com/quick_start/pricing/> — checked 2026-12-15.
- DeepSeek V4.1 Flash (1214), peak: input $0.30 / output $1.20 — same official URL — checked 2026-12-15.
- Prompt caching read, peak: Pro $0.044; Flash $0.006. Misses use standard input prices — same official URL — checked 2026-12-15.
- No separate batch discount is modeled. Delay-tolerant traffic does not automatically mean off-peak traffic.

We deliberately use peak rates and make no off-peak scheduling claim. The official page lists only two distinct model families. Its legacy Flash aliases resolve to the current Flash family; displaying a third name would create false coverage. Flash fills both the mid/small role for this provider. This is a documented exception to the brief's three-model wording.

## Together AI — hosted open-weight models

- Qwen4 Max: input $1.50 / output $4.50 — <https://www.together.ai/pricing> — checked 2026-12-15.
- Qwen3.8 Flash: input $0.15 / output $0.47 — same official URL — checked 2026-12-15.
- Qwen3.5 9B: input $0.17 / output $0.25 — same official URL — checked 2026-12-15.
- Qwen4 Max cache read: $0.075; no cache read rate is claimed for the other two entries — same official URL — checked 2026-12-15.
- No Together batch discount is claimed in this version. This is conservative rather than inferring a rate from a different model or pricing tab.

The three entries cover a large general model, a faster middle option, and a compact option. They are comparison choices, not an assertion that Together has an official three-tier product hierarchy.

## Application assumptions, not provider prices

- Context/output limits in the engine are conservative supported bounds, not advertised maximum model capacities. User inputs are capped at 80k input and 16k output tokens to avoid long-context bands and unpriced edge cases.
- A repeated prefix must be at least 1,024 tokens for OpenAI/DeepSeek and 4,096 for other cached entries. These are deliberately conservative calculator assumptions; actual provider minimums vary by model.
- Cache groups have twenty uses: one write or miss, nineteen reads. No storage-hour fees are claimed for implicit caching.
- Cache and batch discounts are not stacked on the same traffic. Batch is skipped where it would increase the cached bill.
- Token counts are held equal across models. Include billable reasoning tokens in output estimates; tool fees, search, tax, geography, credits, support, and contract minimums are excluded.
- Meterline commitment is the assignment's assumed flat 20% off the remaining estimate, not a published commercial price or a real quote. The headline excludes it.
