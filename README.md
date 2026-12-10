# Switchyard

A small, silent browser puzzle about a railway yard that changes with every train. Set the points, dispatch Blue and then Gold, and get both to their assigned platforms. A switch flips immediately after a train passes it. Some routes also have to visit particular junctions. The run log shows where each train went and which way it left the switches set.

The six puzzles run entirely in the browser. There are no accounts, sound, external packages, or network calls after the page has loaded. The game supports keyboard controls and honours the system's reduced-motion setting. Solved puzzles are saved in this browser, and reopening the game takes you to the first unfinished puzzle.

## Run locally

Serve the checkout with a static HTTP server, for example `python3 -m http.server 8080 --bind 127.0.0.1`, then open `http://localhost:8080/`. Native JavaScript modules require HTTP rather than opening index.html directly.

## Tests

Run `node tests/model.mjs` (Node 18+). It enumerates every switch assignment for all six levels, checks each has a solution and that the initial settings do not solve it, and verifies the first train changes the second train's route without mutating the player's draft.

Open `tests/browser.html` in the same server to test actual UI flows. With reduced motion enabled, it solves all six levels through the buttons. With standard motion, it also waits for the real train animation and checks the Next puzzle flow.
