import { DIAGRAMS } from "./diagrams.js";

const WRITING = [
  { slug: "long-horizon-harnesses", title: "how to create long horizon harnesses", when: "nov 2026", href: "/writing/long-horizon-harnesses.html", media: "/photos/goldfish.mp4" },
  { slug: "first-year-at-waterloo", title: "my first year at waterloo, ummahhacks", when: "oct 2026", href: "/writing/first-year-at-waterloo.html", media: "/events/ummahhacks/recap.mp4" },
  { slug: "zown", title: "applied ai engineering, zown", when: "sep 2026", href: "/writing/zown.html", media: "/zown-rent-rewards.mp4" },
  { slug: "backpropagation", title: "backpropagation, ambition, and injustice", when: "aug 2026", href: "/writing/backpropagation-ambition-and-injustice.html" },
  { slug: "attention", title: "attention is all you need", note: "interactive", when: "jun 2026", href: "/writing/attention/", media: "/spider-web.mp4" },
];
const PROJECTS = [
  { slug: "long-horizon-harnesses", title: "long horizon harnesses", when: "nov 2026", href: "/writing/long-horizon-harnesses.html", art: "harness" },
  { slug: "gpt2-latex", title: "gpt-2 in latex", when: "nov 2026", href: "/writing/gpt2-latex.html", art: "gpt2" },
  { slug: "zown", title: "zown", note: "applied ai", when: "sep 2026", href: "/writing/zown.html", art: "zown" },
  { slug: "imit8", title: "imit8", when: "sep 2026", href: "https://github.com/muhibwqr/imit8", art: "imit8" },
  { slug: "incinerator", title: "incinerator", when: "may 2026", href: "/work/incinerator/", art: "incinerator" },
  { slug: "duaos", title: "duaos", when: "mar 2026", href: "/work/duaos/", art: "duaos" },
  { slug: "goosetype", title: "goosetype", when: "jan 2026", href: "/work/goosetype/", art: "goosetype" },
  { slug: "scrollify", title: "scrollify", when: "dec 2025", href: "/work/scrollify/", art: "scrollify" },
  { slug: "triageo", title: "triageo", when: "sep 2025", href: "/work/triageo/", art: "triageo" },
];
const LISTS = { writing: WRITING, projects: PROJECTS };
const isExternal = (href) => !href.startsWith("/");

const sections = [...document.querySelectorAll("main section")];
const branches = [...document.querySelectorAll(".branch")];
const title = document.getElementById("title");
const frame = document.getElementById("reader-frame");
const full = document.getElementById("reader-full");
const crumb = document.getElementById("crumb");

const linkAttrs = (tab, it) => isExternal(it.href)
  ? `href="${it.href}" target="_blank" rel="noopener"`
  : `href="#${tab}/${it.slug}"`;

for (const [tab, list] of Object.entries(LISTS)) {
  document.querySelector(`section[data-tab="${tab}"] .rows`).innerHTML = list.map((it) => `
    <li data-slug="${it.slug}"${it.media ? ` data-media="${it.media}"` : ""}${it.art ? ` data-art="${it.art}"` : ""}>
      <div class="row"><a ${linkAttrs(tab, it)}>${it.title}${it.note ? `<span class="note">${it.note}</span>` : ""}</a><span class="when">${it.when}</span></div>
    </li>`).join("");
  document.querySelector(`.branch[data-tab="${tab}"] .kids`).innerHTML = list.map((it) =>
    `<li><a data-slug="${it.slug}" ${linkAttrs(tab, it)}>${it.title}</a></li>`).join("");
}

// hash is "#tab" or "#tab/slug"
const route = () => {
  const [tab, slug] = location.hash.slice(1).split("/");
  if (!LISTS[tab]) return { tab: "home" };
  return { tab, item: LISTS[tab].find((it) => it.slug === slug && !isExternal(it.href)) };
};

const show = () => {
  const { tab, item } = route();
  sections.forEach((s) => {
    const on = s.dataset.tab === tab;
    s.classList.toggle("here", on);
    if (on) title.textContent = s.dataset.title;
  });
  branches.forEach((b) => b.classList.toggle("here", b.dataset.tab === tab));
  document.querySelectorAll(".kids a").forEach((a) => a.classList.toggle("open", !!item && a.closest(".branch").dataset.tab === tab && a.dataset.slug === item.slug));
  document.body.classList.toggle("reading", !!item);
  if (!item) return;
  crumb.innerHTML = `${tab} / <b>${item.title}</b>`;
  full.href = item.href;
  if (frame.dataset.page !== item.href) {
    frame.dataset.page = item.href;
    frame.src = item.href;
  }
};
addEventListener("hashchange", show);

