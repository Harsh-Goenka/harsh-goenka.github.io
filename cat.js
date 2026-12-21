// A small pixel cat that wanders around the page. All of its poses are drawn here, pixel by pixel.
const W = 26, H = 20, SIZE = innerWidth < 641 ? 2 : 3;
const still = matchMedia("(prefers-reduced-motion: reduce)");

// Each pose is a list of blocks: x, y, width, height, colour (i ink, s stripe, e eye, n nose).
const face = (x, y, eyes = true) => [
  [x, y - 2, 2, 3, "i"], [x + 6, y - 2, 2, 3, "i"], [x, y, 8, 6, "i"], [x - 1, y + 1, 10, 4, "i"],
  [x + 3, y, 2, 1, "s"],
  ...(eyes ? [[x + 1, y + 2, 2, 2, "e"], [x + 6, y + 2, 2, 2, "e"]] : [[x + 1, y + 3, 2, 1, "s"], [x + 6, y + 3, 2, 1, "s"]]),
  [x + 4, y + 4, 1, 1, "n"],
];
const body = [[6, 9, 12, 6, "i"], [5, 10, 14, 4, "i"], [8, 9, 1, 3, "s"], [11, 9, 1, 3, "s"], [14, 9, 1, 2, "s"]];
const tailUp = [[4, 9, 2, 2, "i"], [3, 5, 2, 5, "i"], [2, 3, 2, 3, "i"]];
const tailBack = [[4, 9, 2, 2, "i"], [2, 7, 2, 3, "i"], [1, 4, 2, 4, "i"]];
const legs = (a, b, c, d) => [[6 + a, 14, 2, 4, "i"], [9 + b, 14, 2, 4, "i"], [14 + c, 14, 2, 4, "i"], [17 + d, 14, 2, 4, "i"]];
const seat = [[9, 8, 7, 10, "i"], [7, 12, 10, 6, "i"], [8, 14, 1, 2, "s"], [15, 16, 2, 2, "i"], [11, 16, 1, 2, "s"]];
const POSES = {
  walk: [
    [...tailUp, ...body, ...legs(0, 1, 0, 1), ...face(16, 4)],
    [...tailUp, ...body, ...legs(-1, 2, -1, 2), ...face(16, 5)],
    [...tailBack, ...body, ...legs(0, 1, 0, 1), ...face(16, 4)],
    [...tailBack, ...body, ...legs(1, 0, 1, 0), ...face(16, 5)],
  ],
  sit: [
    [...seat, [4, 16, 5, 2, "i"], [3, 14, 2, 3, "i"], ...face(9, 4)],
    [...seat, [4, 16, 5, 2, "i"], [2, 13, 2, 4, "i"], ...face(9, 4)],
  ],
  blink: [[...seat, [4, 16, 5, 2, "i"], [3, 14, 2, 3, "i"], ...face(9, 4, false)]],
  wash: [
    [...seat, [4, 16, 5, 2, "i"], [3, 14, 2, 3, "i"], ...face(9, 5, false), [18, 8, 2, 5, "i"]],
    [...seat, [4, 16, 5, 2, "i"], [3, 14, 2, 3, "i"], ...face(9, 5, false), [17, 6, 2, 6, "i"]],
  ],
  sleep: [
    [[5, 12, 15, 6, "i"], [7, 11, 11, 7, "i"], [9, 11, 1, 3, "s"], [12, 11, 1, 3, "s"], [3, 16, 9, 2, "i"], ...face(15, 12, false)],
    [[5, 13, 15, 5, "i"], [7, 12, 11, 6, "i"], [9, 12, 1, 3, "s"], [12, 12, 1, 3, "s"], [3, 16, 9, 2, "i"], ...face(15, 12, false)],
  ],
};

let canvas, pen, running = false, before = 0, clock = 0, drawn = "";
const cat = { x: 0, y: 0, toX: 0, toY: 0, left: false, pose: "sit", until: 0, hop: 0 };
const mouse = { x: -1, y: -1 };
const random = (a, b) => a + Math.random() * (b - a);

function draw(frame) {
  const colours = getComputedStyle(document.documentElement);
  const key = [cat.pose, frame, cat.left, colours.colorScheme, matchMedia("(prefers-color-scheme: dark)").matches].join();
  if (key === drawn) return;
  drawn = key;
  const page = getComputedStyle(document.body);
  const paint = { i: page.color, s: "#85888e", e: page.backgroundColor, n: "#e58a9b", o: page.backgroundColor };
  const blocks = POSES[cat.pose][frame];
  pen.setTransform(cat.left ? -1 : 1, 0, 0, 1, cat.left ? W : 0, 0);
  pen.clearRect(0, 0, W, H);
  // An outline in the page colour keeps the cat clear of the text behind it.
  pen.fillStyle = paint.o;
  for (const [x, y, w, h] of blocks) { pen.fillRect(x - 1, y, w + 2, h); pen.fillRect(x, y - 1, w, h + 2); }
  for (const [x, y, w, h, c] of blocks) { pen.fillStyle = paint[c]; pen.fillRect(x, y, w, h); }
}

