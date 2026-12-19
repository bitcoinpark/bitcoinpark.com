"use strict";

const header = document.querySelector(".site-header");
const progress = header.querySelector(".reading-progress");
const printButton = header.querySelector(".print");
const cover = document.getElementById("cover");

printButton.addEventListener("click", () => window.print());
printButton.hidden = false;

function updateReader() {
  const length = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = length > 0 ? Math.max(0, Math.min(1, window.scrollY / length)) : 0;
  progress.style.transform = `scaleX(${fraction})`;
  // Keep the contents shortcut available until focus has left it.
  const inReport = cover.getBoundingClientRect().bottom <= header.offsetHeight;
  header.classList.toggle("reading", inReport || document.activeElement.matches(".contents-link"));
}

window.addEventListener("scroll", updateReader, { passive: true });
window.addEventListener("resize", updateReader);
header.addEventListener("focusout", () => requestAnimationFrame(updateReader));
updateReader();

// The unenhanced page and the print edition show every exhibit in order.
const gallery = document.querySelector(".gallery");
const controls = gallery.querySelector(".gallery-controls");
const [previous, next] = controls.querySelectorAll("button");
const counter = controls.querySelector("span");
const figures = gallery.querySelectorAll("figure");
let current = 0;

function showFigure(index) {
  current = (index + figures.length) % figures.length;
  figures.forEach((figure, i) => {
    figure.hidden = i !== current;
  });
  counter.textContent = `${current + 1} / ${figures.length}`;
  updateReader();
}

if (figures.length > 1) {
  controls.hidden = false;
  previous.addEventListener("click", () => showFigure(current - 1));
  next.addEventListener("click", () => showFigure(current + 1));
  showFigure(0);
}
