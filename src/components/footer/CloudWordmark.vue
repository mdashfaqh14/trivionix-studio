<template>
  <div
    ref="containerRef"
    class="cloud-wordmark"
    role="img"
    :aria-label="label"
    @mousemove="onMove($event.clientX, $event.clientY)"
    @mouseleave="onLeave"
    @touchstart.passive="onTouch"
    @touchmove.passive="onTouch"
    @touchend="onLeave"
  >
    <canvas ref="canvasRef" class="cloud-wordmark__canvas" />
  </div>
</template>

<script setup>
/**
 * Pixel-art cloud wordmark that bursts into sky clouds.
 *
 * The canvas fills its container (the footer sky). The brand name is drawn in pixel
 * clouds at `wordWidth` × `wordY`. As `burst` goes 0 → 1 the letters explode outward
 * and settle into several cumulus clouds spread across the sky; going back 1 → 0 they
 * regroup into the name. Hover adds a wind ripple and a slight 3D tilt.
 * Pauses off-screen; shows the still name when the visitor prefers reduced motion.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  text: { type: String, default: 'TRIVIONIX' },
  /** 0 = brand name, 1 = scattered into clouds over the scene */
  burst: { type: Number, default: 0 },
  /** word width as a fraction of the container width */
  wordWidth: { type: Number, default: 0.67 },
  /** vertical centre of the word as a fraction of the container height */
  wordY: { type: Number, default: 0.46 },
  /** vertical band [top, bottom] (fractions of the container height) where the clouds settle */
  cloudBand: { type: Array, default: () => [0.15, 0.6] },
  /** wind ripple + tilt strength; 0 = off */
  hoverStrength: { type: Number, default: 1 },
});

const label = computed(() => `${props.text} written in clouds`);
const containerRef = ref(null);
const canvasRef = ref(null);

// ---------------------------------------------------------------------------
// Look & feel settings
// ---------------------------------------------------------------------------
const LETTER_STRETCH = 1.4; // letters are drawn 40% taller than the font's natural shape
const BASE_FONT = 44; // logical font size in grid cells
const FIRST_LETTER_SCALE = 1.24; // first letter a little taller, like a display lockup
const FONT_STACK = '"Arial Black", "Archivo Black", Impact, system-ui, sans-serif';
/** Sunlit white crown → deep sky-blue shadow. */
const PALETTE = ['#ffffff', '#f4f7fc', '#dceafb', '#b8d7fb', '#8ec0f9', '#6ba8f4'];
const BAYER = [
  [0.0, 0.5],
  [0.75, 0.25],
];
/** Where the clouds settle after the burst: x across the width, y across `cloudBand` (0 = top of band, 1 = bottom), s = size. */
const CLOUDS_WIDE = [
  { x: 0.09, y: 0.25, s: 1.0 },
  { x: 0.28, y: 0.7, s: 0.8 },
  { x: 0.47, y: 0.18, s: 1.2 },
  { x: 0.66, y: 0.66, s: 0.9 },
  { x: 0.87, y: 0.22, s: 1.05 },
  { x: 0.12, y: 0.92, s: 0.55 },
  { x: 0.52, y: 0.95, s: 0.6 },
  { x: 0.9, y: 0.9, s: 0.6 },
];
const CLOUDS_NARROW = [
  { x: 0.25, y: 0.1, s: 1.0 },
  { x: 0.76, y: 0.32, s: 0.9 },
  { x: 0.28, y: 0.58, s: 0.8 },
  { x: 0.74, y: 0.82, s: 0.75 },
];

// ---------------------------------------------------------------------------
// Pixel generation
// ---------------------------------------------------------------------------

