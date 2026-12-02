// ==========================================================
// The Intern, Defended: interactivity
// Plain JavaScript, no libraries needed.
// ==========================================================

// 1. Mobile menu toggle -------------------------------------
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open);
});

// Close the menu after a link is tapped (mobile)
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// 2. Flip cards: "the charge" -> "the defence" ---------------
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    const flipped = card.getAttribute("aria-pressed") === "true";
    card.setAttribute("aria-pressed", String(!flipped));
  });
});

// 3. Scene timeline accordion -------------------------------
document.querySelectorAll(".timeline__head").forEach((head) => {
  head.addEventListener("click", () => {
    const body = head.nextElementSibling;
    const open = head.getAttribute("aria-expanded") === "true";
    head.setAttribute("aria-expanded", String(!open));
    body.style.maxHeight = open ? "0" : body.scrollHeight + "px";
  });
});

// 4. Count-up numbers when the stats scroll into view -------
function countUp(el) {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out
    el.textContent = prefix + Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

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
document.querySelectorAll("[data-count]").forEach((el) => statObserver.observe(el));

// 5. Fade sections in as you scroll -------------------------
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

// 6. "The jury decides" poll (remembered in this browser) ----
const messages = {
  yes: "Case closed. Welcome to the defence team. Go lend someone a handkerchief.",
  rewatch: "A fair verdict. Watch it again, and this time keep an eye on Ben's face.",
  no: "Objection noted. The court still recommends watching the hotel-room scene again.",
};

const pollButtons = document.querySelectorAll("[data-vote]");
const pollResult = document.querySelector(".poll__result");

function showVote(vote) {
  pollButtons.forEach((b) => b.classList.toggle("is-selected", b.dataset.vote === vote));
  pollResult.textContent = messages[vote];
}

pollButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    const vote = btn.dataset.vote;
    localStorage.setItem("intern-vote", vote);
    showVote(vote);
  })
);

// Restore a previous vote if there is one
const savedVote = localStorage.getItem("intern-vote");
if (savedVote && messages[savedVote]) showVote(savedVote);
