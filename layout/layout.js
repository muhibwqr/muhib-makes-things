import { paintClip } from "/clip-canvas.js";

const WRITING = [
  { slug: "long-horizon-harnesses", title: "how to create long horizon harnesses", when: "nov 2026", href: "/writing/long-horizon-harnesses.html" },
  { slug: "first-year-at-waterloo", title: "my first year at waterloo, ummahhacks", when: "oct 2026", href: "/writing/first-year-at-waterloo.html" },
  { slug: "zown", title: "applied ai engineering, zown", when: "sep 2026", href: "/writing/zown.html" },
  { slug: "backpropagation", title: "backpropagation, ambition, and injustice", when: "aug 2026", href: "/writing/backpropagation-ambition-and-injustice.html" },
  { slug: "attention-is-all-you-need", title: "attention is all you need", note: "interactive", when: "jun 2026", href: "/writing/attention/" },
];
const PROJECTS = [
  { slug: "long-horizon-harnesses", media: "/photos/goldfish.mp4", fish: true, title: "long horizon harnesses", when: "nov 2026", href: "/writing/long-horizon-harnesses.html", desc: "keeping an agent's promise true for months" },
  { slug: "gpt2-latex", media: "/loops/compiles.mp4", poster: "/loops/compiles.jpg", title: "gpt-2 in latex", when: "nov 2026", href: "/writing/gpt2-latex.html", desc: "all 124M parameters running inside pdflatex. every compile writes one more word" },
  { slug: "zown", media: "/loops/zoro.mp4", poster: "/loops/zoro.jpg", title: "zown", when: "september 2026", href: "/writing/zown.html", desc: "engineer #5 on the team" },
  { slug: "imit8", media: "/loops/imit8.mp4", poster: "/loops/imit8.jpg", title: "imit8", when: "sep 2026", href: "https://github.com/muhibwqr/imit8", desc: "a jev based computer use tool that reacts based on habits in your routine" },
  { slug: "duaos", media: "/duaos-banner.jpg", title: "duaos", when: "march 2026", href: "https://duaos.com", desc: "match an intention to scripture by meaning, not keywords." },
  { slug: "goosetype", media: "/goosetype-demo.m4v", poster: "/loops/goosetype.jpg", title: "goosetype", when: "jan 2026", href: "/layout/reel.html?p=goosetype", desc: "university typing leaderboards" },
  { slug: "triageo", title: "triageo", when: "sep 2025", href: "https://github.com/muhibwqr/triageo", desc: "slack based security bot that analyzes siem tools for incidents you can address" },
  { slug: "scrollify", title: "scrollify", when: "dec 2025", href: "/layout/reel.html?p=scrollify", desc: "a swift ui that makes sure you doomscroll" },
  { slug: "incinerator", title: "incinerator", when: "may 2026", href: "https://github.com/muhibwqr/incinerator", desc: "scan, rank the junk, and drag it into a floating oven." },
];
const LISTS = { writing: WRITING, projects: PROJECTS };

const EVENTS = [
  { name: "ummahhacks 26", when: "jan 24", url: "https://luma.com/otrho3gh", poster: "/events/ummahhacks.webp", recap: "/events/thumbs/ummahhacks-community.mp4", focus: "50% 0%" },
  { name: "using ai without losing direction", when: "may 21", url: "https://luma.com/o0przvpl", poster: "/events/using-ai.webp", recap: "/events/thumbs/using-ai-community.mp4" },
  { name: "maghrib & majlis", when: "jun 2", url: "https://luma.com/ogrdj5uw", poster: "/events/maghrib-majlis.webp", recap: "/events/thumbs/maghrib-majlis-group.jpg" },
  { name: "how to build a personal brand with intention & impact", when: "jul 4", url: "https://luma.com/qdbafeld", poster: "/events/personal-brand.webp", recap: "/events/thumbs/personal-brand-community.jpg" },
  { name: "brothers' charity basketball run", when: "jul 16", url: "https://luma.com/nc129qcx", poster: "/events/charity-basketball.webp" },
  { name: "how can muslims build the systems society needs?", when: "aug 5", url: "https://luma.com/jgfwskfl", poster: "/events/systems-society.webp" },
  { name: "reframing your perception of time", when: "sep 8", url: "https://luma.com/lg8m6jdc", poster: "/events/reframing-time.webp" },
];
const isExternal = (href) => !href.startsWith("/");

const sections = [...document.querySelectorAll("main section")];
const branches = [...document.querySelectorAll(".branch")];
const frame = document.getElementById("reader-frame");
const hereMark = document.querySelector(".here-mark");
let markLayout = "";

