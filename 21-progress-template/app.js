"use strict";

const header = document.querySelector(".site-header");
const progress = header.querySelector(".reading-progress");
const printButton = header.querySelector(".print");
const jumps = Array.from(header.querySelectorAll(".quick-jumps a"));
const pages = jumps.map(link => document.querySelector(link.hash));
let activePage;

function updateReader() {
  const length = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = length > 0 ? Math.max(0, Math.min(1, window.scrollY / length)) : 0;
  progress.style.transform = `scaleX(${fraction})`;

  const threshold = header.offsetHeight + window.innerHeight * 0.2;
  const index = pages.findLastIndex(page => page.getBoundingClientRect().top <= threshold);
  if (activePage !== jumps[index]) {
    activePage?.removeAttribute("aria-current");
    activePage = jumps[index];
    activePage?.setAttribute("aria-current", "location");
  }
}

window.addEventListener("scroll", updateReader, { passive: true });
window.addEventListener("resize", updateReader);
new ResizeObserver(updateReader).observe(document.body);
updateReader();

// Open native disclosures for printing and preserve the reader's choices afterwards.
const closedBeforePrint = new Set();
window.addEventListener("beforeprint", () => {
  document.querySelectorAll("details:not([open])").forEach(details => {
    closedBeforePrint.add(details);
    details.open = true;
  });
});
window.addEventListener("afterprint", () => {
  closedBeforePrint.forEach(details => { details.open = false; });
  closedBeforePrint.clear();
});
printButton.addEventListener("click", () => window.print());
printButton.hidden = false;

// The unenhanced page and the print edition show every exhibit in order.
const gallery = document.querySelector(".gallery");
const controls = gallery.querySelector(".gallery-controls");
const [previous, next] = controls.querySelectorAll("button");
const selectors = controls.querySelector(".selectors");
const counter = controls.querySelector(".label");
const figures = Array.from(gallery.querySelectorAll("figure"));

if (figures.length > 1) {
  let current = 0;
  const dots = figures.map((figure, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Picture ${index + 1} — ${figure.querySelector("h4").textContent}`);
    dot.addEventListener("click", () => showFigure(index));
    selectors.append(dot);
    return dot;
  });

  function showFigure(index) {
    current = (index + figures.length) % figures.length;
    figures.forEach((figure, i) => {
      figure.hidden = i !== current;
      dots[i].setAttribute("aria-pressed", String(i === current));
    });
    counter.textContent = `${current + 1} / ${figures.length}`;
  }

  previous.addEventListener("click", () => showFigure(current - 1));
  next.addEventListener("click", () => showFigure(current + 1));
  gallery.tabIndex = 0;
  gallery.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight");
  gallery.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showFigure(current + (event.key === "ArrowLeft" ? -1 : 1));
    if (selectors.contains(event.target)) dots[current].focus();
  });
  controls.hidden = false;
  showFigure(0);
}
