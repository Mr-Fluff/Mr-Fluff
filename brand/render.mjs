// npm run render — draws the profile's images from brand/tokens.json, in light and dark:
// the banner, one card per project, and the avatar. Each is a small HTML page in the brand's fonts,
// screenshotted at 2x. Change tokens.json or the text below, run this, and commit brand/assets/.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const tokens = JSON.parse(fs.readFileSync(path.join(here, "tokens.json"), "utf8"));
const out = path.join(here, "assets");
const tmp = path.join(here, ".preview");
fs.mkdirSync(tmp, { recursive: true });
const font = (pkg) => "file:///" + path.join(here, "..", "node_modules", "@fontsource-variable", pkg, "index.css").replace(/\\/g, "/");
const fluff = "file:///" + path.join(out, "fluff.png").replace(/\\/g, "/");

// ---------- what the images say ----------

const PROJECTS = [
  { slug: "holistay", title: "Holistay", kind: "Android app", color: "sage", summary: "Affordable stays in Boston, with fast search, live sync and maps.", stack: ["Java", "Android", "Firebase"] },
  { slug: "weather", title: "Weather app", kind: "Full-stack web app", color: "sky", summary: "Real-time weather for cities worldwide, in light and dark.", stack: ["Node.js", "Express", "JavaScript"] },
  { slug: "netflix", title: "Netflix titles", kind: "Data analysis", color: "tangerine", summary: "The catalogue by genre and over time, plus three recommenders.", stack: ["Python", "Pandas", "ML"] },
];

// ---------- the brand as CSS ----------

const vars = (t) => Object.entries(t).map(([k, v]) => `--${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}:${v}`).join(";");
const base = (theme) => `
<link rel="stylesheet" href="${font("bricolage-grotesque")}">
<link rel="stylesheet" href="${font("dm-sans")}">
<link rel="stylesheet" href="${font("caveat")}">
<style>
  :root{${vars(tokens[theme])};--hard:${tokens.shape.hardShadow};--r:${tokens.shape.radius}}
  *{box-sizing:border-box;margin:0}
  body{background:transparent;font-family:"${tokens.fonts.body}",system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
  .display{font-family:"${tokens.fonts.display}",sans-serif;letter-spacing:-0.035em}
  .hand{font-family:"${tokens.fonts.hand}",cursive}
  .paper{background-color:var(--bg);background-image:radial-gradient(var(--dots) 1.4px,transparent 1.6px);background-size:22px 22px}
  .chip{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border:2px solid var(--outline);border-radius:999px;background:var(--card);font-weight:600;font-size:15px;box-shadow:3px 3px 0 var(--outline)}
  .chip svg{flex:none}
</style>`;

// Small stickers in the portfolio's style.
const gantt = `<svg width="150" height="112" viewBox="0 0 150 112"><g transform="rotate(6 75 56)"><rect x="12" y="10" width="126" height="88" rx="14" fill="var(--outline)"/><rect x="6" y="4" width="126" height="88" rx="14" fill="var(--card)" stroke="var(--outline)" stroke-width="3"/><line x1="50" y1="14" x2="50" y2="82" stroke="var(--line)" stroke-width="2"/><line x1="88" y1="14" x2="88" y2="82" stroke="var(--line)" stroke-width="2"/><rect x="20" y="22" width="52" height="13" rx="6.5" fill="var(--cobalt-soft)" stroke="var(--outline)" stroke-width="2.5"/><rect x="42" y="42" width="58" height="13" rx="6.5" fill="var(--mustard)" stroke="var(--outline)" stroke-width="2.5"/><rect x="70" y="62" width="48" height="13" rx="6.5" fill="var(--tangerine)" stroke="var(--outline)" stroke-width="2.5"/></g></svg>`;
const burst = (c, s = 46) => `<svg width="${s}" height="${s}" viewBox="0 0 46 46"><path d="M23 2l4.6 7.4 8.5-2.1-.9 8.7 7.9 3.8-5.9 6.4 3.6 8-8.6 1.1-2.4 8.4L23 39.6l-6.8 4.3-2.4-8.4-8.6-1.1 3.6-8-5.9-6.4 7.9-3.8-.9-8.7 8.5 2.1z" fill="var(--${c})" stroke="var(--outline)" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const plus = (c, s = 30) => `<svg width="${s}" height="${s}" viewBox="0 0 30 30"><path d="M15 3v24M3 15h24" stroke="var(--${c})" stroke-width="5" stroke-linecap="round"/></svg>`;
const arrow = `<svg width="130" height="80" viewBox="0 0 130 80"><path d="M10 8c4 34 34 58 98 50" fill="none" stroke="var(--tangerine)" stroke-width="3.5" stroke-linecap="round"/><path d="M96 46l14 12-16 9" fill="none" stroke="var(--tangerine)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Line icons for chips, in the portfolio's style (24px grid, 2px stroke, round joins).
const icon = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  wrench: icon(`<path d="M14.7 6.3a4 4 0 0 0 5 5L22 13.6a1 1 0 0 1 0 1.4l-.6.6a1 1 0 0 1-1.4 0l-2.3-2.3"/><path d="M14.7 6.3 9 12l-5.3 5.3a2.1 2.1 0 0 0 3 3L12 15l5.7-5.7"/><path d="M14.7 6.3 17.4 3.6a4 4 0 0 0-5 5"/>`),
  pin: icon(`<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>`),
  cap: icon(`<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>`),
};

// ---------- the pages ----------

