// node brand/capture-fluff.mjs — saves Mr. Fluff (the 3D character on the portfolio) as a transparent PNG.
// Opens the live site, hides everything but his canvas, screenshots without a background, crops to him.
import { chromium } from "playwright";
import fs from "node:fs";
const out = new URL("./assets/", import.meta.url);
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto("https://srinivasasaidamarla.netlify.app/", { waitUntil: "networkidle" });
await p.waitForSelector("canvas", { timeout: 30000 });
await p.waitForTimeout(6000); // let him load and settle
await p.addStyleTag({ content: `html,body{background:transparent!important} body *:not(canvas){visibility:hidden!important;background:transparent!important;box-shadow:none!important;border-color:transparent!important} canvas,canvas *{visibility:visible!important}` });
await p.waitForTimeout(800);
const shot = await p.screenshot({ omitBackground: true });
const cropped = await p.evaluate(async (b64) => {
  const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  const pad = 12, w = x1 - x0 + 1 + pad * 2, h = y1 - y0 + 1 + pad * 2;
  const o = document.createElement("canvas"); o.width = w; o.height = h;
  o.getContext("2d").drawImage(c, x0 - pad, y0 - pad, w, h, 0, 0, w, h);
  return { url: o.toDataURL("image/png"), w, h };
}, shot.toString("base64"));
fs.writeFileSync(new URL("fluff.png", out), Buffer.from(cropped.url.split(",")[1], "base64"));
console.log(`fluff.png ${cropped.w}x${cropped.h}`);
await b.close();
