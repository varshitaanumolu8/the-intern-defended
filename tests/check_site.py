#!/usr/bin/env python3
"""Dependency-free structural and content checks for the static website."""

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
CSS = (ROOT / "styles.css").read_text(encoding="utf-8")
JS = (ROOT / "script.js").read_text(encoding="utf-8")
README = (ROOT / "README.md").read_text(encoding="utf-8")
VOID = {"meta", "link", "br", "img", "input", "hr", "source", "area", "base", "col", "embed", "wbr"}
results = []


def check(name, passed, detail=""):
    results.append((bool(passed), name, detail))


class Page(HTMLParser):
    """Collect IDs, elements, buttons, and simple nesting errors."""

    def __init__(self):
        super().__init__()
        self.stack = []
        self.nesting_errors = []
        self.elements = []
        self.ids = []
        self.buttons = []
        self._button = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        self.elements.append((tag, attributes))
        if "id" in attributes:
            self.ids.append(attributes["id"])
        if tag == "button":
            self._button = [attributes, ""]
            self.buttons.append(self._button)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1][0] != tag:
            self.nesting_errors.append(
                "line %d: </%s> doesn't match <%s>"
                % (self.getpos()[0], tag, self.stack[-1][0] if self.stack else "nothing")
            )
            return
        self.stack.pop()
        if tag == "button":
            self._button = None

    def handle_data(self, data):
        if self._button is not None:
            self._button[1] += data


page = Page()
page.feed(HTML)
page.close()
attrs_of = lambda tag: [attributes for element, attributes in page.elements if element == tag]

# Document structure and local references
check("HTML tags open and close correctly", not page.nesting_errors and not page.stack)
check("Every id is unique", len(page.ids) == len(set(page.ids)))
check("Page language is set", bool(re.search(r'<html[^>]*\blang="en"', HTML)))
check("Exactly one h1 and one main landmark", len(attrs_of("h1")) == 1 and len(attrs_of("main")) == 1)
ids = set(page.ids)
bad_links = [
    attributes["href"]
    for attributes in attrs_of("a")
    if attributes.get("href", "").startswith("#") and attributes["href"][1:] not in ids
]
check("Every in-page link points at an existing ID", not bad_links, ", ".join(bad_links))
bad_aria = [
    attributes["aria-controls"]
    for _, attributes in page.elements
    if "aria-controls" in attributes and attributes["aria-controls"] not in ids
]
check("Every aria-controls points at an existing ID", not bad_aria, ", ".join(bad_aria))
linked_files = [
    attributes.get("href")
    for attributes in attrs_of("link")
    if attributes.get("rel") == "stylesheet"
] + [attributes.get("src") for attributes in attrs_of("script")]
missing = [name for name in linked_files if name and not (ROOT / name).exists()]
check("Linked CSS and JavaScript files exist", not missing, ", ".join(missing))

# Metadata and controls
check("Has title, description, viewport, and favicon", all((
    bool(re.search(r"<title>[^<]{10,}</title>", HTML)),
    'name="description"' in HTML,
    'name="viewport"' in HTML,
    any("icon" in attributes.get("rel", "") for attributes in attrs_of("link")),
)))
og = {attributes.get("property") for attributes in attrs_of("meta")}
check("Has Open Graph title, description, and type", {"og:title", "og:description", "og:type"} <= og)
unnamed = [button for button in page.buttons if not button[1].strip() and not button[0].get("aria-label")]
check("Every button has an accessible name", not unnamed)
check("Skip link targets the main content", 'class="skip-link" href="#top"' in HTML)
check("Timeline controls and panels are paired", len(re.findall(r'aria-controls="scene-\d"', HTML)) == 6)
check("Visible keyboard focus is styled", ":focus-visible" in CSS)
check("Reduced-motion preference is supported", "prefers-reduced-motion" in CSS and "scroll-behavior: auto" in CSS)
check("Mobile menu handles Escape and focus return", '"Escape"' in JS and "returnFocus: true" in JS)

