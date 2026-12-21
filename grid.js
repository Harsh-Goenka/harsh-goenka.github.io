// Big, faint squares drifting slowly behind the page. Only the empty sides show them.
const CELL = 76, SPEED = 7; // pixels, and pixels a second
const still = matchMedia("(prefers-reduced-motion: reduce)");

export function startGrid() {
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
  canvas.className = "grid";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const lit = new Map(); // squares that are glowing: "column,row" -> { age, life, peak }
  const mouse = { x: -1, y: -1 };
  let width = 0, height = 0, side = 0, drift = 0, before = 0, wait = 0, running = false;

  // Squares near the left and right edges, never under the text.
  const onSide = (x) => x < side || x + CELL > width - side;

  function draw() {
    const ink = getComputedStyle(document.body).color, shift = drift % CELL;
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = pen.strokeStyle = ink;
    for (const [key, square] of lit) {
      const [column, row] = key.split(",").map(Number);
      pen.globalAlpha = square.peak * Math.sin(Math.min(1, square.age / square.life) * Math.PI);
      pen.fillRect(column * CELL + drift, row * CELL + drift, CELL, CELL);
    }
    pen.globalAlpha = .085;
    pen.lineWidth = 1;
    pen.beginPath();
    for (let x = shift - CELL; x < width + CELL; x += CELL) {
      if (x < side || x > width - side) { pen.moveTo(x, 0); pen.lineTo(x, height); }
    }
    for (let y = shift - CELL; y < height + CELL; y += CELL) {
      const at = y;
      pen.moveTo(0, at); pen.lineTo(side, at); pen.moveTo(width - side, at); pen.lineTo(width, at);
    }
    pen.stroke();
  }

  const squareAt = (x, y) => [Math.floor((x - drift) / CELL), Math.floor((y - drift) / CELL)];

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const time = Math.max(0, Math.min(now - before, 60)) / 1000;
    before = now; drift += SPEED * time; wait -= time;
    for (const [key, square] of lit) { square.age += time; if (square.age > square.life) lit.delete(key); }
    // Now and then a square glows by itself.
    if (wait < 0) {
      wait = .35 + Math.random() * .5;
      const x = Math.random() < .5 ? Math.random() * side : width - Math.random() * side;
      const key = squareAt(x, Math.random() * height).join();
      if (!lit.has(key)) lit.set(key, { age: 0, life: 2.6 + Math.random() * 2, peak: .055 });
    }
    // The square under the cursor glows a little more and fades after you leave it.
    if (mouse.x >= 0 && onSide(mouse.x)) {
      const key = squareAt(mouse.x, mouse.y).join(), square = lit.get(key);
      if (!square || square.peak < .1) lit.set(key, { age: .25, life: 1.5, peak: .1 });
      else square.age = Math.min(square.age, square.life / 2);
    }
    draw();
  }

  function check() {
    const should = side > 40 && !document.hidden && !still.matches;
    if (should && !running) { running = true; before = performance.now(); requestAnimationFrame(frame); }
    if (!should) { running = false; if (side > 40) draw(); else pen.clearRect(0, 0, width, height); }
  }

  function resize() {
    const sharp = Math.min(devicePixelRatio, 2);
    width = document.documentElement.clientWidth; height = innerHeight;
    side = document.querySelector("main").getBoundingClientRect().left;
    canvas.width = width * sharp; canvas.height = height * sharp;
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    check(); if (side > 40) draw();
  }

  addEventListener("pointermove", (e) => { mouse.x = e.pointerType === "touch" ? -1 : e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mouse.x = -1; });
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", check);
  still.addEventListener("change", check);
  new MutationObserver(() => { if (!running && side > 40) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  resize();
}
