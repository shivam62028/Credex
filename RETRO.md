# Retrospective working notes

These notes describe the implementation session, with AI assistance disclosed. They are **not** a completed six-day personal reflection. Review and rewrite them at the end of the assignment, using the actual bugs, experiments, interviews, hours, and decisions from your week. Do not submit future experiences as if they happened already.

## 1. The hardest bug and how it was found

Browser tests also uncovered a public-report hydration failure: the server used Indian digit grouping (`2,00,000`) while the browser used US grouping (`200,000`). React rejected that mismatch during hydration. An explicit `en-US` locale for report volumes fixes the underlying inconsistency, and the browser flow now rejects uncaught page errors.

Another useful early integration failure was not a wrong arithmetic answer; the unit tests were passing while the browser application did not compile. The package created by `npm init` still explicitly selected CommonJS, while the Next.js source used ES modules. The browser test startup exposed that mismatch across the component imports. The initial TypeScript checks did not establish that the bundler could render a page, so relying on them alone would have left a broken main path.

The same browser startup also caught a stylesheet import that referred to a public URL as though it were a build-time dependency. The fix was to declare the local font face directly in the global stylesheet. Neither problem needed a different application architecture; both needed the actual framework integration exercised.

A smaller type error came from assigning a div ref to a form. It was corrected to `HTMLFormElement` rather than forced through an unsafe cast. The lesson from this session is that deterministic unit tests, type checks, and a real browser each catch different classes of failure. The final week-end reflection should replace this section if a more substantial problem occurs later.

## 2. A decision that changed

The first UI implementation placed the workload form, result renderer, modal, email form, and methodology content in one component module. That made it quick to establish a complete flow, but it also made the review surface harder to navigate. During this session those pieces were split into separate components with names matching the product: `WorkloadCard`, `ReportView`, `LeadForm`, `ModalFrame`, and `Methodology`. The public report now imports the result renderer directly instead of importing the editor's entire module.

The reason was practical: the candidate needs to explain and change this code during an interview. A reviewer looking at the cost math should not have to scroll through an intake form, and a small email copy change should not require editing the main stateful screen. Formatting was also applied consistently rather than leaving compressed generated code.

This is an implementation decision from the first session, not a story about several days of customer learning. Later conversations may justify a more important product reversal. If that happens, use the real evidence in the final reflection and link the relevant commit or interview note.

## 3. How the intake prompt evolved

The current prompt has not been evaluated against the live provider because no API key is configured. It would be dishonest to say that a particular model response failed and then improved after a prompt revision. What exists today is a structured-output boundary, a set of explicit defaults, and mocked response tests that establish what the application accepts or rejects.

One concrete regression fixture is an otherwise plausible workload with `modelId: "imaginary-super-model"`. Another supplies the number of requests as a string, and another includes an email field. These are rejected by the schema. That protects the calculator even if a prompt is ignored. It does not prove that a valid numeric estimate matches the user's meaning.

The prompt explicitly requires inferred markers for conversions and defaults, treats chats as distinct from API requests, preserves zero volume, and explains unsupported model substitutions in notes. Before final submission, test the brief's support-bot and nightly-ticket example with a live key. Record the exact input, the early output that was wrong, the changed instruction, and the later output. This section must then describe that real experiment rather than pretending the current mocked tests were a model evaluation.

## 4. How AI coding tools were used

OpenAI Codex assisted with reading the assignment, researching official pricing pages, implementing the application, writing tests, and drafting the documentation. The implementation and these notes were generated with that assistance and then checked with TypeScript, lint, unit tests, and browser tests. The candidate should not present the repository as entirely handwritten work. The assignment explicitly allows AI and asks for an honest account of its use.

One concrete mistake in the generated implementation was leaving the package's CommonJS setting in place while writing a Next.js application with ES module imports. Browser startup caught it. Another was using the wrong HTML element type for the form ref; type checking caught that. These are reasons to run independent checks and read diffs rather than trust code because it looks plausible.

No AI tool was used to manufacture interview quotes, retroactively create activity across five dates, or claim a deployed URL or sent email. The user still needs to understand the engine, verify the connected services, and make the remaining product decisions. A calculation test proves a formula property; it does not establish pricing freshness, customer willingness to pay, or model quality on production data.

## 5. Self-rating

The final ratings must come from the candidate after the six days. Assigning personal scores now would imply evidence about discipline, judgment, and understanding that this first implementation session cannot provide. Use the five items below as a rubric, then write a 150–400-word reflection with actual numbers and one sentence of reasoning for each.

- **Discipline — pending / 10:** look at the real build log and distinct commit dates, not the amount of code generated today.
- **Code quality — pending / 10:** explain what the cost tests establish, what the type system catches, and what remains untested against production services.
- **Design sense — pending / 10:** use observed mobile behavior and accessibility results, plus feedback from people using the form.
- **Problem-solving — pending / 10:** pick one failure that required investigation and show how evidence changed the next step.
- **Product thinking — pending / 10:** connect a real customer quote to a product choice and discuss whether the offer fits the user's actual buying process.

Being able to explain a limitation clearly is more useful than selecting five high numbers. Keep this section pending until there is a basis for those judgments.
