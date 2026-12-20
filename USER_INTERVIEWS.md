# User interviews

## Conversation 1 — startup intern

I spoke with one intern at a startup. I did not record the date, the startup's name, or a verbatim quote, so the feedback below is paraphrased from memory. I have not presented it as a direct quotation.

The intern liked the idea of seeing where LLM spend could be reduced, but pointed out that entering the same expense and usage numbers each time would get tedious. They wanted the tool to read spending information and keep track of it automatically. They also wanted help understanding input tokens: what counts as input and how to work out the number from real usage.

I took two things from this. First, a one-off calculator is easier to try if users can bring in their monthly usage totals. I added a CSV import for model, request count, and input and output token totals. The app converts those totals into the per-request averages used in the estimate. This is a first step; it does not connect to provider accounts or continuously track bills. Second, the editor now shows monthly input tokens as requests multiplied by the per-request average, with a short explanation of what may be included in the input.

I still need to check both changes with the person who gave the feedback. I have not conducted two further interviews or collected the three direct quotes requested in the assignment.
