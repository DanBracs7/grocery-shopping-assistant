# Use of AI tools

The course asks each group to document its use of AI. This file records how we, Group X, used AI tools for deliverable 3, the WebXR prototype. The ideas behind it are ours: the concept, the persona, the storyboard and user journey from deliverables 1 and 2, the test on the Meta Quest and the design decisions we made after it. AI agents helped us turn those ideas into code. We reviewed and tested every change, and nothing went in unless we decided it should.

## Tools

| Tool | Version | When | Used for |
|---|---|---|---|
| Claude (Anthropic), in the Claude app (Daniele) | Claude Opus 5.5 | 25 Nov, 15–19 Dec 2026 | Building the prototype from our storyboard and decisions, fixing bugs, writing tests, help with Git/GitHub, first drafts of the README and of this file |
| Claude (Anthropic), in the Claude app (Sohn) | Claude Opus 5.5 | 26 Nov, 17 Dec 2026 | v2: the aisle, the trolley and the option cards; 17 Dec: a shopping list that follows the body, and see-through panels |

## How we worked with the AI

- We gave the agents concrete problems and decisions to implement, not open-ended tasks. Most of them came out of the Quest test or out of playing with the prototype ourselves. A few examples, in our own words:
  - a milk grows every time we point at it, find out why;
  - from the aisle the panel covers the milks, so raise it;
  - highlight both options on the shelf already before the user chooses, not only after;
  - the comparison starts too close to the shelf, so the arrows are never visible: start it 4 m
    earlier, as in our user journey;
  - after a body turn the shopping list stays out of view: it should follow the body, not the
    head.
- Changes came in small steps we could review. During our sessions the agents were not allowed to commit or push. Each change reached us first as a diff plus screenshots, and it was written to our folder only once we said OK. We made every commit ourselves, and changes reached main through pull requests.
- We tested the prototype ourselves, in the browser and on a Meta Quest 3S (26 Nov, AR included). Since 15 Dec, automated Playwright tests (`npm test`, run on our laptops) go through the main path of the core interaction in a desktop browser, from the comparison at the shelf to the milk in the trolley. They also check the hover fix, that the list follows the user, and gaze selection. They move the user and press the panel buttons in code, so they don't replace testing on the headset.
- When we didn't understand a piece of code, we asked the agents to explain it. One example is how the milk carton is put together from simple shapes.
- AI-written files and blocks are marked in the code with
  `AI-generated (Claude, date): ... (adapted)` or `(not adapted)` and closed with `End of AI-generated code`.
  "Adapted" means we edited the generated code by hand. Code taken unchanged from the course template has no mark.

## Problems we ran into and how we solved them

| Problem | How we solved it |
|---|---|
| The bundled font can't show €, umlauts or symbols | All labels use plain ASCII ("EUR", "Eiweiss") |
| During the Quest test, a milk got bigger each time someone pointed at it | Two rays at once (one from each controller) saved the enlarged size as the original. We fixed it in `hover-highlight.js` and added a test for it |
| The head-locked panel sat too high and was hard to read. Once we lowered it, it hid the milks | We compared two variants and picked a panel that follows after a short delay (Lecture 6, slides 52 and 60) |
| In the browser, the shopping list stayed far off to the side, out of view, after a body turn | A new component, `body-follow.js`, replaced lazy-follow. The list now follows the body, and short head movements no longer move it |
| The entry text didn't fit the short panel | We cut it to two lines |
| In v3 the floor arrows were nearly invisible | We spotted it while testing. The comparison started too close to the shelf, so we moved it 4 m earlier, which is where our user journey puts it |
| A few GitHub Pages deploys failed | An empty commit triggered a fresh deploy |

We also caught the AI making mistakes. Its first description of storyboard step 3 was wrong (it had highlighting on the shelf, but that step uses option cards). Its first trigger distance contradicted our user journey. And its README draft mixed up what we saw in the headset with a desktop check we did later. We fixed all three.

## What was created or changed with AI, and what we did ourselves

| Part | With AI | Ourselves |
|---|---|---|
| `grocery/index.html` (scene) | Generated 25 Nov; aisle and trolley added 26 Nov; v3 changes 15 Dec; list and panel changes 17 Dec | We typed and adapted the product data, the third round of options and the oat drink by hand |
| `src/components/milk-assistant.js` | Generated 25 Nov; option cards 26 Nov; v3 changes 15 Dec; shorter entry text and see-through cards 17 Dec | Title and "options left" counter typed by hand, following an AI suggestion; entry panel height put back by hand (19 Dec) |
| `src/components/milk-carton.js` | Generated 25 Nov | Adapted by hand |
| `src/grocery.js` | Generated 25 Nov | Reviewed and tested |
| `src/components/shopping-cart.js` | Generated 26 Nov | Reviewed and tested |
| `src/components/body-follow.js` | Generated 17 Dec | Compared side by side with the old version in the browser |
| `src/components/guide-arrows.js`, `tests/grocery.spec.js` | Generated 15 Dec | Reviewed and tested; the requirements come from our storyboard (step 5) |
| `hover-highlight.js`, `hint-card.js`, `vite.config.js`, `tests/smoke.spec.js` (course template) | Small changes on 25 Nov, 15 Dec and 17 Dec | Reviewed and tested |
| `index.html` (our landing page) | Generated 17 Dec using the course template's styles | Reviewed |
| `README.md` | First draft 17 Dec; changes 19 Dec (v3.1 row, file list, sources of two design decisions, AI section) | We rewrote the draft and reviewed the changes |
| `AI.md` (this file) | First draft 17 Dec | Reviewed and edited by us |
| Concept, persona, storyboard, user journey, test on the Quest, design decisions | – | Ours |
