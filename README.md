# The Intern, Defended

A single-page website arguing that **_The Intern_ (2015, dir. Nancy Meyers)** is a misunderstood film.
Critics dismissed it as a pleasant, fluffy comedy. This site makes the case that it is a sharp movie about
ageism, the pressure on female founders, two-way mentorship, and kindness as a real skill.

## What's on the page

| Section | What it does |
|---|---|
| **Hero** | States the thesis: "You just watched it wrong." |
| **Exhibit A: The verdicts** | Five common criticisms as flip cards. Click a card to reveal the rebuttal. |
| **Exhibit B: The themes** | The four ideas the film is really about. |
| **Exhibit C: The evidence** | An expandable timeline of key scenes and why they matter. |
| **Exhibit D: The numbers** | Animated counters comparing budget, box office and critic score. |
| **Closing argument** | The final case, plus a "jury" poll that remembers your vote in your browser. |

## Built with

- **HTML** for the structure (`index.html`)
- **CSS** for the design and responsive mobile layout (`styles.css`)
- **Vanilla JavaScript** for the interactions (`script.js`)

No frameworks, libraries or build tools: just open the file.

## How to run it

**Option 1:** double-click `index.html` to open it in your browser.

**Option 2:** run a tiny local server from this folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Features worth noting

- Responsive layout with a mobile hamburger menu
- Accessible interactive elements (real `<button>`s, `aria-pressed` / `aria-expanded` states, keyboard focus styles)
- Scroll-triggered fade-ins and count-up numbers via `IntersectionObserver`
- Respects the user's "reduce motion" setting
- Poll vote saved with `localStorage`

## Disclaimer

A fan-made student project for learning purposes. Not affiliated with Warner Bros. or the filmmakers.
Box-office and review figures are approximate.
