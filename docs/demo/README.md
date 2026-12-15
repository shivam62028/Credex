# Local walkthrough

`meterline-demo.webm` is a silent recording of actual browser interactions with the local app. It uses clearly fictional example traffic, shows the unconfigured-AI fallback, edits the workload, calculates savings, opens a saved public report, and displays its generated social card. It does not claim that live AI or email credentials were connected.

To record again, start the application at `http://localhost:3000`, install Chromium with `npx playwright install chromium`, and run `npm run demo` in a second terminal. The script is in `scripts/record-demo.mjs`.

The local host shown in the recording is not a deployed URL. Publish a reachable video link before submitting, and consider adding your own explanation of the math and architecture for the reviewer.
