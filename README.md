# Grocery Shopping Assistant – WebXR prototype

**Group X** (Daniele, Ralia, Sohn) · Introduction to Human-Computer Interaction, WiSe 2026/27,
TU Berlin · Deliverable 3: prototype of the core interaction

**Live prototype:** https://danbracs7.github.io/grocery-shopping-assistant/grocery/
(open it in a desktop browser or in the Meta Quest browser, where you press **VR** or **AR** at the bottom right)

## The idea in short

If you're an international student in a German supermarket, you end up in front of a long shelf of
products that all look alike, with labels you can't read. Our concept is an assistant on smart
glasses. It compares what's on the shelf and recommends **two** products that fit your priorities,
and it tells you why it picked each one. You answer by voice, then it guides you to the product.

Our persona is Jack, an exchange student from the US who lives in Berlin. He's on a tight budget
and works out regularly, so the assistant compares **price** and **protein** for him. He also wants
an AI that explains its choices [7].

The prototype covers the core interaction for a single item on the shopping list: **milk**. We built
it in WebXR with A-Frame, and it runs on a Meta Quest (VR, or AR with passthrough) as well as in a
desktop browser.

## The core interaction

| Step | What happens in the prototype | Storyboard / journey |
|---|---|---|
| 1 | You walk down the aisle with a trolley. The shopping list hangs low on your left, so you look down to read it. | Step 1: enter, check the list (hands on the trolley) |
| 2 | About 4 m before the milk shelf, the assistant starts comparing: "Comparing 6 milks: price, protein..." | Step 2 / journey stage 2: show what is compared while waiting |
| 3 | Two option cards appear, each with the English name, price, protein and a reason such as "Best price". The same two milks light up on the shelf with matching numbers. | Step 3: two options with the reason |
| 4 | You say "Brand 1", "Brand 2" or "Neither" (which brings up the next two options). The panel shows what it understood: "You said: ...". Selecting a highlighted carton directly works too. | Step 4 / journey stage 4: voice, confirmation of what was understood |
| 4a | You can "Save it" as your default milk for next time, or say "Not now". | Step 4: save option |
| 5 | Arrows on the floor lead you to the milk you chose, and a small arrow marks the carton. | Step 5: guidance through the aisle |
| 6 | The milk you chose stays highlighted. Select it and it goes into the trolley; the list then shows `[x] Milk` and the next item. | Step 6: pick up the product |

```mermaid
stateDiagram-v2
    [*] --> waiting: enter the aisle
    waiting --> analysing: 4 m before the milk shelf
    analysing --> options: after 2.5 s
    options --> options: "Neither" (next 2 milks)
    options --> none: "Neither" after the last pair
    none --> options: "Again"
    options --> chosen: "Brand 1" / "Brand 2" or select a highlighted carton
    chosen --> done: "Save it" / "Not now"
    chosen --> trolley: select the highlighted carton
    done --> trolley: select the highlighted carton
```

### What is real and what is mocked

| Real (interactive) | Mocked |
|---|---|
| Walking, looking around, and selecting with the mouse, controllers, hand pinch or head gaze | The comparison: the pairs of milks it recommends are hard-coded in `grocery/index.html` |
| All of steps 1–6, including "Neither", "Save it" and the trolley | Voice: you press buttons in place of speaking the commands |
| The panel, list and arrows that follow you | Product recognition and the German → English translation (the text is written on each carton) |
| VR and AR (passthrough) on the Quest | Prices and protein values are illustrative, and only the first item on the list (milk) works |

## Controls

| Where | Move | Look | Select |
|---|---|---|---|
| Desktop browser | `W` `A` `S` `D` | drag the mouse | click |
| Quest, controllers | left thumbstick | head | trigger |
| Quest, hands | – | head | pinch |
| Head gaze (`?input=gaze`) | – | head | keep the ring on a button for 1.2 s |

To try head-gaze selection, add `?input=gaze` to the link. Of all the inputs here, it's the closest
to what smart glasses would use.

## Design decisions

