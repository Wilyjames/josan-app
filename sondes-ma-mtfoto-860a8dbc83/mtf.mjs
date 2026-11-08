// Sonde C.rel-dt — ma-mtfoto 62c1178498 : 14 tailles × clair/sombre, avant/après photo jointe, vrais taps.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3], DATEI = process.argv[4], NUR = process.argv[5], TAG = process.argv[6] || "";
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]].filter(([w, h]) => !NUR || NUR.split(",").includes(w + "x" + h));
const b = await chromium.launch(); let rouges = 0;
const lum = `(c)=>{const m=c.match(/[\\d.]+/g).map(Number);const f=(v)=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2])}`;
async function mess(p) { return p.evaluate((lumS) => { const L = eval(lumS); const bg = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c) && !/,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
  const k = (e) => { if (!e) return null; const a = L(getComputedStyle(e).color), c = L(bg(e)); return +(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2)); };
  const box = document.querySelector("[data-anker=material-ma-foto-anhang]"); const lab = box.querySelector(".ma-mat-foto-btn"); const card = box.closest("article");
  const r = lab.getBoundingClientRect(), cr = card.getBoundingClientRect();
  const tap = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); const h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return h && (h === e || e.contains(h) || h.closest("label") === e.closest("label")) ? "ok" : "RECOUVERT " + (h ? (h.closest("[data-anker]")?.getAttribute("data-anker") || String(h.className)) : "null"); };
  const weg = box.querySelector(".ma-mat-foto-weg"); const vs = box.querySelector(".ma-mat-foto-vorschau");
  const wr = weg?.getBoundingClientRect();
  return { hscroll: document.scrollingElement.scrollWidth > innerWidth + 1, hors: r.left < cr.left - 1 || r.right > cr.right + 1 || r.right > innerWidth, h: Math.round(r.height), w: Math.round(r.width),
    coupeB: (() => { const e = box.querySelector(".ma-mat-foto-tx b"); return e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > r.right + 1; })(),
    kB: k(box.querySelector(".ma-mat-foto-tx b")), kSmall: k(box.querySelector(".ma-mat-foto-tx small")), kIc: k(box.querySelector(".ma-mat-foto-ic")),
    rand: getComputedStyle(lab).borderTopColor + " " + getComputedStyle(lab).borderTopStyle, kRand: (() => { const a = L(getComputedStyle(lab).borderTopColor), c = L(bg(card)); return +(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2)); })(),
    tapInput: tap(box.querySelector("input[type=file]")), weg: weg ? { tap: tap(weg), w: Math.round(wr.width), h: Math.round(wr.height), hors: wr.right > cr.right + 1 } : null, vorschau: !!vs, knoepfeHors: [...card.querySelectorAll("button")].filter((x) => { const q = x.getBoundingClientRect(); return q.width && (q.right > Math.min(innerWidth, cr.right) + 1 || q.right > innerWidth); }).map((x) => x.innerText.trim().slice(0, 20)), cardR: Math.round(cr.right), vw: innerWidth,
    text: box.innerText.replace(/\s+/g, " ").slice(0, 120), fs: getComputedStyle(box.querySelector(".ma-mat-foto-ic")).fontSize }; }, lum); }
const zent = async (p, sel) => { await p.locator(sel).first().evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); let y = -1; for (let i = 0; i < 20; i++) { const n = await p.evaluate(() => scrollY); if (n === y) break; y = n; await p.waitForTimeout(80); } };
for (const theme of (process.env.THEMES || "light,dark").split(",")) for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme })).newPage();
  await p.goto(`http://127.0.0.1:${PORT}/ma/material?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme); if (process.env.INJECT) await p.addStyleTag({ content: process.env.INJECT });
  await p.waitForTimeout(2500); await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {}); await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /Material/ }).first().click(); await p.waitForTimeout(1500);
  await p.waitForSelector("[data-anker=material-ma-foto-anhang]", { timeout: 30000 }); await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  await zent(p, "[data-anker=material-ma-foto-anhang]");
  const vor = await mess(p);
  // vrai tap sur le bouton : le sélecteur natif doit s'ouvrir
  const lb = await p.locator(".ma-mat-foto-btn").first().boundingBox();
  const [fc] = await Promise.all([p.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null), p.mouse.click(lb.x + lb.width / 2, lb.y + lb.height / 2)]);
  if (fc) await fc.setFiles(DATEI); await p.waitForTimeout(1200);
  await zent(p, "[data-anker=material-ma-foto-anhang]"); const nach = await mess(p);
  if (w === 390 || w === 1280 || w === 360) await p.screenshot({ path: `${AUS}/${theme}-${w}-bereit${TAG}.png`, clip: await p.locator("[data-anker=material-ma-foto-anhang]").first().evaluate((e) => { const r = e.closest("article").getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.bottom - 260), width: Math.min(r.width, innerWidth), height: 260 }; }) });
  // vrai tap sur × : retrait
  let weg = "—"; const wb = await p.locator(".ma-mat-foto-weg").first().boundingBox().catch(() => null);
  if (wb) { await p.mouse.click(wb.x + wb.width / 2, wb.y + wb.height / 2); await p.waitForTimeout(400); weg = (await p.locator("[data-anker=material-ma-foto-anhang]").first().getAttribute("data-bereit")) === "0" ? "retirée" : "PAS retirée"; }
  const ko = (m) => m.knoepfeHors.length > 0 || m.cardR > m.vw + 1 || m.hscroll || m.hors || m.coupeB || m.h < 44 || m.tapInput !== "ok" || (m.kSmall ?? 9) < 4.5 || (m.kB ?? 9) < 4.5 || (m.weg && (m.weg.tap !== "ok" || m.weg.w < 44 || m.weg.h < 44 || m.weg.hors));
  const rouge = ko(vor) || ko(nach) || !fc || (!nach.vorschau && /\.(png|jpe?g)$/i.test(DATEI)) || weg !== "retirée"; if (rouge) rouges++;
  console.log(theme, `${w}x${h}`, rouge ? "ROUGE" : "vert", "sélecteur:", fc ? "ouvert" : "NON", "retrait:", weg, "\n  vor ", JSON.stringify(vor), "\n  nach", JSON.stringify(nach));
  await p.context().close(); }
console.log("ROUGES", rouges); await b.close();