/** Deterministic pseudo-random numbers (Mulberry32) so the clouds look the same every load. */
function createRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small occupancy grid with puff stamping and top-left lighting. */
function makeCanvasGrid(w, h) {
  const occupied = new Uint8Array(w * h);
  const light = new Float32Array(w * h);
  const depth = new Float32Array(w * h);
  const tag = new Int16Array(w * h).fill(-1);
  const stamp = (cx, cy, radius, layer, t = -1, flatBottomY = null) => {
    const r = Math.ceil(radius);
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, Math.ceil(cy + r)); y++) {
      if (flatBottomY !== null && y > flatBottomY) continue;
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, Math.ceil(cx + r)); x++) {
        const dx = (x - cx) / radius;
        const dy = (y - cy) / radius;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const i = y * w + x;
        if (occupied[i] === 1 && layer !== 1) continue;
        occupied[i] = layer;
        if (t >= 0 && tag[i] === -1) tag[i] = t;
        const lit = 0.56 - dx * 0.34 - dy * 0.42; // light from the top-left
        const thick = 1 - Math.sqrt(d2);
        if (thick >= depth[i] * 0.65 || light[i] === 0) {
          light[i] = Math.max(light[i] * 0.45, lit);
          depth[i] = Math.max(depth[i], thick);
        }
      }
    }
  };
  /** Shade an occupied cell into a palette index. */
  const shadeIndex = (x, y, normY, isMain) => {
    const i = y * w + x;
    let shade = light[i];
    const bottomEmpty = y + 1 >= h || occupied[i + w] === 0;
    if (isMain) {
      shade -= normY * 0.34;
      const rightEmpty = x + 1 >= w || occupied[i + 1] === 0;
      const bottom2Empty = y + 2 >= h || occupied[i + w * 2] === 0;
      if (bottomEmpty) shade -= 0.34;
      else if (bottom2Empty) shade -= 0.16;
      if (rightEmpty) shade -= 0.18;
    } else {
      shade -= bottomEmpty ? 0.42 : 0.12;
    }
    const lit = Math.max(0, Math.min(0.999, shade + (BAYER[y & 1][x & 1] - 0.375) * 0.14));
    return Math.min(PALETTE.length - 1, Math.max(0, Math.floor((1 - lit) * PALETTE.length)));
  };
  return { w, h, occupied, tag, stamp, shadeIndex };
}

