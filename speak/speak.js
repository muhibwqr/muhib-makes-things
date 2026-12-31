import { paintClip } from "/clip-canvas.js";

// phones: the sidebar is a top bar, so the bio and links move to the end of the page (same as the homepage)
const side = document.querySelector(".side");
const foot = document.querySelector(".m-foot");
const phone = matchMedia("(max-width: 860px)");
const parts = [".bio", ".side-foot", ".birds"].map((s) => document.querySelector(s));
const placeFoot = () => {
  (phone.matches ? foot : side).append(...parts);
  foot.hidden = !phone.matches;
};
phone.addEventListener("change", placeFoot);
placeFoot();

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wall = document.querySelector(".wall");
const hold = wall.querySelector(".hold");
let held = still;

// a second copy of each row makes the loop seamless
if (!still) {
  wall.querySelectorAll(".track").forEach((track) => {
    [...track.children].forEach((li) => {
      const twin = li.cloneNode(true);
      twin.setAttribute("aria-hidden", "true");
      track.append(twin);
    });
  });
}

// only clips that are on screen play
const onScreen = new Set();
const sync = (v) => {
  if (!held && onScreen.has(v)) v.play().catch(() => {});
  else v.pause();
};
const clips = [...wall.querySelectorAll("video")];
const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
  onScreen[isIntersecting ? "add" : "delete"](target);
  sync(target);
}));
clips.forEach((v) => { v.muted = true; paintClip(v); seen.observe(v); });

// load each tile before it rolls in. The row clips its tiles, so the row itself must be the
// observer's root: a margin on the page would never reach the tiles waiting past its edges
wall.querySelectorAll(".row-roll").forEach((row) => {
  const ahead = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    if (target.tagName === "VIDEO") target.preload = "auto";
    else target.loading = "eager";
    ahead.unobserve(target);
  }), { root: row, rootMargin: "0px 700px" });
  row.querySelectorAll("img, video").forEach((m) => ahead.observe(m));
});

hold.addEventListener("click", () => {
  held = !held;
  wall.classList.toggle("held", held);
  hold.setAttribute("aria-pressed", String(held));
  hold.textContent = held ? "Play" : "Pause";
  clips.forEach(sync);
});

// the rows keep rolling under the pointer, so keep checking which tile is beneath it
let point = null;
let lit = null;
let frame = 0;
let looked = 0;
const light = (li) => {
  if (li === lit) return;
  lit?.classList.remove("on");
  li?.classList.add("on");
  lit = li;
  wall.classList.toggle("lit", !!li);
};
const track = (now) => {
  frame = point ? requestAnimationFrame(track) : 0;
  if (now - looked < 60) return;
  looked = now;
  const li = point && document.elementFromPoint(...point)?.closest(".track li");
  // crossing a gap keeps the last tile lit, so the wall doesn't flicker
  if (li || !point) light(li);
};
const leave = () => { point = null; light(null); };
wall.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  if (!e.target.closest(".row-roll")) {
    if (e.target.closest(".hold")) leave();
    return;
  }
  point = [e.clientX, e.clientY];
  if (!frame) frame = requestAnimationFrame(track);
});
wall.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse") light(e.target.closest(".track li"));
});
wall.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") leave(); });

// scrolling gives the rows a push, then they settle back to their usual pace
const rolls = [...wall.querySelectorAll(".track")].flatMap((t) => t.getAnimations());
let push = 0;
let last = null;
let settling = 0;
const settle = () => {
  push *= 0.94;
  if (push < 0.02) push = 0;
  rolls.forEach((a) => { a.playbackRate = 1 + push; });
  settling = push ? requestAnimationFrame(settle) : 0;
};
if (!still) document.addEventListener("scroll", (e) => {
  const top = e.target === document ? scrollY : e.target.scrollTop;
  if (last !== null) push = Math.min(5, push + Math.abs(top - last) / 60);
  last = top;
  if (!settling) settling = requestAnimationFrame(settle);
}, { capture: true, passive: true });

const text = (id) => document.getElementById(id).textContent.trim();
const brief = () => [
  "Muhib Waqar",
  "Cofounder of UmmahHacks and Pillars Network",
  "",
  "SHORT BIO", text("bio-short"),
  "",
  "FULL BIO", text("bio-full"),
  "",
  "TALKS", ...[...document.querySelectorAll(".grp + .talks h4")].map((h) => `- ${h.textContent}`),
  "",
  "PHOTO", "https://muhibwaqar.com/speak/muhib-waqar.jpg",
  "",
  "CONTACT", "muhib.waqar@uwaterloo.ca", "https://muhibwaqar.com/speak",
].join("\n");

document.querySelectorAll("[data-copy]").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    const id = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(id === "brief" ? brief() : text(id));
      btn.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(document.getElementById(id === "brief" ? "bio-full" : id));
      btn.textContent = "Selected, now copy it";
    }
    setTimeout(() => { btn.textContent = label; }, 2000);
  });
});