// It rests beside the page on wide screens and along the bottom edge on phones.
function choosePlace() {
  const width = W * SIZE, height = H * SIZE, side = (innerWidth - 768) / 2;
  const floor = innerHeight - height - 6;
  if (side > width + 20) {
    const near = mouse.x >= 0 && Math.random() < .45;
    const onLeft = near ? mouse.x < innerWidth / 2 : Math.random() < .5;
    cat.toX = onLeft ? random(8, side - width - 8) : random(innerWidth - side + 8, innerWidth - width - 20);
    cat.toY = near ? mouse.y - height / 2 : random(90, floor);
    cat.toY = Math.max(90, Math.min(floor, cat.toY));
  } else {
    cat.toX = random(4, innerWidth - width - 4);
    cat.toY = floor;
  }
  cat.pose = "walk";
}

function rest(now) {
  const luck = Math.random();
  cat.pose = luck < .5 ? "sit" : luck < .72 ? "wash" : "sleep";
  cat.until = now + (cat.pose === "sleep" ? random(6000, 11000) : random(2200, 5200));
}

function step(now) {
  if (!running) return;
  requestAnimationFrame(step);
  const time = Math.max(0, Math.min(now - before, 50)) / 1000;
  before = now; clock += time;
  if (cat.pose === "walk") {
    const dx = cat.toX - cat.x, dy = cat.toY - cat.y, far = Math.hypot(dx, dy), go = 78 * time;
    if (far <= go) { cat.x = cat.toX; cat.y = cat.toY; rest(now); }
    else { cat.x += dx / far * go; cat.y += dy / far * go; if (Math.abs(dx) > 2) cat.left = dx < 0; }
  } else if (now > cat.until) {
    if (cat.pose === "blink") { cat.pose = "sit"; cat.until = now + random(1200, 2600); } else choosePlace();
  } else if (cat.pose === "sit" && Math.random() < time * .35) {
    cat.pose = "blink"; cat.until = now + 170;
  }
  const speed = { walk: 8, sit: 1.6, blink: 1, wash: 4, sleep: 1.1 }[cat.pose];
  draw(Math.floor(clock * speed) % POSES[cat.pose].length);
  cat.hop = Math.max(0, cat.hop - time * 2.6);
  const up = Math.sin(cat.hop * Math.PI) * 26;
  canvas.style.transform = `translate(${Math.round(cat.x)}px, ${Math.round(cat.y - up)}px)`;
}

function wake() {
  const should = canvas && !canvas.hidden && !document.hidden && !still.matches;
  if (should && !running) { running = true; before = performance.now(); requestAnimationFrame(step); }
  if (!should) running = false;
  if (still.matches && canvas) { cat.pose = "sit"; draw(0); cat.y = innerHeight - H * SIZE - 6; canvas.style.transform = `translate(${cat.x}px, ${cat.y}px)`; }
}

export function startCat() {
  canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  canvas.className = "cat";
  canvas.style.width = `${W * SIZE}px`;
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  pen = canvas.getContext("2d");
  cat.x = -W * SIZE; cat.y = innerHeight - H * SIZE - 6;
  if (still.matches) cat.x = 8;
  choosePlace();
  try { canvas.hidden = localStorage.getItem("cat") === "away"; } catch { /* storage is off */ }
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  // Click it and it jumps. It never blocks the link or text underneath.
  addEventListener("click", (e) => {
    if (e.target.closest("a, button, summary, input, dialog")) return;
    const box = canvas.getBoundingClientRect();
    if (e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom) {
      cat.hop = 1; cat.pose = "sit"; cat.until = performance.now() + 1400;
    }
  });
  addEventListener("resize", () => {
    cat.x = Math.min(cat.x, innerWidth - W * SIZE - 4); cat.y = Math.min(cat.y, innerHeight - H * SIZE - 6);
    choosePlace(); wake();
  });
  document.addEventListener("visibilitychange", wake);
  still.addEventListener("change", wake);
  wake();
}

export function toggleCat() {
  canvas.hidden = !canvas.hidden;
  try { localStorage.setItem("cat", canvas.hidden ? "away" : "here"); } catch { /* storage is off */ }
  wake();
}