// the underline glides between tabs, but snaps when the bar itself changes shape (reading, resize)
const placeHereMark = (forceSnap) => {
  const link = document.querySelector(".branch.here > a");
  hereMark.style.opacity = link ? 1 : 0;
  if (!link) return void (markLayout = "");
  const layout = document.body.classList.contains("reading") ? "bar" : "side";
  const snap = forceSnap || layout !== markLayout;
  markLayout = layout;
  const box = link.getBoundingClientRect();
  const dir = link.closest(".dir").getBoundingClientRect();
  hereMark.classList.toggle("snap", snap);
  hereMark.style.transform = `translate(${box.left - dir.left}px, ${box.bottom - dir.top + 2}px) scaleX(${box.width})`;
  if (!snap) return;
  void hereMark.offsetWidth;
  hereMark.classList.remove("snap");
};
addEventListener("resize", () => placeHereMark(true));
document.fonts.ready.then(() => placeHereMark(true));

const linkAttrs = (tab, it) => isExternal(it.href)
  ? `href="${it.href}" target="_blank" rel="noopener"`
  : `href="/${tab}/${it.slug}"`;

const isVideo = (src) => /\.(mp4|m4v)$/.test(src);
const media = (it) => it.fish
  ? `<canvas class="fish" role="img" aria-label="goldfish swimming, drawn as gold pixels"></canvas><video class="fish-src" src="${it.media}" muted loop playsinline preload="none" aria-hidden="true"></video>`
  : isVideo(it.media)
    ? `<video class="clip" src="${it.media}" data-poster="${it.poster}" muted loop playsinline preload="none"></video>`
    : `<img src="${it.media}" alt="" loading="lazy" decoding="async" />`;
const card = (tab, it, i) => `
    <li data-slug="${it.slug}" style="--i:${i}">
      <a class="win" ${linkAttrs(tab, it)}>
        ${media(it)}
        <span class="glass"><span class="txt"><span class="t">${it.title}</span><span class="cap">${it.desc}</span><span class="when">${it.when}</span></span>${it.href.startsWith("/writing/") ? `<span class="pill">writeup →</span>` : ""}</span>
      </a>
      ${isVideo(it.media) && !it.fish ? `<div class="ctrls"><button type="button" data-act="pause">pause</button><button type="button" data-act="mute">unmute</button></div>` : ""}
    </li>`;

for (const [tab, list] of Object.entries(LISTS)) {
  document.querySelector(`section[data-tab="${tab}"] .rows`).innerHTML = list.map((it, i) => it.media ? card(tab, it, i) : `
    <li data-slug="${it.slug}" style="--i:${i}"${tab === "projects" ? ` class="rowish"` : ""}>
      <div class="row"><a ${linkAttrs(tab, it)}>${tab === "projects" ? `<span class="t">${it.title}</span>` : it.title}${it.note ? `<span class="note">${it.note}</span>` : ""}${it.desc ? `<span class="desc">${it.desc}</span>` : ""}</a><span class="when">${it.when}</span></div>
    </li>`).join("");
  document.querySelector(`.branch[data-tab="${tab}"] .kids`).innerHTML = list.map((it) =>
    `<li><a data-slug="${it.slug}" ${linkAttrs(tab, it)}>${it.title}</a></li>`).join("");
}

// events with footage get a card of one moment from the day; the rest are text rows
document.querySelector('section[data-tab="community"] .cards').innerHTML = EVENTS.map((e, i) => !e.recap ? `
    <li style="--i:${i}" class="rowish">
      <div class="row"><a href="${e.url}" target="_blank" rel="noopener"><span class="t">${e.name}</span></a><span class="when">${e.when}</span></div>
    </li>` : `
    <li style="--i:${i}">
      <a class="evl" href="${e.url}" target="_blank" rel="noopener" aria-label="${e.name} on luma">
        <span class="win ev">${isVideo(e.recap) ? `<video class="clip" src="${e.recap}"${e.focus ? ` style="object-position:${e.focus};transform-origin:${e.focus}"` : ""} muted loop playsinline preload="none"></video>` : `<img src="${e.recap}" alt="" loading="lazy" decoding="async" />`}</span>
        <span class="ecap"><span class="t">${e.name}</span><span class="when">${e.when}</span></span>
      </a>
    </li>`).join("") + `
    <li class="rowish"><div class="row"><a href="https://luma.com/user/muhibwqr" target="_blank" rel="noopener"><span class="t">many more ↗</span></a></div></li>`;

// card clips load and play only while their card is on screen; hidden tabs and the open reader cost nothing
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clips = [...document.querySelectorAll("video.clip")];
const clipsSeen = new Set();
const syncClip = (v) => {
  const seen = clipsSeen.has(v) && !document.body.classList.contains("reading");
  if (seen && v.dataset.poster && !v.poster) v.poster = v.dataset.poster;
  if (seen && calm && v.preload === "none") v.preload = "auto";
  if (seen && !calm && !v.dataset.userPaused) v.play().catch(() => {});
  else if (!seen || v.dataset.userPaused) v.pause();
};
const clipWatch = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
  clipsSeen[isIntersecting ? "add" : "delete"](target);
  syncClip(target);
}));
clips.forEach((v) => { v.muted = true; paintClip(v); clipWatch.observe(v); });

