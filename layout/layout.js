const WRITING = [
  { slug: "long-horizon-harnesses", title: "how to create long horizon harnesses", when: "nov 2026", href: "/writing/long-horizon-harnesses.html" },
  { slug: "first-year-at-waterloo", title: "my first year at waterloo, ummahhacks", when: "oct 2026", href: "/writing/first-year-at-waterloo.html" },
  { slug: "zown", title: "applied ai engineering, zown", when: "sep 2026", href: "/writing/zown.html" },
  { slug: "backpropagation", title: "backpropagation, ambition, and injustice", when: "aug 2026", href: "/writing/backpropagation-ambition-and-injustice.html" },
  { slug: "attention", title: "attention is all you need", note: "interactive", when: "jun 2026", href: "/writing/attention/" },
];
const PROJECTS = [
  { slug: "gpt2-latex", title: "gpt-2 in latex", when: "nov 2026", href: "/writing/gpt2-latex.html", desc: "managed to get gpt-2 in a pdf compiler" },
  { slug: "zown", title: "zown", note: "applied ai", when: "sep 2026", href: "/writing/zown.html", desc: "zoro, a tasteful personal real estate agent who lives across apps, whatsapp, and text messages" },
  { slug: "imit8", title: "imit8", when: "sep 2026", href: "https://github.com/muhibwqr/imit8", desc: "a computer use agent using jev that i can use whenever and schedule tasks to take place on my computer" },
  { slug: "incinerator", title: "incinerator", when: "may 2026", href: "/work/incinerator/", desc: "a firepit where i could eliminate the heaviest + duplicate files on my computer" },
  { slug: "duaos", title: "duaos", when: "mar 2026", href: "/work/duaos/", desc: "semantic search across different religious materials, aided by llms to help optimize search before jev & decision models came out" },
  { slug: "goosetype", title: "goosetype", when: "jan 2026", href: "/work/goosetype/", desc: "monkeytype but for university students. banned once, 10k tests in two weeks" },
  { slug: "scrollify", title: "scrollify", when: "dec 2025", href: "/work/scrollify/", desc: "a screen time agent/app that monitors you and calls someone if you're wasting time" },
  { slug: "triageo", title: "triageo", when: "sep 2025", href: "/work/triageo/", desc: "monitors your siem dashboard for incidents and gives remediation suggestions" },
];
const LISTS = { writing: WRITING, projects: PROJECTS };
const isExternal = (href) => !href.startsWith("/");

const sections = [...document.querySelectorAll("main section")];
const branches = [...document.querySelectorAll(".branch")];
const frame = document.getElementById("reader-frame");
const communityFrame = document.getElementById("community-frame");
const full = document.getElementById("reader-full");
const crumb = document.getElementById("crumb");

const linkAttrs = (tab, it) => isExternal(it.href)
  ? `href="${it.href}" target="_blank" rel="noopener"`
  : `href="#${tab}/${it.slug}"`;

for (const [tab, list] of Object.entries(LISTS)) {
  document.querySelector(`section[data-tab="${tab}"] .rows`).innerHTML = list.map((it) => `
    <li data-slug="${it.slug}">
      <div class="row"><a ${linkAttrs(tab, it)}>${it.title}${it.note ? `<span class="note">${it.note}</span>` : ""}</a><span class="when">${it.when}</span>${it.desc ? `<p class="desc">${it.desc}</p>` : ""}</div>
    </li>`).join("");
  document.querySelector(`.branch[data-tab="${tab}"] .kids`).innerHTML = list.map((it) =>
    `<li><a data-slug="${it.slug}" ${linkAttrs(tab, it)}>${it.title}</a></li>`).join("");
}

// hash is "#tab" or "#tab/slug"
const route = () => {
  const [tab, slug] = location.hash.slice(1).split("/");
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
  if (tab === "community" && !communityFrame.src) communityFrame.src = "/community/";
  if (!item) return;
  crumb.innerHTML = `${tab} / <b>${item.title}</b>`;
  full.href = item.href;
  if (frame.dataset.page !== item.href) {
    frame.dataset.page = item.href;
    frame.src = item.href;
  }
};
addEventListener("hashchange", show);

// embedded pages drop the site-wide dark test and their own nav
const stripChrome = (extraCss = "") => (e) => {
  const doc = e.target.contentDocument;
  if (!doc) return;
  doc.querySelectorAll("style").forEach((st) => st.textContent.includes("site-wide background test") && st.remove());
  const st = doc.createElement("style");
  st.textContent = `header.masthead,body>nav,.wfmt-top{display:none!important}${extraCss}`;
  doc.head.appendChild(st);
};
frame.addEventListener("load", stripChrome());
communityFrame.addEventListener("load", stripChrome("body{background:transparent!important}.content.post{border-top:0!important}"));

const closeReader = () => { location.hash = route().tab; };
document.getElementById("reader-close").addEventListener("click", (e) => { e.preventDefault(); closeReader(); });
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

// phones: the sidebar is a top bar, so the bio and links move to the end of the page
const side = document.querySelector(".side");
const mFoot = document.querySelector(".m-foot");
const phone = matchMedia("(max-width: 860px)");
const placeFoot = () => {
  const parts = [document.querySelector(".bio"), document.querySelector(".side-foot")];
  if (phone.matches) mFoot.append(...parts);
  else side.querySelector(".birds").before(...parts);
  mFoot.hidden = !phone.matches;
};
phone.addEventListener("change", placeFoot);
placeFoot();

show();
