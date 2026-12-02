# The Intern, Defended

An editorial, one-page case for taking Nancy Meyers' *The Intern* (2015) more seriously. The site argues that its gentle tone can carry real ideas about ageism, women in leadership, mentorship, emotional intelligence, and the relationship between work and private life.

## What you'll find

- **Opening argument:** the requested headline, film context, and an original CSS-drawn senior-intern badge.
- **The criticisms:** five interactive cards that turn familiar objections into considered counterarguments.
- **The themes:** five short readings of the film's ideas, supported by its characters and choices.
- **The scenes:** an expandable six-part timeline. Each entry distinguishes what happens from what it reveals and why it matters. Spoilers are noted.
- **The numbers:** verified budget, worldwide gross, and Rotten Tomatoes critic and audience snapshots, with source differences disclosed.
- **The jury:** a small local vote that can be changed and is stored only in the current browser.
- **Closing argument:** a final invitation to reconsider the film without claiming it is flawless.

## Technologies and design

This project uses semantic **HTML**, responsive **CSS**, and plain **JavaScript**. There is no framework or build step. That also keeps the site dependency-free and easy to run on a Mac without Node.js.

The visual language pairs warm cream paper with burgundy, charcoal, and muted gold. System serif and sans-serif fonts avoid extra downloads. The Ben-inspired ID badge, timeline, card turns, and section reveals are drawn with CSS; there are no movie stills, trailers, or copied poster art.

## Run locally

No package installation or build step is required. From this folder, run:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Stop the server with `Ctrl+C`.

You can open `index.html` directly, but a local server is recommended because browsers may restrict local storage on `file://` pages.

## Open in VS Code

1. In VS Code, choose **File → Open Folder…** and select `Desktop/the-intern-defended`.
2. To preview changes, open VS Code's integrated terminal, run the local-server command above, and refresh <http://localhost:8000>.

## Features and accessibility

- Responsive layouts for wide screens, tablets, and phones, including a collapsible mobile navigation.
- Keyboard-operable navigation, criticism cards, timeline, and poll; visible `:focus-visible` indicators and a skip link.
- Semantic headings, named navigation, `aria-expanded`/`aria-pressed` states, and live vote feedback.
- Scroll-triggered reveals and stat counters, with a `prefers-reduced-motion` alternative.
- Useful no-JavaScript fallbacks: the page content remains readable and the scene notes are open.
- The vote stays in `localStorage` on that browser. It is not sent to a server, and votes from other visitors are not combined. If storage is blocked, the page explains that the vote lasts only for the open page.

## Check the project

Run the dependency-free structural, accessibility, palette-contrast, no-JavaScript, vote, and source-figure checks with:

```bash
python3 tests/check_site.py
```

See [TESTING.md](TESTING.md) for what has and has not been exercised manually in a browser. Do not treat the poll as a real survey or the box-office gross as profit.

## Publish with GitHub Pages

The site is static, so GitHub Pages can serve it directly from the repository root.

1. Create an empty GitHub repository named `the-intern-defended` (do not add a second README or license).
2. Review the files and `git status` locally. This project has **not** been committed or pushed by this work.
3. After you decide to make the first commit, add and commit the files yourself, then connect the repository:

   ```bash
   git add .
   git commit -m "Build The Intern, Defended website"
   git remote add origin https://github.com/YOUR-USERNAME/the-intern-defended.git
   git branch -M main
   git push -u origin main
   ```

4. On GitHub, open **Settings → Pages**. Set **Build and deployment → Source** to **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. After GitHub Pages finishes publishing, the site will be available at `https://YOUR-USERNAME.github.io/the-intern-defended/`.

To publish later updates, commit and push them after reviewing the changes.

## Before sharing

Before sharing the repository, review it as you would any other project. Do not add API keys, passwords, or access tokens.

## Sources and fact-check

Figures below were checked on **December 1, 2026**. Rotten Tomatoes audience and critic scores are snapshots and may change.

| Claim | Source and note |
|---|---|
| Release date, director, and official synopsis | [Warner Bros. — *The Intern*](https://www.warnerbros.com/movies/intern) |
| Production budget: **$40 million**; worldwide theatrical gross: **$197,115,710** | [The Numbers — *The Intern* (2015)](https://www.the-numbers.com/movie/Intern-The-(2015)) |
| Production budget: **$35 million**; worldwide gross: **$194,764,672** | [Box Office Mojo — *The Intern*](https://www.boxofficemojo.com/title/tt2361509/) |
| Critics: **59%** from **202 reviews**; audience: **73%** from **25,000+ ratings** | [Rotten Tomatoes — *The Intern*](https://www.rottentomatoes.com/m/the_intern) |
| Plot details used in the scene notes | The film itself; see also the [Warner Bros. synopsis](https://www.warnerbros.com/movies/intern) and [The Numbers synopsis](https://www.the-numbers.com/movie/Intern-The-(2015)). The scene interpretations are commentary, not reported facts. |

The two box-office sources differ, as do their budget listings. The page uses The Numbers consistently for the displayed budget and gross, and mentions Box Office Mojo's different figures rather than silently combining them. A gross-to-budget ratio is not profit; marketing, distribution, and other costs are not represented.

## License and disclaimer

The original website code and writing are released under the [MIT License](LICENSE), with the holder name supplied for this project. The film, its characters, title, and related materials remain the property of their respective rights holders. This is an independent fan-made work of commentary and is not affiliated with Warner Bros. or the filmmakers.
