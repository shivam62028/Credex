# Task quality tiers

These are screening rules for a cost comparison, not a claim that models are interchangeable. The sources below establish each model's intended capability and task positioning. The ordinal placements are our judgment; they are not benchmark scores or measured pass rates on a customer's data.

Tier 1 means economy: start with narrow, verifiable tasks. Tier 2 means balanced: a candidate for general business tasks. Tier 3 means frontier: a candidate for demanding tasks where a capability downgrade is not permitted. Every migration still needs a held-out workload evaluation.

| Model                     | Chat | Extraction | Summary | Code | RAG/Q&A | Agents | Evidence                                                                            |
| ------------------------- | ---- | ---------- | ------- | ---- | ------- | ------ | ----------------------------------------------------------------------------------- |
| GPT-6.3 Astra             | 3    | 3          | 3       | 3    | 3       | 3      | [OpenAI model guide](https://developers.openai.com/api/docs/models)                 |
| GPT-6.1 Terra             | 2    | 2          | 2       | 2    | 2       | 2      | [OpenAI model guide](https://developers.openai.com/api/docs/models)                 |
| GPT-6 Luna                | 1    | 1          | 1       | 1    | 1       | 1      | [OpenAI model guide](https://developers.openai.com/api/docs/models)                 |
| Claude Fable 5.2          | 3    | 3          | 3       | 3    | 3       | 3      | [Anthropic overview](https://platform.claude.com/docs/en/models/overview)           |
| Claude Sonnet 5.5         | 2    | 2          | 2       | 3    | 2       | 3      | [Anthropic overview](https://platform.claude.com/docs/en/models/overview)           |
| Claude Haiku 5.5          | 1    | 1          | 1       | 1    | 1       | 1      | [Anthropic overview](https://platform.claude.com/docs/en/models/overview)           |
| Gemini 4 Carbon           | 3    | 3          | 3       | 3    | 3       | 3      | [Carbon documentation](https://aistudio.google.com/docs/models/gemini-4-carbon)     |
| Gemini 4 Neon             | 2    | 2          | 2       | 3    | 2       | 3      | [Neon documentation](https://aistudio.google.com/docs/models/gemini-4-neon)         |
| Gemini 4 Hydrogen         | 1    | 1          | 1       | 2    | 1       | 2      | [Hydrogen documentation](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Mistral Large 4           | 2    | 2          | 2       | 2    | 2       | 2      | [Large 4 documentation](https://docs.mistral.ai/models/mistral-large-4-0)           |
| Mistral Small 4           | 1    | 1          | 1       | 2    | 1       | 1      | [Small 4 documentation](https://docs.mistral.ai/models/mistral-small-4-0-26-03)     |
| Ministral 3 3B            | 1    | 1          | 1       | 1    | 1       | 1      | [Ministral documentation](https://docs.mistral.ai/models/ministral-3-3b-25-12)      |
| DeepSeek V4 Pro           | 2    | 2          | 2       | 3    | 2       | 3      | [Official model details](https://api-docs.deepseek.com/quick_start/pricing/)        |
| DeepSeek V4.1 Flash       | 1    | 1          | 1       | 2    | 1       | 2      | [Official model details](https://api-docs.deepseek.com/quick_start/pricing/)        |
| Qwen4 Max on Together     | 2    | 2          | 2       | 2    | 2       | 2      | [Together model library](https://www.together.ai/models)                            |
| Qwen3.8 Flash on Together | 1    | 1          | 1       | 2    | 1       | 2      | [Together model library](https://www.together.ai/models)                            |
| Qwen3.5 9B on Together    | 1    | 1          | 1       | 1    | 1       | 1      | [Together model library](https://www.together.ai/models)                            |

## Why these placements

OpenAI describes Astra as its flagship, Terra as an efficient general model, and Luna for focused, high-volume work. That supports the broad 3/2/1 separation. It does not prove Luna will meet a particular extraction schema; the user has to test it.

Anthropic positions Fable for demanding reasoning and long-horizon work, Sonnet for a speed/capability balance, and Haiku for volume-sensitive tasks. Sonnet is kept eligible for demanding code/agent work as an explicit product judgment, not automatically treated as a frontier alternative for every task.

Google's Carbon, Neon, and Hydrogen descriptions distinguish demanding reasoning, faster frontier-level work, and everyday tasks. Neon remains eligible for code/agents while Hydrogen has a lower floor. Restricting their general task tiers is conservative rather than converting marketing descriptions into fake accuracy percentages.

Mistral's Large/Small/Ministral documentation describes general, hybrid reasoning/coding, and edge-sized models. Small 4 gets a code tier of 2 because its documented hybrid capabilities make it worth testing there, while the compact Ministral is kept at 1. Neither becomes a generic frontier recommendation just because it is a provider's largest listed general model.

DeepSeek documents reasoning, tools, context, and two distinct model families. Pro receives 3 only for code and agents; Flash stays lower. This is the least well-supported fine-grained placement: a production version should attach task-specific evaluation results. The interface never turns that judgment into an accuracy guarantee.

Together's library supports the size and intended-use distinction among these hosted Qwen models. Their tiers are cautious comparison candidates. The largest hosted Qwen here is not promoted to frontier solely because of its parameter scale. Provider positioning is weaker evidence than a matched-task benchmark, and the table says so.

## Requirement floors

| Requirement         | Chat / extraction / summary | RAG/Q&A | Code / agents |
| ------------------- | --------------------------- | ------- | ------------- |
| Must stay frontier  | 3                           | 3       | 3             |
| Good enough is fine | 2                           | 2       | 3             |
| Cheapest that works | 1                           | 2       | 2             |

The more conservative code, agent, and RAG floors reflect the cost of silent failures. A visitor cannot lower the requirement without seeing the field change. If the current model itself is below the selected floor, keeping it is only a baseline comparison, not evidence it satisfies the new requirement.

## Routing assumptions

Easy shares are chat 30%, extraction 60%, summary 40%, code 15%, RAG 20%, and agents 10%. These are not measured statistics. For a non-frontier workload, only this assumed easy share can go one tier below the normal floor; the rest stays on the current model. Frontier workloads never use lower-tier routing. Full replacement and routing are compared, not combined.

Before acting on routing savings, label a real sample for difficulty, run both candidate paths, set a quality threshold, measure fallback volume and latency, then recalculate using observed traffic. Router implementation cost and mistakes are not priced into the scenario. The MVP is an advisor, not a gateway.
