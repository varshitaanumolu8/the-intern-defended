// ==========================================================
// The Intern, Defended: interactivity
// Plain JavaScript, no libraries needed.
//
// The page is fully readable WITHOUT JavaScript (see the .no-js
// rules in styles.css). This file only adds the interactive layer.
// ==========================================================

// 0. Tell the CSS that JavaScript is running ---------------
// <html> starts with class "no-js". Swapping it to "js" switches
// the CSS from "show everything" mode to "interactive" mode.
document.documentElement.classList.replace("no-js", "js");

// Does the visitor's device ask for less motion? Checked live, so
// changing the setting while the page is open is respected too.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 1. Mobile menu --------------------------------------------
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");

function setMenu(open, { returnFocus = false } = {}) {
  links.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  toggle.textContent = open ? "✕" : "☰";
  if (!open && returnFocus) toggle.focus();
}

toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));

// Close after a link is chosen
links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// Close with the Escape key, and put keyboard focus back on the button
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && links.classList.contains("is-open")) setMenu(false, { returnFocus: true });
});

// Close when tapping anywhere outside the menu
document.addEventListener("click", (e) => {
  if (links.classList.contains("is-open") && !e.target.closest(".nav")) setMenu(false);
});

// If the window grows to desktop width while the menu is open, reset it.
// (901px matches the 900px mobile breakpoint in styles.css.)
window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

// 2. Flip cards: "the charge" -> "the defence" ---------------
// aria-hidden keeps screen readers reading only the visible side.
document.querySelectorAll(".card").forEach((card) => {
  const front = card.querySelector(".card__front");
  const back = card.querySelector(".card__back");

  function show(flipped) {
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  }

  show(false);
  card.addEventListener("click", () => show(card.getAttribute("aria-pressed") !== "true"));
});

// 3. Scene timeline accordion -------------------------------
// The open/close animation is done in CSS (grid rows 0fr -> 1fr),
// so there is no fixed pixel height to go wrong when the window
// is resized or the text wraps differently on a phone.
document.querySelectorAll(".timeline__head").forEach((head) => {
  head.addEventListener("click", () => {
    const open = head.getAttribute("aria-expanded") === "true";
    head.setAttribute("aria-expanded", String(!open));
  });
});

// 4. Count-up numbers when the stats scroll into view -------
// The real numbers are already written in the HTML (so they show
// without JavaScript). Here we animate up to them from zero.
function format(el, value) {
  const decimals = Number(el.dataset.decimals || 0);
  const roundedValue = (Math.round(value * (10 ** decimals)) / (10 ** decimals)).toFixed(decimals);
  return (el.dataset.prefix || "") + roundedValue + (el.dataset.suffix || "");
}

function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion.matches) {
    el.textContent = format(el, target); // no animation, just the answer
    return;
  }
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out
    el.textContent = format(el, target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statEls = document.querySelectorAll("[data-count]");

if ("IntersectionObserver" in window) {
  const statObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          obs.unobserve(entry.target); // only animate once
        }
      });
    },
    { threshold: 0.5 }
  );
  statEls.forEach((el) => {
    if (!reduceMotion.matches) el.textContent = format(el, 0); // start at zero, ready to count
    statObserver.observe(el);
  });

  // 5. Fade sections in as you scroll -----------------------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      });
    },
    // threshold 0 + a small margin: fires as soon as any part of a section
    // is on screen. (A % threshold never fires on tall sections on phones.)
    { threshold: 0, rootMargin: "0px 0px -60px 0px" }
  );
  document.querySelectorAll(".section").forEach((s) => {
    s.classList.add("reveal");
    revealObserver.observe(s);
  });

  // 6. Highlight the menu link for the section you're reading
  const navLinks = [...links.querySelectorAll('a[href^="#"]')];
  const inView = new Set(); // ids of sections currently crossing the middle of the screen
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) inView.add(entry.target.id);
        else inView.delete(entry.target.id);
      });
      // Highlight the matching link, or none (e.g. while you're on the intro at the top)
      navLinks.forEach((a) => {
        if (inView.has(a.getAttribute("href").slice(1))) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    },
    // Only the band across the middle of the screen counts as "reading"
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navLinks.forEach((a) => {
    const section = document.querySelector(a.getAttribute("href"));
    if (section) sectionObserver.observe(section);
  });
}

// 7. Browser-local poll -------------------------------------
const voteLabels = {
  yes: "Yes, I see it differently",
  rewatch: "I'm still undecided",
  no: "Not yet convinced",
};
const voteStorageKey = "the-intern-defended-vote-v1";
const pollButtons = document.querySelectorAll("[data-vote]");
const pollResult = document.querySelector(".poll__result");
const pollStatus = document.querySelector(".poll__status");
let currentVote = null;

function isValidVote(value) {
  return Object.prototype.hasOwnProperty.call(voteLabels, value);
}

function showVote(vote) {
  currentVote = vote;
  pollButtons.forEach((b) => {
    const selected = b.dataset.vote === vote;
    b.classList.toggle("is-selected", selected);
    b.setAttribute("aria-pressed", String(selected));
  });

  if (!vote) {
    pollResult.textContent = "No vote recorded in this browser yet.";
    return;
  }

  const localTally = Object.entries(voteLabels)
    .map(([key, label]) => `${label}: ${key === vote ? 1 : 0}`)
    .join(" · ");
  pollResult.textContent = `Your local vote: ${voteLabels[vote]}. Browser-only tally (1 vote): ${localTally}.`;
}

function readSavedVote() {
  try {
    const savedVote = window.localStorage.getItem(voteStorageKey);
    if (savedVote === null) return null;
    if (isValidVote(savedVote)) return savedVote;

    pollStatus.textContent = "A saved vote in this browser could not be recognized. Choose an option to replace it.";
    return null;
  } catch {
    pollStatus.textContent = "This browser blocked local storage. You can still vote on this page, but your choice won't persist after you leave.";
    return null;
  }
}

pollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const vote = button.dataset.vote;
    if (!isValidVote(vote)) {
      pollStatus.textContent = "That vote could not be recorded. Please choose one of the listed options.";
      return;
    }

    showVote(vote);
    try {
      window.localStorage.setItem(voteStorageKey, vote);
      pollStatus.textContent = "Your choice is saved only in this browser. You can change it at any time.";
    } catch {
      pollStatus.textContent = "Your choice is counted for this page only; browser storage is unavailable, so it won't persist after you leave.";
    }
  });
});

const savedVote = readSavedVote();
showVote(savedVote);
if (savedVote) {
  pollStatus.textContent = "Your previous choice was restored from this browser. You can change it at any time.";
} else if (!pollStatus.textContent) {
  pollStatus.textContent = "Nothing is sent to a server. Select an option to see this browser's tally.";
}