// path is "/tab" or "/tab/slug"
const route = () => {
  const [tab, slug] = location.pathname.split("/").filter(Boolean);
  if (tab === "community") return { tab };
  if (!LISTS[tab]) return { tab: "home" };
  return { tab, item: LISTS[tab].find((it) => it.slug === slug && !isExternal(it.href)) };
};

const show = () => {
  const { tab, item } = route();
  sections.forEach((s) => s.classList.toggle("here", s.dataset.tab === tab));
  branches.forEach((b) => b.classList.toggle("here", b.dataset.tab === tab));
  document.querySelectorAll(".kids a").forEach((a) => a.classList.toggle("open", !!item && a.closest(".branch").dataset.tab === tab && a.dataset.slug === item.slug));
  document.body.classList.toggle("reading", !!item);
  document.body.dataset.tab = tab;
  clips.forEach(syncClip);
  placeHereMark();
  if (!item) return;
  if (frame.dataset.page !== item.href) {
    frame.dataset.page = item.href;
    frame.src = item.href;
  }
};
// a piece loads before the page changes, so the switch is one fade instead of a blank frame then a flash
const loadPiece = (href) => new Promise((resolve) => {
  if (frame.dataset.page === href) return resolve();
  frame.dataset.page = href;
  const done = () => { clearTimeout(timer); resolve(); };
  const timer = setTimeout(done, 1500);
  frame.addEventListener("load", done, { once: true });
  frame.src = href;
});
// old "#tab/slug" links move to the matching path
if (/^#(home|writing|projects|community)/.test(location.hash)) {
  history.replaceState(null, "", location.hash === "#home" ? "/" : `/${location.hash.slice(1)}`);
}
let navId = 0;
let lastTab = route().tab;
const VT_KINDS = ["vt-open", "vt-close", "vt-switch"];
// opening a piece grows it as a circle from the click; leaving shrinks it back; other pages fade in from a blur
const transitionKind = (item, tab) => {
  const reading = document.body.classList.contains("reading");
  if (item && !reading) return "vt-open";
  if (!item && reading) return "vt-close";
  return tab !== lastTab || item ? "vt-switch" : "";
};
addEventListener("pointerdown", (e) => {
  document.documentElement.style.setProperty("--vx", `${e.clientX}px`);
  document.documentElement.style.setProperty("--vy", `${e.clientY}px`);
}, true);
const replayRows = (tab) => {
  const section = sections.find((s) => s.dataset.tab === tab);
  if (!section || tab === lastTab) return;
  section.classList.remove("enter");
  void section.offsetWidth;
  section.classList.add("enter");
};
// a small soft beep on page and article changes; silent for reduced motion
let audio;
const beep = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  audio ||= new AudioContext();
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = "sine";
  osc.frequency.value = 880;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.05, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.1);
};

const navigate = async () => {
  const id = ++navId;
  const { tab, item } = route();
  if (item) await loadPiece(item.href);
  if (id !== navId) return;
  const kind = transitionKind(item, tab);
  if (kind) beep();
  const update = () => { show(); if (!item) replayRows(tab); lastTab = tab; };
  if (!document.startViewTransition || !kind) return update();
  const root = document.documentElement;
  root.classList.remove(...VT_KINDS);
  root.classList.add(kind);
  document.startViewTransition(update).finished.finally(() => root.classList.remove(kind));
};
const go = (path) => { history.pushState(null, "", path); navigate(); };
const isRoute = (a) => a.origin === location.origin && !a.target
  && /^\/((writing|projects|community)(\/[\w-]+)?)?\/?$/.test(a.pathname);
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !isRoute(a)) return;
  e.preventDefault();
  if (a.pathname.replace(/\/$/, "") !== location.pathname.replace(/\/$/, "")) go(a.pathname);
});
addEventListener("popstate", navigate);

