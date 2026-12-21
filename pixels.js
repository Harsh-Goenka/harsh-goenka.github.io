// Pixel lettering: my name, the lines under it, and the headings. The real words stay in the page for screen readers.
// Each letter is 5 by 7. Every pair of digits is one row of dots.
const LETTERS = {
  A: "0e11111f111111", B: "1e11111e11111e", C: "0f10101010100f", D: "1e11111111111e", E: "1f10101e10101f",
  F: "1f10101e101010", G: "0f10101311110f", H: "1111111f111111", I: "1f04040404041f", J: "0702020202120c",
  K: "11121418141211", L: "1010101010101f", M: "111b1515111111", N: "11191513111111", O: "0e11111111110e",
  P: "1e11111e101010", R: "1e11111e141211", S: "0f10100e01011e", T: "1f040404040404", U: "1111111111110e",
  V: "11111111110a04", W: "11111115151b11", X: "11110a040a1111", Y: "11110a04040404", "-": "0000001f000000",
};
const GROUPS = 14;
const still = matchMedia("(prefers-reduced-motion: reduce)");

// One word as an SVG. Its dots are split into groups that appear one after another, roughly from left to right.
function word(text, from, total) {
  const groups = Array.from({ length: GROUPS }, () => ""), wide = text.length * 6 - 1;
  [...text].forEach((letter, i) => {
    for (let row = 0; row < 7; row++) for (let dot = 0; dot < 5; dot++) {
      if (!(parseInt(LETTERS[letter].slice(row * 2, row * 2 + 2), 16) >> (4 - dot) & 1)) continue;
      const x = i * 6 + dot, along = (from * 6 + x) / (total * 6);
      groups[Math.min(GROUPS - 1, Math.floor((along * .6 + Math.random() * .42) * GROUPS))] += `M${x} ${row}h1v1h-1z`;
    }
  });
  const paths = groups.map((d, i) => (d ? `<path style="--d:${i * 45}ms" d="${d}"/>` : "")).join("");
  return `<svg viewBox="0 0 ${wide} 7" style="--w:${wide}" fill="currentColor" shape-rendering="crispEdges">${paths}</svg>`;
}
function draw(text) {
  let from = 0;
  return `<span class="px" aria-hidden="true">${text.toUpperCase().split(" ").map((part) => {
    const svg = word(part, from, text.length);
    from += part.length + 1;
    return svg;
  }).join("")}</span>`;
}

// Headings build themselves each time they come into view.
export function startHeadings() {
  const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.classList.toggle("build", isIntersecting)));
  for (const heading of document.querySelectorAll("h1, h2")) {
    heading.innerHTML = `<span class="sr">${heading.textContent}</span>${draw(heading.textContent)}`;
    if (!still.matches) watcher.observe(heading);
  }
}

// What I do, one line at a time under my name.
export function startRoles(box) {
  box.innerHTML = ["Full-stack developer", "Project manager", "Maker of Card Engine", "Vibe-codes games for fun"].map(draw).join("");
  const lines = [...box.children];
  let at = 0;
  const show = () => requestAnimationFrame(() => lines[at].classList.add("on"));
  setTimeout(show, still.matches ? 0 : 900);
  setInterval(() => {
    if (still.matches || document.hidden) return;
    lines[at].classList.remove("on");
    at = (at + 1) % lines.length;
    setTimeout(show, 680); // the old line has cleared by then
  }, 4000);
}