const banner = (theme) => `<!doctype html><html><head>${base(theme)}<style>
  .b{position:relative;width:1280px;height:470px;border-radius:28px;overflow:hidden;border:2px solid var(--line)}
  .left{position:absolute;left:64px;top:56px;width:690px}
  .hi{font-size:38px;color:var(--ink);display:flex;align-items:center;gap:10px}
  h1{font-size:96px;line-height:.95;font-weight:800;margin-top:6px;letter-spacing:-0.028em}
  .sai{color:var(--accent);position:relative;display:inline-block;isolation:isolate}
  .sai u{position:absolute;left:-6px;right:-4px;bottom:4px;height:16px;background:var(--tangerine);border-radius:6px;z-index:-1;transform:rotate(-1.2deg)}
  .line{font-size:30px;font-weight:700;margin-top:22px;letter-spacing:-0.02em}
  .line b{color:var(--accent)}
  .chips{display:flex;gap:12px;margin-top:26px}
  .stage{position:absolute;right:48px;top:44px;width:420px;height:420px;z-index:1}
  .blob{position:absolute;inset:26px 10px 6px 30px;border-radius:50%;background:var(--blob)}
  .fluff{position:absolute;left:92px;top:96px;width:280px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.12))}
  .note{position:absolute;left:720px;top:64px;font-size:31px;line-height:1.05;transform:rotate(-7deg);color:var(--ink);z-index:3}
  .arrow{position:absolute;left:742px;top:136px;z-index:3}
  .s1{position:absolute;right:24px;top:20px;z-index:2}.s2{position:absolute;right:22px;top:262px;z-index:2}.s3{position:absolute;right:430px;top:318px;z-index:2}.s4{position:absolute;left:668px;top:372px}
</style></head><body><div class="b paper" id="shot">
  <div class="left">
    <div class="hi hand">Hi, I'm</div>
    <h1 class="display">Srinivasa<br><span class="sai">Sai<u></u></span> Damarla</h1>
    <div class="line display">I build <b>fun</b> things and dig into data</div>
    <div class="chips"><span class="chip">${ICONS.wrench}Always tinkering</span><span class="chip">${ICONS.pin}Canberra, Australia</span><span class="chip">${ICONS.cap}Data science, ANU</span></div>
  </div>
  <div class="note hand">Mr. Fluff,<br>my sidekick</div><div class="arrow">${arrow}</div>
  <div class="stage"><div class="blob"></div><img class="fluff" src="${fluff}"></div>
  <div class="s1">${gantt}</div><div class="s2">${burst("mustard")}</div><div class="s3">${plus("tangerine")}</div>
</div></body></html>`;

const card = (theme, p) => `<!doctype html><html><head>${base(theme)}<style>
  .wrap{padding:0 8px 8px 0;width:428px}
  .c{width:420px;height:280px;border:2.5px solid var(--outline);border-radius:var(--r);background:var(--card);box-shadow:var(--hard) var(--outline);overflow:hidden;display:flex;flex-direction:column}
  .top{height:78px;background:var(--${p.color});border-bottom:2.5px solid var(--outline);display:flex;align-items:center;justify-content:space-between;padding:0 22px}
  .kind{font-weight:700;font-size:15px;color:#1b1e2b;background:rgba(255,255,255,.55);border:2px solid var(--outline);border-radius:999px;padding:5px 12px}
  .body{padding:18px 22px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
  h2{font-size:34px;font-weight:800;line-height:1}
  p{font-size:17px;line-height:1.4;color:var(--mute)}
  .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center}
  .stack{display:flex;gap:6px}
  .stack span{font-size:13px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--fill);border:1.5px solid var(--line)}
  .go{font-weight:700;font-size:15px;color:var(--accent)}
  .out{width:40px;height:40px;border-radius:50%;background:var(--card);border:2.5px solid var(--outline);display:grid;place-items:center;font-weight:800;font-size:20px;color:var(--ink);box-shadow:2px 2px 0 var(--outline)}
</style></head><body><div class="wrap" id="shot"><div class="c">
  <div class="top"><span class="kind">${p.kind}</span><span class="out">↗</span></div>
  <div class="body"><h2 class="display">${p.title}</h2><p>${p.summary}</p>
  <div class="foot"><div class="stack">${p.stack.map((s) => `<span>${s}</span>`).join("")}</div><span class="go">Repo →</span></div></div>
</div></div></body></html>`;

// The GitHub profile picture: Mr. Fluff in his circle, on white or on black.
const avatar = (bg) => `<!doctype html><html><head>${base(bg === "black" ? "dark" : "light")}<style>
  .a{width:500px;height:500px;background:${bg === "black" ? "#0d0f15" : "#ffffff"};display:grid;place-items:center;position:relative;overflow:hidden}
  .ring{position:absolute;width:410px;height:410px;border-radius:50%;background:var(--blob);border:4px solid var(--outline)}
  .f{position:relative;width:380px;margin-top:22px}
  .s{position:absolute}
</style></head><body><div class="a" id="shot"><img class="f" src="${fluff}">
</div></body></html>`;

// ---------- render ----------

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 } });
async function shoot(name, html, { transparent = true } = {}) {
  const file = path.join(tmp, name + ".html");
  fs.writeFileSync(file, html);
  await page.goto("file:///" + file.replace(/\\/g, "/"));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.locator("#shot").screenshot({ path: path.join(out, name + ".png"), omitBackground: transparent });
  console.log("drew", name + ".png");
}
for (const theme of ["light", "dark"]) {
  await shoot(`banner-${theme}`, banner(theme));
  for (const p of PROJECTS) await shoot(`work-${p.slug}-${theme}`, card(theme, p));
}
await shoot("avatar-white", avatar("white"), { transparent: false });
await shoot("avatar-black", avatar("black"), { transparent: false });
await browser.close();
