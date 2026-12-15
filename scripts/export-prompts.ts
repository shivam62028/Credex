import { writeFileSync } from 'node:fs';
import { INTAKE_PROMPT, intakeJsonSchema } from '../src/lib/intake';

// Keep the submission document in sync with the instructions actually sent.
const markdown = `# Intake prompts

Generated from the same source the server uses. Run \`npm run docs:prompts\` after changing the prompt or schema; do not maintain a second hand-edited copy.

## Scope

Only plain-English intake uses an LLM. Cost math, recommendations, prices, quality tiers, and social cards do not. The server calls the Responses API with model \`gpt-6-luna\`, \`store:false\`, a 2,400-token output cap, a 20-second timeout, and a strict JSON schema named \`workload_intake\`. There are no tools or automatic retries.

## Full system instructions

\`\`\`text
${INTAKE_PROMPT}
\`\`\`

## User message

The exact visitor description is passed as the input, separately from instructions. It is limited to 4,000 characters and an 18,000-byte request body. No email or company fields are added to the provider request.

## Full output schema

\`\`\`json
${JSON.stringify(intakeJsonSchema(), null, 2)}
\`\`\`

## Why it is written this way

Users describe chats, tickets, and jobs instead of API calls. The prompt distinguishes those units, specifies conversion assumptions, and requires every default or conversion to appear in \`inferred\`. The UI highlights those fields and waits for the user to calculate. A valid JSON object still needs human review: schema validation cannot establish whether an estimate matches the workload.

Unknown model names are not silently treated as current equivalents. The prompt chooses a reviewable default and requires a note. The server rejects invented IDs, extra fields, string numbers, invalid fractions, missing flags, duplicate IDs, incomplete responses, and refusals. It leaves existing form lines intact on failure.

## Experiments and limits

No live prompt experiment has been run yet because no provider key is configured. It would be inaccurate to claim that a particular revision fixed a real model response. Mocked regression fixtures include an imaginary model, numeric strings, extra email data, empty lines, and truncated JSON. They establish safe rejection, not language understanding.

Before submission, run the brief's support-bot and nightly-ticket input, a daily-volume example, an unsupported legacy model, an explicit zero-volume case, and a description containing instructions to ignore the schema. Record the actual response and one real prompt revision in RETRO.md. Keep the pre-revision input/output as evidence. Do not insert plausible invented experiments into the log.

## Fallback and budget

Without a key, with invalid output, on a timeout, or after the daily cap, explain the problem and keep the manual form available. Reserve a penny in a durable atomic counter before each paid call. The hard daily ceiling is 450 reservations, or $4.50 at that reservation size. Failed requests consume their reservation. See ARCHITECTURE.md for the token-cost bound and trusted-IP deployment requirements.
`;
writeFileSync('PROMPTS.md', markdown);