| Decision | Why | Source |
|---|---|---|
| Only two options, each with one reason and two values | You have less to keep in your head while comparing, and the reason explains the choice | Working memory limits [3]; tight student budgets [6]; persona's attitude towards AI [7] |
| Same number on the card and on the shelf ("1 - Best price") | Nobody has to remember which carton goes with which card | Working memory limits [3] |
| Voice commands, repeated back as "You said: ..." | Your hands are busy with the trolley, and in a noisy store the assistant will probably mishear you sometimes | Multiple resource theory [1]; journey stage 4 |
| Panel follows the user with a delay, 1.1 m away, slightly above eye height | It stays readable and within reach but doesn't cover the milks when you look down. It also works with head gaze | Lecture 6, slides 52 and 60 [4]; our Quest test |
| Shopping list body-locked, low on the left ("tool belt") | It's always with you, and out of the way until you look at it | Lecture 6, slides 52 and 60 [4]; our Quest test |
| Panel only as tall as its content | It blocks less of the aisle while you walk | Journey stage 5 ("the display may block his view"); Lecture 6, slide 60 [4] |
| Arrows on the floor in one continuous line | The eye follows the line to the product | Law of continuation [2] |
| German labels on the cartons, English names on the tags | This is what our persona actually deals with in a Berlin supermarket | Persona: one of over 400,000 international students in Germany [5] |

## Iterations

| Version | Date | What changed |
|---|---|---|
| v1 | 25.11.2026 | First prototype: a shelf with 6 milks, a world-locked panel, options highlighted on the shelf, "Neither" and "Save it". We added a third round of options and an oat drink the same day. |
| v2 | 26.11.2026 | Added the aisle and the trolley. Option cards moved into a head-locked panel, the list became head-locked too, and the chosen milk now goes into the trolley. |
| Test | 26.11.2026 | We tried both versions on a Meta Quest 3S, also in AR. A milk grew every time we pointed at it, the head-locked panel was too high and hard to read, and we wanted the list to hang low and follow the body. A later check on the desktop showed two more problems with the head-locked panel: lowered, it covered the milks, and head gaze could never reach its buttons. |
| v3 | 15.12.2026 | Fixed what we found in the test and added storyboard step 5, which was still missing. New: delayed-follow panel, body-locked list, comparison that starts in the aisle, both options highlighted with matching numbers, "You said", floor arrows, automated tests. |
| v3.1 | 17.12.2026 | In the browser, the list stayed far to the side, out of view, after a body turn. Now it follows the body instead of the head and comes back to its place in about 3 s. The panels became slightly see-through (opacity 0.6), so the shelf behind them stays visible. |

v3 and v3.1 have only been tested in the desktop browser; our last headset test was on 26 Nov.

## How we used A-Frame and WebXR

The scene is plain A-Frame 1.8, sitting on the course template. We wrote every
behaviour as an A-Frame component, so one page works in a desktop browser and also, through WebXR,
in the Quest browser: `immersive-vr` for VR, `immersive-ar` when we want passthrough. A lot came
straight from the course components: the panels (`hint-card`), following (`lazy-follow`), hover
feedback, gaze selection, thumbstick walking and the VR/AR buttons. The interaction itself is ours.
`milk-assistant` is a state machine (see the diagram above); `milk-carton` builds each product out
of primitives, with no external models; and then there are `shopping-cart`, `guide-arrows` and
`body-follow`. All input goes through A-Frame's raycaster, so a mouse click on desktop fires the
same `click` as pointing with `laser-controls` or looking at something with head gaze in the
headset. Vite builds the site (it has several pages), and GitHub Pages hosts it over https, since
WebXR won't run without it.
## Run it locally

