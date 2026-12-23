import { startCat, toggleCat } from "./cat.js";
import { startGrid } from "./grid.js";
import { startHeadings, startRoles } from "./pixels.js";

const root = document.documentElement;
const $ = (selector) => document.querySelector(selector);
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);

// Light and dark. The choice is remembered on this device.
try { const saved = localStorage.getItem("theme"); if (saved) root.dataset.theme = saved; } catch { /* storage is off */ }
function switchTheme() {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* storage is off */ }
}
$("#theme").addEventListener("click", switchTheme);

// Five ID cards: my name on the front, how I work on the back.
// The bars are real Code 39 barcodes. Each character is nine bars and gaps, wide (w) or narrow (n).
const CODE = { "*": "nwnnwnwnn", A: "wnnnnwnnw", B: "nnwnnwnnw", D: "nnnnwwnnw", E: "wnnnwwnnn", G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", L: "nnwnnnnww", N: "nnnnwnnww", P: "nnwnwnnwn", R: "wnnnnnwwn", S: "nnwnnnwwn", T: "nnnnwnwwn", U: "wwnnnnnnw" };
function barcode(text) {
  // Ten narrow bars of white on each side, as Code 39 needs, and dark bars on a white strip so phone scanners can read it on any card.
  let x = 10, path = "";
  for (const letter of `*${text.toUpperCase()}*`) {
    [...CODE[letter]].forEach((size, i) => {
      const width = size === "w" ? 3 : 1;
      if (i % 2 === 0) path += `M${x} 0h${width}v9h-${width}z`;
      x += width;
    });
    x += 1;
  }
  return `<svg class="code" viewBox="0 -2 ${x + 9} 13" preserveAspectRatio="none" aria-hidden="true"><rect y="-2" width="${x + 9}" height="13" rx="1.5" fill="#fff"/><path fill="#0f1011" d="${path}"/></svg>`;
}
const deck = $(".deck"), still = matchMedia("(prefers-reduced-motion: reduce)");
deck.innerHTML = [["H", "Plan"], ["A", "Design"], ["R", "Build"], ["S", "Test"], ["H", "Ship"]].map(([letter, step]) =>
  `<button class="id" type="button" aria-pressed="false" aria-label="${letter}. Turn over: ${step}"><span><span class="side front"><b>${letter}</b>${barcode(letter)}</span><span class="side back"><b>${step}</b>${barcode(step)}</span></span></button>`).join("");
const ids = [...deck.children];
ids.forEach((id, i) => {
  id.addEventListener("click", () => id.setAttribute("aria-pressed", id.getAttribute("aria-pressed") !== "true"));
  // They are dealt from one pile when the page opens.
  if (!still.matches) id.animate(
    [{ transform: `translateX(${(2 - i) * 100}%) rotate(${(i - 2) * 5}deg)` }, { transform: "none" }],
    { duration: 720, delay: 120 + i * 45, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" });
});
// Cards near the cursor lift and lean, with a little weight.
const lift = ids.map(() => ({ y: 0, r: 0, toY: 0, toR: 0 }));
let moving = false;
function settle() {
  moving = false;
  lift.forEach((l, i) => {
    l.y += (l.toY - l.y) * .16; l.r += (l.toR - l.r) * .16;
    if (Math.abs(l.toY - l.y) + Math.abs(l.toR - l.r) > .02) moving = true; else { l.y = l.toY; l.r = l.toR; }
    ids[i].style.transform = l.y || l.r ? `translateY(${l.y.toFixed(2)}px) rotate(${l.r.toFixed(2)}deg)` : "";
  });
  if (moving) requestAnimationFrame(settle);
}
function lean(event) {
  if (still.matches || event.pointerType === "touch") return;
  const box = deck.getBoundingClientRect(), step = box.width / 5;
  lift.forEach((l, i) => {
    const away = event.type === "pointerleave" ? 9 : (event.clientX - box.left) / step - i - .5;
    const near = Math.max(0, 1 - Math.abs(away) / 1.7) ** 2;
    l.toY = -20 * near; l.toR = away * -3.4 * near;
  });
  if (!moving) { moving = true; requestAnimationFrame(settle); }
}
deck.addEventListener("pointermove", lean);
deck.addEventListener("pointerleave", lean);
// They also turn over by themselves, one after another, unless you are using them.
let turned = false, touched = -Infinity;
deck.addEventListener("click", () => { touched = performance.now(); });
setInterval(() => {
  if (still.matches || document.hidden || deck.matches(":hover, :focus-within") || performance.now() - touched < 12_000) return;
  turned = !turned;
  ids.forEach((id, i) => setTimeout(() => id.setAttribute("aria-pressed", turned), i * 150));
}, 5500);

// "Open all" opens every row in its part, then offers to close them.
for (const part of document.querySelectorAll(".rows")) {
  const button = part.querySelector(".all"), rows = [...part.querySelectorAll("details")], title = part.querySelector("h2").textContent;
  const label = () => {
    const word = rows.every((row) => row.open) ? "Close all" : "Open all";
    button.textContent = word;
    button.setAttribute("aria-label", `${word} of ${title}`);
  };
  button.addEventListener("click", () => { const open = !rows.every((row) => row.open); rows.forEach((row) => { row.open = open; }); });
  rows.forEach((row) => row.addEventListener("toggle", label));
}
addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((row) => { row.open = true; }));

// Each part settles into place the first time you reach it.
if (!still.matches) {
  const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    watcher.unobserve(target);
    target.classList.add("now");
    target.classList.remove("later");
    setTimeout(() => target.classList.remove("now"), 900);
  }), { rootMargin: "0px 0px -8% 0px" });
  for (const part of document.querySelectorAll("section, footer")) {
    if (part.getBoundingClientRect().top < innerHeight) continue;
    part.classList.add("later");
    watcher.observe(part);
  }
  addEventListener("beforeprint", () => document.querySelectorAll(".later").forEach((part) => part.classList.remove("later")));
}