// pages in the reader drop the site-wide dark test and their own nav
frame.addEventListener("load", () => {
  const doc = frame.contentDocument;
  if (!doc) return;
  doc.querySelectorAll("style").forEach((st) => st.textContent.includes("site-wide background test") && st.remove());
  const st = doc.createElement("style");
  st.textContent = "header.masthead,body>nav,.wfmt-top{display:none!important}";
  doc.head.appendChild(st);
});

const closeReader = () => { location.hash = route().tab; };
document.getElementById("reader-close").addEventListener("click", (e) => { e.preventDefault(); closeReader(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && route().item) closeReader(); });

// one stage above the list: idle ascii drift, or the hovered row as gold pixels / an ascii diagram
const cv = document.createElement("canvas");
const ctx = cv.getContext("2d");
const sc = document.createElement("canvas");
const sx = sc.getContext("2d", { willReadFrequently: true });
const vid = document.getElementById("pix-video");
const img = new Image();
const CELL = 5, DOT = 3.8;
let mode = "idle", hovered = null, box = null, raf = 0, started = 0, diagram = null, src = null;

const fit = () => {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (!r.width) return;
  cv.width = r.width * dpr;
  cv.height = r.height * dpr;
  sc.width = Math.ceil(r.width / CELL);
  sc.height = Math.ceil(r.height / CELL);
  box = { w: r.width, h: r.height, dpr };
};

