# Retrospective

This reflection was drafted with Codex from the recorded implementation and deployment checks. It includes the candidate's stated self-rating range of 7–8/10. Hours were not tracked. The commit history and interview notes remain the evidence for what happened; this document does not claim six days of completed work.

## 1. The hardest bug and how it was found

The most useful failure came from testing the AI integration against the real provider. The mocked responses passed validation, but the first live Gemini response used `volume` where the application expected `requests`. It also returned an object for `inferred`, which must be an array of field names. The endpoint correctly rejected the response, but that still left the main drafting feature unusable.

The investigation separated configuration from generation. OpenAI had first failed because its account balance was exhausted. A Gemini key removed that billing obstacle, and the next error showed that the provider was responding but its output shape was wrong. The fix was to send an explicit response schema with the required keys and types, while retaining independent Zod validation in the application. The next live request returned HTTP 200 with the stated model and 10,000 monthly requests.

A separate browser bug involved server and client number formatting: Indian and US digit grouping produced different text during hydration. Using an explicit locale fixed it. Both cases showed why passing unit tests was insufficient evidence that a deployed workflow worked.

## 2. A decision that changed

The original intake relied on someone describing or manually entering their workload. The startup intern I spoke with liked the idea but raised a practical problem: entering usage and expenses repeatedly would be tedious. They also wanted help understanding the input-token figure. My notes are a paraphrase; I did not record exact quotes or the conversation date.

That feedback changed the next product task. I added an import for monthly model usage totals rather than spending that time on more decorative UI. The CSV accepts a model, request count, total input tokens, and total output tokens. The app converts those totals into editable averages for the calculator and rejects unsupported models. Each workload also shows how monthly input tokens are calculated.

This only addresses part of the request. It does not connect to a provider account or monitor future invoices. A real tracker needs permission, provider-specific mappings, durable history, and reconciliation against actual charges. I would test the import with the same person before treating it as a validated solution. The next interview should ask them to bring an actual usage export and identify where the workflow still takes effort.

## 3. How the intake prompt evolved

The intake prompt started with a narrow job: translate a workload description into editable fields. Prices, capability tiers, and savings stay outside the model's response. The prompt distinguishes API requests from chats, converts daily or weekly usage to monthly estimates, and requires markers for values it inferred. Missing task, quality, cache, and batch assumptions must remain visible for review.

The first tests used controlled responses to check the boundary. Unknown model identifiers, malformed JSON, duplicate IDs, and invalid fields were rejected. Those tests established validation behavior, but did not establish that a real model would follow the instructions.

Live testing exposed the difference. Gemini produced JSON, but chose an unexpected key and an incompatible structure for inferred values. Asking for JSON alone had not described the contract precisely enough. The integration now sends the workload response schema as well as the extraction instructions. A subsequent real request passed validation and preserved the supplied volume.

There is still a gap between valid fields and a good estimate. I have not evaluated a representative dataset of descriptions, languages, or ambiguous usage statements. Review before calculation remains essential, and a larger evaluation should measure both extraction accuracy and whether inferred values are clearly explained.

## 4. How AI coding tools were used

Codex helped read the assignment, implement the application, investigate errors, write tests, and draft the documentation. This project was built with substantial AI assistance. I should be able to explain the resulting code and its assumptions rather than describe it as entirely handwritten.

The assistance was useful for moving between the cost engine, UI, storage, and deployment configuration. It also produced mistakes that needed checks. Earlier integration work caught an ES module configuration mismatch and a ref using the wrong HTML element type. More recently, the Gemini implementation initially requested JSON without sending the exact workload schema. A real request exposed that omission. The corrected integration was checked with type validation, unit tests, and a second live call.

The evidence has limits. A test can establish that the savings arithmetic reconciles, but cannot prove a cheaper model preserves a customer's output quality. An email accepted by a service does not establish inbox delivery; the test became stronger only when I confirmed receipt. Similarly, generated documentation cannot supply missing workdays or interview quotes. Those remain missing, and the public notes say so. My responsibility in an interview is to explain these boundaries and reproduce the important workflows.

## 5. Self-rating

My overall self-rating is 7–8/10, rather than five separately measured scores. I did not track hours, so I cannot give a reliable total or use a precise time claim to justify that rating.

For code quality and problem solving, the strongest evidence is the deterministic cost engine, automated checks, and the live fixes described above. The report calculation and AI intake have separate responsibilities, and invalid AI output does not silently become a savings estimate. For design, the form works on mobile, the tested accessibility checks pass, and the usage import follows feedback from a real conversation.

Discipline and product research are weaker. The repository has activity on two calendar days, not the five required. The build log has days without recorded work, and I spoke with one startup intern instead of completing three interviews with people responsible for LLM bills. That feedback was useful but is not enough evidence about buying behavior or demand.

I would spend the next iteration on those gaps before adding more features: observe people using real exports, confirm which assumptions they distrust, and test a small dataset of AI extraction examples. The rating reflects a working implementation with clear shortcomings in the process and validation, not completion of every assignment requirement.