startHeadings();
startRoles($(".roles"));
startGrid();
startCat();

// My local time.
const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });
const tick = () => { $("#clock").textContent = `${time.format(new Date())} IST`; };
tick();
setInterval(tick, 10_000);

// Copy the email address.
const EMAIL = "harshgoenkawork@gmail.com";
let copied;
async function copyEmail() {
  const button = $("#copy");
  try { await navigator.clipboard.writeText(EMAIL); } catch { location.href = `mailto:${EMAIL}`; return; }
  button.classList.add("done");
  $("#said").textContent = "Email address copied";
  clearTimeout(copied);
  copied = setTimeout(() => { button.classList.remove("done"); $("#said").textContent = ""; }, 1800);
}
$("#copy").addEventListener("click", copyEmail);

// The bar shows which section you are in.
const links = [...document.querySelectorAll(".bar nav a")];
const sections = links.map((a) => $(a.hash));
function onScroll() {
  const at = sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * .4);
  links.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Search: Ctrl K or Cmd K.
const open = (url) => () => { const a = document.createElement("a"); a.href = url; a.click(); };
const go = (id) => () => $(id).scrollIntoView();
const actions = [
  ["Experience", "Section", go("#experience")], ["Projects", "Section", go("#projects")],
  ["Full-stack skills", "Section", go("#skills")], ["Project management skills", "Section", go("#managing")], ["Education and certificates", "Section", go("#education")],
  ["Card Engine", "Open site", open("https://www.cardengine.site")],
  ["Card Engine design document", "Read", open("https://harsh-goenka.github.io/Id-Card-Platform/")],
  ["Oral cancer screening", "See results", open("https://harsh-goenka.github.io/oral-cancer-screening/")],
  ["HelpDesk", "Open app", open("https://harsh-goenka.github.io/HelpDesk/")],
  ["HelpDesk system design", "Read", open("https://harsh-goenka.github.io/HelpDesk/docs/")],
  ["Copy my email", EMAIL, copyEmail], ["Switch light or dark", "Theme", switchTheme], ["Send the cat away or call it back", "Cat", toggleCat],
  ["GitHub", "Profile", open("https://github.com/Harsh-Goenka")], ["LinkedIn", "Profile", open("https://linkedin.com/in/harshgoenkaa")],
];
const dialog = $("dialog"), field = $("#find"), list = $("#found"), none = $("#none");
let shown = [], at = 0;
function draw() {
  const words = field.value.toLowerCase().trim().split(/\s+/);
  const text = ([name, hint]) => ` ${name} ${hint}`.toLowerCase();
  // Names where a word starts with what you typed come first.
  const score = (action) => words.filter((w) => text(action).includes(` ${w}`)).length;
  shown = actions.filter((action) => words.every((w) => text(action).includes(w))).sort((a, b) => score(b) - score(a));
  at = Math.max(0, Math.min(at, shown.length - 1));
  list.replaceChildren(...shown.map(([name, hint], i) => {
    const li = document.createElement("li"), small = document.createElement("span");
    li.id = `found-${i}`; li.role = "option"; li.setAttribute("aria-selected", i === at);
    small.textContent = hint;
    li.append(name, small);
    li.addEventListener("pointermove", () => { if (at !== i) { at = i; mark(); } });
    li.addEventListener("click", () => run(i));
    return li;
  }));
  none.hidden = shown.length > 0;
  mark();
}
function mark() {
  [...list.children].forEach((li, i) => li.setAttribute("aria-selected", i === at));
  list.children[at]?.scrollIntoView({ block: "nearest" });
  field.setAttribute("aria-activedescendant", shown.length ? `found-${at}` : "");
}
function run(i) { const action = shown[i]; dialog.close(); action?.[2](); }
function find() { field.value = ""; at = 0; dialog.showModal(); draw(); field.focus(); }
$("#search").addEventListener("click", find);
field.addEventListener("input", () => { at = 0; draw(); });
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (shown.length) at = (at + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
    mark();
  }
  if (e.key === "Enter") { e.preventDefault(); run(at); }
});
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dialog.open ? dialog.close() : find(); }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) $("#search kbd").textContent = "⌘ K";