/** The brand name as cloud pixels (in word-grid cells). */
function buildWord(rawText, rng) {
  const text = (rawText || 'TRIVIONIX').trim().toUpperCase().slice(0, 14) || 'TRIVIONIX';
  const off = document.createElement('canvas');
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const padX = 24;
  const padTop = 34;
  const padBottom = 20;
  const letters = [];
  let cursorX = padX;
  for (let i = 0; i < text.length; i++) {
    const size = i === 0 ? Math.round(BASE_FONT * FIRST_LETTER_SCALE) : BASE_FONT;
    ctx.font = `900 ${size}px ${FONT_STACK}`;
    const width = Math.max(12, Math.ceil(ctx.measureText(text[i]).width));
    letters.push({ char: text[i], index: i, x: cursorX, width, size });
    cursorX += width + 4 + (i === 0 && text[i] === 'T' ? -2 : 0);
  }
  const W = Math.max(180, Math.ceil(cursorX + padX));
  const baseline = padTop + Math.round(BASE_FONT * FIRST_LETTER_SCALE * LETTER_STRETCH * 0.78);
  const H = baseline + padBottom;
  off.width = W;
  off.height = H;
  const g = makeCanvasGrid(W, H);

  letters.forEach((m) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 ${m.size}px ${FONT_STACK}`;
    // stretch the letter vertically around the baseline → taller letters, same width
    ctx.setTransform(1, 0, 0, LETTER_STRETCH, m.x, baseline);
    ctx.fillText(m.char, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const d = ctx.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y += 3) {
      for (let x = Math.max(0, m.x - 4); x < Math.min(W, m.x + m.width + 6); x += 3) {
        if (d[(y * W + x) * 4 + 3] > 110) {
          g.stamp(x + (rng() - 0.5) * 2.2, y + (rng() - 0.5) * 2.2, 2.6 + rng() * 2.1, 1, m.index, baseline + 1);
        }
      }
    }
    for (let x = m.x; x < m.x + m.width; x += 4) {
      if (d[((baseline - 2) * W + x) * 4 + 3] > 90) g.stamp(x + (rng() - 0.5) * 2, baseline - 1, 2.5 + rng() * 1.6, 1, m.index, baseline + 1);
    }
  });

  const wisp = (cx, cy, s) => {
    const flatY = Math.round(cy + 2 * s);
    [[-7, 1.5, 2.3], [-3, -1.8, 3.4], [1.5, 0.2, 2.6], [5.5, 1.2, 2.1], [10, 1.8, 1.2]].forEach(([ox, oy, r]) =>
      g.stamp(cx + ox * s, cy + oy * s, r * s, 2, -1, flatY),
    );
  };
  wisp(W * 0.27, padTop * 0.52, 1.15);
  wisp(W * 0.84, padTop * 0.72, 0.85);
  [
    { x: padX - 8, y: baseline + 1, s: 1.05 },
    { x: W * 0.24, y: baseline + 5, s: 0.7 },
    { x: W * 0.34, y: baseline + 10, s: 0.85 },
    { x: W * 0.47, y: baseline + 4, s: 1.0 },
    { x: W * 0.58, y: baseline + 11, s: 0.65 },
    { x: W * 0.78, y: baseline + 5, s: 0.85 },
    { x: W - padX + 8, y: baseline + 1, s: 0.95 },
    { x: W - padX + 16, y: baseline - 4, s: 0.65 },
  ].forEach((t) => {
    const flatY = Math.round(t.y + 1.5 * t.s);
    g.stamp(t.x - 4 * t.s, t.y + 0.5 * t.s, 2.1 * t.s, 3, -1, flatY);
    g.stamp(t.x, t.y - 1.2 * t.s, 2.8 * t.s, 3, -1, flatY);
    g.stamp(t.x + 4.5 * t.s, t.y + 0.6 * t.s, 2.0 * t.s, 3, -1, flatY);
  });

  const cells = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const layer = g.occupied[y * W + x];
      if (!layer) continue;
      const normY = Math.max(0, Math.min(1, (y - padTop * 0.5) / (baseline - padTop * 0.3)));
      cells.push({ x, y, layer, letter: g.tag[y * W + x], color: g.shadeIndex(x, y, normY, layer === 1) });
    }
  }
  return { cells, W, H, letterCount: letters.length };
}

/** One fluffy cumulus cloud with roughly `area` cells, centred on (0,0). */
function buildCloud(area, rng) {
  const w = Math.max(24, Math.round(Math.sqrt(area * 3.2)));
  const h = Math.max(12, Math.round(w / 2.4));
  const G = makeCanvasGrid(w + 8, h + 8);
  const base = h + 3; // flat bottom
  const n = Math.max(3, Math.round(w / 11));
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0.5 : k / (n - 1);
    const cx = 4 + w * (0.08 + 0.84 * t) + (rng() - 0.5) * 3;
    const bump = Math.sin(Math.PI * t); // taller in the middle
    const r = h * (0.32 + 0.38 * bump) * (0.85 + rng() * 0.3);
    G.stamp(cx, base - r * 0.7, r, 1, -1, base);
  }
  // a few extra top puffs for a cauliflower crown
  for (let k = 0; k < Math.round(n * 0.6); k++) {
    const cx = 4 + w * (0.25 + rng() * 0.5);
    G.stamp(cx, base - h * (0.62 + rng() * 0.22), h * (0.22 + rng() * 0.14), 1, -1, base);
  }
  const cells = [];
  for (let y = 0; y < G.h; y++) {
    for (let x = 0; x < G.w; x++) {
      if (!G.occupied[y * G.w + x]) continue;
      cells.push({ x: x - G.w / 2, y: y - G.h / 2, color: G.shadeIndex(x, y, y / G.h, true) });
    }
  }
  // order top→bottom, left→right so the letter pixels fill clouds in a natural order
  cells.sort((a, b) => a.y - b.y || a.x - b.x);
  return cells;
}

/** Build word pixels and give each one a destination cell inside one of the sky clouds. */
function generate(text, narrow) {
  const rng = createRng(42079);
  const word = buildWord(text, rng);
  const layout = narrow ? CLOUDS_NARROW : CLOUDS_WIDE;
  const total = word.cells.length;
  const weight = layout.reduce((s, c) => s + c.s * c.s, 0);
  const clouds = layout.map((c) => ({ ...c, cells: buildCloud((total * c.s * c.s) / weight, rng), phase: rng() * 6.28 }));

  // send each pixel to a cloud: sort pixels left→right and fill clouds ordered by x,
  // so each letter flies towards the nearest clouds instead of across the whole sky
  const order = word.cells.map((c, i) => i).sort((a, b) => word.cells[a].x - word.cells[b].x);
  const byX = clouds.map((c, i) => i).sort((a, b) => clouds[a].x - clouds[b].x || clouds[a].y - clouds[b].y);
  const quota = byX.map((ci) => Math.round((total * clouds[ci].s * clouds[ci].s) / weight));
  quota[quota.length - 1] += total - quota.reduce((s, q) => s + q, 0);

  const pixels = new Array(total);
  let k = 0;
  byX.forEach((ci, qi) => {
    const cloud = clouds[ci];
    const n = quota[qi];
    const chunk = order.slice(k, k + n).sort((a, b) => word.cells[a].y - word.cells[b].y || word.cells[a].x - word.cells[b].x);
    chunk.forEach((pi, j) => {
      const src = word.cells[pi];
      const dst = cloud.cells[Math.min(cloud.cells.length - 1, Math.floor((j * cloud.cells.length) / Math.max(1, n)))];
      const ang = rng() * Math.PI * 2;
      pixels[pi] = {
        hx: src.x,
        hy: src.y,
        x: src.x,
        y: src.y,
        vx: 0,
        vy: 0,
        layer: src.layer,
        letter: src.letter,
        homeColor: src.color,
        cloud: ci,
        tx: dst.x,
        ty: dst.y,
        cloudColor: dst.color,
        // stagger: letters further right leave a touch later, plus a little randomness
        delay: (src.x / word.W) * 0.18 + rng() * 0.14,
        // outward "pop" direction for the burst
        bx: Math.cos(ang),
        by: Math.sin(ang) - 0.4,
        phase: rng() * Math.PI * 2,
      };
    });
    k += n;
  });
  return { pixels, clouds, W: word.W, H: word.H };
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
let data = null;
let ctx = null;
let raf = 0;
let visible = false;
let reduced = false;
let start = 0;
let ro = null;
let io = null;
let mq = null;
let narrow = false;
let burstNow = 0; // smoothed burst value
// view: px per grid cell, sky size in cells, word offset in cells
const view = { s: 1, skyW: 0, skyH: 0, ox: 0, oy: 0 };
const ptr = { active: false, gx: -9999, gy: -9999, vx: 0, vy: 0, nx: 0, ny: 0, tiltX: 0, tiltY: 0 };

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function build() {
  const box = containerRef.value;
  narrow = box ? box.clientWidth / Math.max(1, box.clientHeight) < 0.75 : false;
  data = generate(props.text, narrow);
  resize();
}

function resize() {
  const canvas = canvasRef.value;
  const box = containerRef.value;
  if (!canvas || !box || !data) return;
  const nowNarrow = box.clientWidth / Math.max(1, box.clientHeight) < 0.75;
  if (nowNarrow !== narrow) {
    build();
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // chunky pixels: no need for full retina density
  const w = Math.max(1, box.clientWidth);
  const h = Math.max(1, box.clientHeight);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  view.s = (w * props.wordWidth) / data.W; // css px per cell
  view.skyW = w / view.s;
  view.skyH = h / view.s;
  view.ox = (view.skyW - data.W) / 2;
  view.oy = view.skyH * props.wordY - data.H / 2;
  if (!raf) drawStatic();
}

function draw() {
  const canvas = canvasRef.value;
  if (!canvas || !ctx || !data) return;
  const k = (canvas.width / Math.max(1, view.skyW)); // device px per cell
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const size = Math.ceil(k) + 0.35; // tiny overlap hides seams
  for (const p of data.pixels) {
    ctx.fillStyle = PALETTE[p.color ?? p.homeColor];
    ctx.fillRect(p.x * k, p.y * k, size, size);
  }
}

/** Still name (reduced motion, or before animating). */
function drawStatic() {
  if (!data) return;
  for (const p of data.pixels) {
    p.x = view.ox + p.hx;
    p.y = view.oy + p.hy;
    p.color = p.homeColor;
  }
  draw();
}

function frame(now) {
  raf = 0;
  if (!data || !visible || reduced) return;
  const canvas = canvasRef.value;
  const t = (now - start) * 0.001;
  const hs = props.hoverStrength;
  // smooth the scroll value so fast scrolling still looks fluid
  burstNow += (clamp01(props.burst) - burstNow) * 0.12;
  const B = burstNow;

  ptr.tiltX += ((ptr.active ? -ptr.ny * 7 * hs : 0) - ptr.tiltX) * 0.08;
  ptr.tiltY += ((ptr.active ? ptr.nx * 9 * hs : 0) - ptr.tiltY) * 0.08;
  canvas.style.transform = `perspective(1400px) rotateX(${ptr.tiltX.toFixed(2)}deg) rotateY(${ptr.tiltY.toFixed(2)}deg)`;
  ptr.vx *= 0.84;
  ptr.vy *= 0.84;

  const radius = 19 * (0.7 + 0.3 * hs);
  const r2 = radius * radius;
  const clouds = data.clouds;

  for (const p of data.pixels) {
    // this pixel's own progress (staggered), eased
    const local = easeInOut(clamp01((B - p.delay) / 0.68));
    const homeX = view.ox + p.hx;
    const homeY = view.oy + p.hy;
    const c = clouds[p.cloud];
    // clouds drift slowly once formed
    const driftX = Math.sin(t * 0.25 + c.phase) * 6;
    const driftY = Math.cos(t * 0.33 + c.phase) * 1.5;
    const [bandTop, bandBottom] = props.cloudBand;
    const cloudX = c.x * view.skyW + p.tx + driftX;
    const cloudY = (bandTop + (bandBottom - bandTop) * c.y) * view.skyH + p.ty + driftY;

    // idle motion of the name
    let ix = 0;
    let iy = 0;
    if (p.layer === 1) iy = Math.sin(t * 1.45 + p.letter * 0.65) * 0.55;
    else if (p.layer === 2) {
      ix = Math.sin(t * 0.65 + p.phase) * 1.4;
      iy = Math.cos(t * 0.9 + p.phase) * 0.65;
    } else ix = Math.sin(t * 0.8 + p.hx * 0.05) * 0.45;

    // burst: a pop outward that peaks mid-flight, then settles into the cloud
    const pop = Math.sin(Math.PI * local) * 22;
    const depthK = p.layer === 2 ? -2.2 : p.layer === 3 ? 2.4 : 0.8;
    const tx = homeX + (cloudX - homeX) * local + ix * (1 - local) + p.bx * pop + ptr.tiltY * 0.16 * depthK;
    const ty = homeY + (cloudY - homeY) * local + iy * (1 - local) + p.by * pop - ptr.tiltX * 0.14 * depthK;

    if (ptr.active && hs > 0) {
      const dx = p.x - ptr.gx;
      const dy = p.y - ptr.gy;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2 && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const fall = 1 - d / radius;
        const force = fall * fall * 1.75 * hs;
        p.vx += (dx / d) * force + ptr.vx * fall * 0.26 * hs;
        p.vy += (dy / d) * force + ptr.vy * fall * 0.26 * hs;
      }
    }
    p.vx = (p.vx + (tx - p.x) * 0.09) * 0.8;
    p.vy = (p.vy + (ty - p.y) * 0.09) * 0.8;
    p.x += p.vx;
    p.y += p.vy;
    p.color = Math.round(p.homeColor + (p.cloudColor - p.homeColor) * local);
  }
  draw();
  raf = requestAnimationFrame(frame);
}

function play() {
  if (!raf && visible && !reduced && data) raf = requestAnimationFrame(frame);
}

function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function onMove(clientX, clientY) {
  const canvas = canvasRef.value;
  if (!canvas || !data || reduced) return;
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const rx = (clientX - r.left) / r.width;
  const ry = (clientY - r.top) / r.height;
  const gx = rx * view.skyW;
  const gy = ry * view.skyH;
  ptr.vx = ptr.active ? Math.max(-12, Math.min(12, gx - ptr.gx)) : 0;
  ptr.vy = ptr.active ? Math.max(-12, Math.min(12, gy - ptr.gy)) : 0;
  ptr.gx = gx;
  ptr.gy = gy;
  ptr.nx = (rx - 0.5) * 2;
  ptr.ny = (ry - 0.5) * 2;
  ptr.active = true;
}

function onTouch(e) {
  if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
}

function onLeave() {
  Object.assign(ptr, { active: false, nx: 0, ny: 0, vx: 0, vy: 0 });
}

function onMotionPref() {
  reduced = mq.matches;
  if (reduced) {
    stop();
    if (canvasRef.value) canvasRef.value.style.transform = '';
    drawStatic();
  } else play();
}

onMounted(() => {
  ctx = canvasRef.value.getContext('2d');
  start = performance.now();
  mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduced = mq.matches;
  mq.addEventListener('change', onMotionPref);
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    build();
    burstNow = clamp01(props.burst);
    drawStatic();
    play();
  });
  ro = new ResizeObserver(resize);
  ro.observe(containerRef.value);
  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play();
    else stop();
  });
  io.observe(containerRef.value);
});

watch(() => props.text, () => {
  build();
  play();
});
watch(() => [props.wordWidth, props.wordY], resize);

onBeforeUnmount(() => {
  stop();
  ro?.disconnect();
  io?.disconnect();
  mq?.removeEventListener('change', onMotionPref);
});
</script>

<style scoped>
.cloud-wordmark {
  position: relative;
  width: 100%;
  height: 100%;
  user-select: none;
  touch-action: pan-y;
}

.cloud-wordmark__canvas {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  will-change: transform;
}
</style>
