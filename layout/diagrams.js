// one ascii diagram per project; «…» marks accent characters
const RAW = {
  harness: ["#d9822b", String.raw`
┌──────────── tank ────────────┐    ┌─── memory ───┐
│                              │    │ day 01   ok  │
│     «><(((º>»                │──▶ │ day 02   ok  │
│                              │◀── │ day 03   ... │
│   tools    perms    loop     │    └──────────────┘
└──────────────┬───────────────┘
               ▼
        9 layers · runs for days`],
  gpt2: ["#3b6fd4", String.raw`
 "the" ──▶ tokenize ──▶ embed 768
                            │
      ┌──── 12 × block ─────▼─────┐
      │  attn ──▶ mlp ──▶ norm    │
      └────────────┬──────────────┘
                   ▼
 «\pdflatex» × 15 ──▶ logits ──▶ "next"

   100% tex · no shell escape · 124M`],
  zown: ["#2f9461", String.raw`
   buyer ──▶ «zoro» · ai realtor
               │           │
               ▼           ▼
          home data     hubspot
             api          crm
               └─────┬─────┘
                     ▼
        commission back to buyer «$»`],
  imit8: ["#c2453b", String.raw`
  09:00  ▮▮▮▮    mail        observe
  12:30  ▮▮      docs           │
  17:00  ▮▮▮▮▮   code           ▼
                           habit model
                                │
                                ▼
       [ «cursor» ] ◀──── act on routine`],
  incinerator: ["#d9572b", String.raw`
  scan ──▶ score ──▶ ranked queue
  3 dirs   composite      │
                    ┌─────┴─────┐
                    ▼           ▼
                  trash       «burn»
               recoverable   permanent

  dupes: size ──▶ 8kb ──▶ sha256`],
  duaos: ["#2f8f8a", String.raw`
  intent ──▶ embed 1536-d ──▶ pgvector
  on the heart   + hyde        cosine
                                 │
            ┌───────────┬────────┴──┐
            ▼           ▼           ▼
          names       quran      hadith
            └───────────┼───────────┘
                        ▼
                 «refine du'a»`],
  goosetype: ["#d9a02b", String.raw`
  the quick goose types«▌»          82 wpm
  ──────────────────────────────────────
  leaderboard
   1   waterloo    ████████████  «★»
   2   uoft        █████████
   3   mcgill      ██████
   4   western     ████`],
  scrollify: ["#6b54c9", String.raw`
     log time ──▶ productive?
                   │        │
                  yes       no
                   ▼        ▼
                 ████     ░░░░
                   └───┬────┘
                       ▼
              «focus» widget nudge`],
  triageo: ["#c2453b", String.raw`
  raw log ──▶ regex ──▶ baseline severity
                │               │
         anomaly counts         ▼
                         llm adjusts prior
                         rag · owasp top 10
                                │
                                ▼
                         «slack» card · high`],
};

const parse = ([accent, text]) => {
  const lines = text.replace(/^\n/, "").split("\n");
  const cells = [];
  lines.forEach((line, y) => {
    let x = 0, hot = false;
    for (const ch of line) {
      if (ch === "«" || ch === "»") { hot = ch === "«"; continue; }
      if (ch !== " ") cells.push({ x, y, ch, hot });
      x++;
    }
  });
  const cols = Math.max(...cells.map((c) => c.x)) + 1;
  return { accent, cells, cols, rows: lines.length };
};

export const DIAGRAMS = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, parse(v)]));
