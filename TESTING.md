# Testing

## Automated checks

Run:

```bash
python3 tests/check_site.py
```

The script uses only Python's standard library. It checks the document structure, in-page and ARIA references, interactive-control labels, required themes and scene notes, palette contrast, reduced-motion and no-JavaScript support, local-vote error handling, and the published source figures.

**Latest run:** `python3 tests/check_site.py` — 39 checks passed.

## Browser checks

The site was served locally with `python3 -m http.server 8000` and opened in the integrated Chromium-based browser. The following were exercised:

- `curl` received HTTP 200 from the local server.
- Viewports 320, 375, 768, and 1280 pixels wide had no horizontal overflow.
- The mobile menu opened, closed with Escape, returned focus to its toggle, and closed after selecting **The Jury**.
- A criticism card and a timeline scene both toggled with Enter and Space.
- A poll vote updated the local tally, remained after reload, and displayed an explicit message when local storage was blocked.
- The counters reached `$40M`, `$197.1M`, `59%`, and `73%`.
- With JavaScript unavailable, navigation and both card sides remained visible, scenes were open, and source figures remained readable.
- With reduced motion emulated, smooth scrolling was disabled, the badge animation stopped, and counters displayed their final values.
- No console errors or uncaught page errors appeared during the exercised flows.

## Not tested

- VoiceOver or another screen reader with a person listening to the page.
- Safari, Firefox, or a physical phone/tablet.
- The system-level macOS reduced-motion setting; the browser preference was emulated.