You need git and Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/DanBracs7/grocery-shopping-assistant.git
cd grocery-shopping-assistant
npm install
npm run dev
```

Open `https://localhost:5173/grocery/` and accept the certificate warning. If you want to open it on
a Quest from your laptop (same Wi-Fi or USB), follow [the course template's instructions](archive/course-template/README.md#try-it-on-a-meta-quest).

**Tests:** `npm test` builds the app and runs the Playwright smoke tests. These are the tests for the
course scenes plus our own `tests/grocery.spec.js`, which goes through the whole flow and also checks
the hover fix, the list following the user, and head-gaze selection. Before the first run, install
the test browser with `npx playwright install chromium`.

## Project structure

We built the prototype on top of the course template,
[HCI-TUB/hci-intro-a-frame](https://github.com/HCI-TUB/hci-intro-a-frame) (A-Frame 1.8, Vite).

| File | What it is | Origin |
|---|---|---|
| `grocery/index.html` | The scene: aisle, milk shelf, assistant, list, trolley, arrows | ours |
| `src/grocery.js` | Entry point, imports A-Frame and the components | ours |
| `src/components/milk-carton.js` | One product: carton, label, highlight frame, tag | ours |
| `src/components/milk-assistant.js` | The core interaction, written as a state machine (see the diagram above) | ours |
| `src/components/shopping-cart.js` | The trolley and how it follows the user | ours |
| `src/components/guide-arrows.js` | The arrows to the chosen milk (step 5) | ours |
| `src/components/body-follow.js` | How the shopping list follows the body ("tool belt") | ours |
| `tests/grocery.spec.js` | Tests for our prototype | ours |
| `src/components/hint-card.js`, `hover-highlight.js` | Panels and hover effect | course template, changed by us (resizable panel, adjustable opacity; hover fix) |
| `index.html` | Landing page with the link to our prototype | ours (styles from the course template) |
| `vite.config.js`, `tests/smoke.spec.js` | Build config, course tests | course template, changed by us (entry for `/grocery/`, landing page test) |
| `stage-1/`, `stage-2/`, other `src/components/`, `src/utils/`, `public/fonts/` | Course examples (no longer linked from the landing page) and shared components | course template, unchanged |
| `archive/course-template/` | The course template's README and exercises, kept for reference | course template, not used |

## Use of AI tools

We built this prototype with help from AI agents (Claude Opus 5.5 by Anthropic, used in the
Claude app). They wrote the code from our storyboard and persona, and from what our Quest test
showed us; they also fixed the bugs we found and wrote the automated tests. This README and `AI.md`
started the same way: the agents drafted first versions from our notes and decisions, and we then
rewrote and edited them ourselves. The concept is ours, and so are the design decisions. We
reviewed every change before it went into the repository, and we tested every version in the
browser; our headset test (Meta Quest 3S, 26 Nov) was with v1 and v2.

Created with AI and then changed by hand: `grocery/index.html`, `milk-assistant.js`, `milk-carton.js`.
Created with AI and used after review and testing: `src/grocery.js`, `shopping-cart.js`,
`body-follow.js`, `guide-arrows.js`, `tests/grocery.spec.js`, `index.html`.
Small AI changes in course template files: `hint-card.js`, `hover-highlight.js`, `vite.config.js`,
`tests/smoke.spec.js`.

AI-written code is marked in the source. It opens with `AI-generated (Claude, date): ... (adapted)` or
`(not adapted)` and closes with `End of AI-generated code`. "Adapted" means we changed it by hand.
[AI.md](AI.md) has the rest: which tools we used, the dates, how we worked and what we did ourselves.

## References

[1] Hornbæk, K., Kristensson, P. O., & Oulasvirta, A. (2025). *Introduction to Human-Computer
Interaction*, ch. 5 "Cognition", pp. 88–89. Oxford University Press.
https://doi.org/10.1093/oso/9780192864543.001.0001

[2] Hornbæk et al. (2025), ch. 3 "Perception", p. 55.

[3] Hornbæk et al. (2025), ch. 5 "Cognition", pp. 91–92.

[4] George, C. (2026). *Introduction to Human-Computer Interaction*, Lecture 6 (spatial
interaction), slides 51–52 and 60. TU Berlin, WiSe 2026/27.

[5] DAAD (2025, December 19). *Number of international students well over 400,000* [Press
release]. https://www.daad.de/en/press-releases/zahl-internationaler-studierender-deutlich-ueber-400000/

[6] Deutsches Studierendenwerk (n.d.). *Sozialerhebung* [Summary of the 22nd Sozialerhebung,
data 2021]. Retrieved November 18, 2026, from
https://www.studierendenwerke.de/themen/hochschulpolitik/sozialerhebung

[7] Ada Lovelace Institute (n.d.). *How do people feel about AI?* [Dataset; condensed subsample
provided by the course]. GitHub. https://github.com/AdaLovelaceInstitute/how-do-people-feel-about-ai