const sampleLuma = (cols, rows) => {
  const vw = src.videoWidth || src.naturalWidth, vh = src.videoHeight || src.naturalHeight;
  const k = Math.max(cols / vw, rows / vh), cw = cols / k, ch = rows / k;
  sx.drawImage(src, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, cols, rows);
  const px = sx.getImageData(0, 0, cols, rows).data;
  const L = new Float32Array(cols * rows);
  let lo = 1, hi = 0;
  for (let i = 0; i < L.length; i++) {
    const v = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    L[i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  return L.map((v) => Math.pow(Math.max(0, (v - lo) / Math.max(hi - lo, 1e-3)), 1.6));
};

const drawPixels = () => {
  const { w, h } = box, cols = sc.width, rows = sc.height;
  ctx.fillStyle = "#1e1e20";
  ctx.fillRect(0, 0, w, h);
  const ready = src === vid ? vid.readyState >= 2 : img.complete && img.naturalWidth;
  const A = ready ? sampleLuma(cols, rows) : null;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(c * CELL, r * CELL, DOT, DOT);
    if (!A) continue;
    const a = A[r * cols + c];
    ctx.fillStyle = `rgba(255,${(150 + 70 * a) | 0},${(40 + 60 * a * a) | 0},${(a * 0.98).toFixed(3)})`;
    ctx.fillRect(c * CELL, r * CELL, DOT, DOT);
  }
};

const MONO = 'ui-monospace, Menlo, "DejaVu Sans Mono", monospace';
const FLOW = /[─│▶◀▼▲┌┐└┘├┤┬┴┼]/;
const NOISE = ".:-=+*#";
const noiseAt = (x, y) => ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;

const clear = () => {
  ctx.fillStyle = "#faf9f5";
  ctx.fillRect(0, 0, box.w, box.h);
};

const drawDiagram = (t) => {
  const { w, h } = box, { cells, cols, rows, accent } = diagram;
  clear();
  const fs = Math.min(11.5, (w - 40) / (cols * 0.6), (h - 28) / (rows * 1.35));
  ctx.font = `${fs}px ${MONO}`;
  ctx.textBaseline = "top";
  const cw = fs * 0.6, lh = fs * 1.35;
  const x0 = (w - cols * cw) / 2, y0 = (h - rows * lh) / 2;
  for (const { x, y, ch, hot } of cells) {
    const reveal = x * 9 + y * 14 + noiseAt(x, y) * 260;
    if (t < reveal - 160) continue;
    let glyph = ch, color = hot ? accent : "#2b2a27";
    if (t < reveal) {
      glyph = NOISE[(Math.random() * NOISE.length) | 0];
      color = "#c4c0b6";
    } else if (FLOW.test(ch)) {
      const wave = (((x + y * 2 - t / 45) % 30) + 30) % 30;
      color = wave < 3 ? accent : "#8f8b82";
    }
    ctx.fillStyle = color;
    ctx.fillText(glyph, x0 + x * cw, y0 + y * lh);
  }
};

// resting state: a slowly turning ascii infinity, shaded like a tube
const RAMP = ".,-:;=+*";
const SEG = 360, RING = 22, TUBE = 0.17;
const lemniscate = (t) => {
  const d = 1 + Math.sin(t) ** 2;
  return [Math.cos(t) / d, (Math.sin(t) * Math.cos(t)) / d, 0.22 * Math.sin(t)];
};
const TUBE_PTS = (() => {
  const pts = [];
  for (let i = 0; i < SEG; i++) {
    const t = (i / SEG) * Math.PI * 2;
    const c = lemniscate(t), n = lemniscate(t + 0.01);
    const T = c.map((v, k) => n[k] - v), tl = Math.hypot(...T);
    T.forEach((_, k) => { T[k] /= tl; });
    let N = [T[1], -T[0], 0];
    const nl = Math.hypot(...N) || 1;
    N = N.map((v) => v / nl);
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
    for (let j = 0; j < RING; j++) {
      const v = (j / RING) * Math.PI * 2, cv_ = Math.cos(v), sv = Math.sin(v);
      const nrm = [0, 1, 2].map((k) => cv_ * N[k] + sv * B[k]);
      pts.push([...c.map((x, k) => x + TUBE * nrm[k]), ...nrm]);
    }
  }
  return pts;
})();

const drawIdle = (t) => {
  const { w, h } = box, fs = 9, cw = fs * 0.6, lh = fs * 1.2;
  clear();
  ctx.font = `${fs}px ${MONO}`;
  ctx.textBaseline = "top";
  const cols = Math.floor(w / cw), rows = Math.floor(h / lh);
  const zbuf = new Float32Array(cols * rows).fill(-1e9), lum = new Float32Array(cols * rows);
  const a = t / 4200, ca = Math.cos(a), sa = Math.sin(a), tilt = 0.28, ct = Math.cos(tilt), st = Math.sin(tilt);
  const scale = Math.min(w * 0.27, h * 0.6);
  for (const [x, y, z, nx, ny, nz] of TUBE_PTS) {
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    const nx1 = nx * ca + nz * sa, nz1 = -nx * sa + nz * ca;
    const ny2 = ny * ct - nz1 * st, nz2 = ny * st + nz1 * ct;
    const c = Math.round(cols / 2 + (x1 * scale) / cw), r = Math.round(rows / 2 - (y2 * scale) / lh);
    if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
    const i = r * cols + c;
    if (z2 <= zbuf[i]) continue;
    zbuf[i] = z2;
    lum[i] = Math.max(0, nx1 * -0.35 + ny2 * 0.55 + nz2 * 0.75);
  }
  for (let i = 0; i < lum.length; i++) {
    if (zbuf[i] === -1e9) continue;
    const L = lum[i];
    ctx.fillStyle = `rgba(70,66,60,${(0.14 + 0.5 * L).toFixed(3)})`;
    ctx.fillText(RAMP[Math.min(RAMP.length - 1, (L * RAMP.length) | 0)], (i % cols) * cw, ((i / cols) | 0) * lh);
  }
};

const frameLoop = (now) => {
  raf = 0;
  if (!box || !cv.isConnected || document.body.classList.contains("reading")) return;
  ctx.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
  if (mode === "art") drawDiagram(now - started);
  else if (mode === "px") drawPixels();
  else drawIdle(now);
  raf = requestAnimationFrame(frameLoop);
};
const run = () => { if (!raf) raf = requestAnimationFrame(frameLoop); };

let swapTimer = 0;
const setMode = (li) => {
  if (hovered === li) return;
  hovered = li;
  const stage = cv.parentElement;
  if (!stage) return;
  stage.classList.add("swap");
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    vid.pause();
    diagram = li?.dataset.art ? DIAGRAMS[li.dataset.art] : null;
    mode = diagram ? "art" : li?.dataset.media ? "px" : "idle";
    if (mode === "px" && /\.(mp4|m4v)$/.test(li.dataset.media)) {
      if (!vid.src.endsWith(li.dataset.media)) vid.src = li.dataset.media;
      vid.play().catch(() => {});
      src = vid;
    } else if (mode === "px") {
      if (!img.src.endsWith(li.dataset.media)) img.src = li.dataset.media;
      src = img;
    }
    started = performance.now();
    stage.classList.remove("swap");
  }, 160);
};

const mountStage = () => {
  const stage = document.querySelector("section.here .stage");
  if (!stage) return;
  if (cv.parentElement !== stage) stage.appendChild(cv);
  hovered = undefined;
  setMode(null);
  fit();
  run();
};
addEventListener("resize", () => { fit(); run(); });

// small hover intent so a pointer passing over rows doesn't flicker the stage
let timer = 0;
const later = (fn) => { clearTimeout(timer); timer = setTimeout(fn, 90); };
document.querySelectorAll(".rows").forEach((list) => {
  list.querySelectorAll("li").forEach((li) => li.addEventListener("mouseenter", () => {
    list.querySelectorAll("li").forEach((x) => x.classList.toggle("on", x === li));
    later(() => setMode(li));
  }));
  list.addEventListener("mouseleave", () => {
    list.querySelectorAll("li").forEach((x) => x.classList.remove("on"));
    later(() => setMode(null));
  });
});

addEventListener("hashchange", mountStage);
show();
mountStage();