// pieces keep their own design; only their links back to the old home go, and the bar takes their colour
const PIECE_CSS = `header.masthead,body>nav,.wfmt-index,.wfmt-home,footer>.cta,body>.bar .logo,body>.bar .back{display:none!important}
html,body{overflow-x:clip!important}body.maker .wfmt-side{top:40px!important}.wfmt-top,body>.bar{justify-content:flex-end!important}`;
const isDark = (rgb) => {
  const [r, g, b] = (rgb.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
};
const fitBar = () => {
  const doc = frame.contentDocument;
  if (!doc?.body) return;
  let bg = getComputedStyle(doc.body).backgroundColor;
  if (/rgba\(.*, 0\)|transparent/.test(bg)) bg = getComputedStyle(doc.documentElement).backgroundColor;
  if (/rgba\(.*, 0\)|transparent/.test(bg)) bg = "rgb(255, 255, 255)";
  document.body.style.setProperty("--bar-bg", bg);
  document.body.classList.toggle("dark-piece", isDark(bg));
};
frame.addEventListener("load", () => {
  const doc = frame.contentDocument;
  if (!doc) return;
  const st = doc.createElement("style");
  st.textContent = PIECE_CSS;
  doc.head.append(st);
  fitBar();
  new MutationObserver(fitBar).observe(doc.body, { attributes: true, attributeFilter: ["class"] });
  doc.body.addEventListener("transitionend", (e) => e.target === doc.body && fitBar());
});
const closeReader = () => go(route().tab === "home" ? "/" : `/${route().tab}`);
addEventListener("keydown", (e) => { if (e.key === "Escape" && route().item) closeReader(); });

// hovering a row fades the others
document.querySelectorAll(".rows").forEach((list) => {
  list.querySelectorAll("li").forEach((li) => li.addEventListener("mouseenter", () => {
    list.querySelectorAll("li").forEach((x) => x.classList.toggle("on", x === li));
  }));
  list.addEventListener("mouseleave", () => {
    list.querySelectorAll("li").forEach((x) => x.classList.remove("on"));
  });
});

document.querySelectorAll(".ctrls button").forEach((b) => b.addEventListener("click", () => {
  const v = b.closest("li").querySelector("video");
  if (b.dataset.act === "pause") { v.paused ? v.play().catch(() => {}) : v.pause(); v.dataset.userPaused = v.paused ? "1" : ""; b.textContent = v.paused ? "play" : "pause"; }
  else { v.muted = !v.muted; b.textContent = v.muted ? "unmute" : "mute"; }
}));

// the goldfish video drawn as a grid of gold pixels
const fishCanvas = document.querySelector(".win .fish"), fishVideo = document.querySelector(".win .fish-src");
if (fishCanvas && fishVideo) {
  const ctx = fishCanvas.getContext("2d"), sc = document.createElement("canvas"), sx = sc.getContext("2d", { willReadFrequently: true });
  const P = 6, C = 4.5;
  // redraw only when the video has a new frame (25 fps), not on every screen refresh
  const nextFrame = (f) => fishVideo.requestVideoFrameCallback ? fishVideo.requestVideoFrameCallback(f) : requestAnimationFrame(f);
  let cols = 0, rows = 0, dpr = 1, w = 0, h = 0, on = false, raf = 0;
  const size = () => {
    const r = fishCanvas.parentElement.getBoundingClientRect(); w = r.width; h = r.height;
    dpr = Math.min(devicePixelRatio || 1, 2); fishCanvas.width = w * dpr; fishCanvas.height = h * dpr;
    cols = Math.ceil(w / P); rows = Math.ceil(h / P); sc.width = cols; sc.height = rows;
  };
  const draw = () => {
    if (fishVideo.readyState >= 2 && cols) {
      const vw = fishVideo.videoWidth, vh = fishVideo.videoHeight, s = Math.max(cols / vw, rows / vh), cw = cols / s, ch = rows / s;
      sx.drawImage(fishVideo, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, cols, rows);
      const px = sx.getImageData(0, 0, cols, rows).data, L = new Float32Array(cols * rows); let lo = 1, hi = 0;
      for (let i = 0; i < L.length; i++) { const x = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255; L[i] = x; lo = Math.min(lo, x); hi = Math.max(hi, x); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#1e1e20"; ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const a = Math.pow(Math.max(0, (L[r * cols + c] - lo) / Math.max(hi - lo, 1e-3)), 1.6);
        ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fillRect(c * P, r * P, C, C);
        ctx.fillStyle = `rgba(255,${(150 + 70 * a) | 0},${(40 + 60 * a * a) | 0},${(a * 0.98).toFixed(3)})`; ctx.fillRect(c * P, r * P, C, C);
      }
    }
    raf = on ? nextFrame(draw) : 0;
  };
  new ResizeObserver(size).observe(fishCanvas.parentElement);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; on ? fishVideo.play().catch(() => {}) : fishVideo.pause(); if (on && !raf) raf = nextFrame(draw); }).observe(fishCanvas);
}

// phones: the sidebar is a top bar, so the bio and links move to the end of the page
const side = document.querySelector(".side");
const mFoot = document.querySelector(".m-foot");
const phone = matchMedia("(max-width: 860px)");
const placeFoot = () => {
  const parts = [document.querySelector(".bio"), document.querySelector(".side-foot"), document.querySelector(".birds")];
  (phone.matches ? mFoot : side).append(...parts);
  mFoot.hidden = !phone.matches;
};
phone.addEventListener("change", placeFoot);
placeFoot();

show();