# Requested content and no-JavaScript behavior
themes = [
    "Ageism and the value of experience",
    "Women in leadership",
    "Mentorship across generations",
    "Kindness as professional intelligence",
    "Work, marriage and the life around them",
]
for theme in themes:
    check("Theme included: " + theme, theme in HTML)
check("Five criticism cards are present", HTML.count('class="card"') == 5)
check("Six scene notes explain events, character, and significance",
      HTML.count("<strong>What happens:</strong>") == 6
      and HTML.count("<strong>What it reveals:</strong>") == 6
      and HTML.count("<strong>Why it matters:</strong>") == 6)
check("The jury section explains browser-local voting", "The Jury Is Still Out" in HTML and "not a worldwide poll" in HTML)
for rule in [".no-js .nav__links", ".no-js .card__back", ".no-js .timeline__body", ".no-js .poll__buttons"]:
    check("No-JavaScript fallback exists: " + rule, rule in CSS)
check("HTML starts in the no-JavaScript state", bool(re.search(r'<html[^>]*class="no-js"', HTML)))
check("JavaScript enables the interactive state", 'classList.replace("no-js", "js")' in JS)
check("Local storage read and write errors are explained", "browser blocked local storage" in JS and "browser storage is unavailable" in JS)
check("Invalid vote values are rejected", "isValidVote(vote)" in JS)
check("Poll communicates a browser-only tally", "Browser-only tally" in JS and "localStorage.setItem" in JS)

# Palette contrast
def luminance(hex_colour):
    channels = [int(hex_colour[index:index + 2], 16) / 255 for index in (1, 3, 5)]
    channels = [channel / 12.92 if channel <= 0.03928 else ((channel + 0.055) / 1.055) ** 2.4
                for channel in channels]
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def contrast(foreground, background):
    high, low = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (high + 0.05) / (low + 0.05)


palette = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", CSS))
pairs = [
    ("burgundy", "cream", 4.5),
    ("burgundy", "paper", 4.5),
    ("muted", "cream", 4.5),
    ("charcoal-soft", "cream", 4.5),
    ("gold", "charcoal", 4.5),
    ("gold-dark", "paper", 3.0),
]
low_contrast = [
    "%s on %s: %.2f (minimum %.1f)" % (foreground, background, contrast(palette[foreground], palette[background]), minimum)
    for foreground, background, minimum in pairs
    if contrast(palette[foreground], palette[background]) < minimum
]
check("Editorial palette text meets its contrast targets", not low_contrast, "; ".join(low_contrast))
check("White button text on burgundy meets WCAG AA", contrast("#ffffff", palette["burgundy"]) >= 4.5)

# Verified figures and citations
statistics = re.findall(r'<span class="stat__value"([^>]*)>([^<]*)</span>', HTML)
counts = [float(re.search(r'data-count="([^"]+)"', attributes).group(1)) for attributes, _ in statistics]
check("Four published statistics match their verified source snapshots",
      counts == [40.0, 197.1, 59.0, 73.0], str(counts))
check("Numbers section notes score date and gross is not profit",
      "December 1, 2026" in HTML and "Gross is not profit" in HTML)
check("README cites The Numbers, Box Office Mojo, and Rotten Tomatoes",
      all(source in README for source in ("the-numbers.com", "boxofficemojo.com", "rottentomatoes.com")))
check("README explains the conflicting budget figures", "$40 million" in README and "$35 million" in README)
check("License contains the requested MIT choice and copyright holder",
      "MIT License" in (ROOT / "LICENSE").read_text(encoding="utf-8")
      and "[YOUR NAME]" not in (ROOT / "LICENSE").read_text(encoding="utf-8"))

# Report
width = max(len(name) for _, name, _ in results)
for passed, name, detail in results:
    print("%s  %s%s" % (
        "PASS" if passed else "FAIL",
        name.ljust(width),
        ("   " + detail) if detail and not passed else "",
    ))
failed = sum(1 for passed, _, _ in results if not passed)
print("\n%d checks, %d passed, %d failed" % (len(results), len(results) - failed, failed))
sys.exit(1 if failed else 0)
