// K1 (compte 4) : à 390, atteindre un lieu comme un utilisateur (glisser d'un doigt, boutons + / − / Ganze Stadt), puis le toucher.
// AN = clés à allumer (vide = témoin). argv : dossier des photos, lieux.
import { bankStarten } from "./bank.mjs";
const [, , ziel, orte] = process.argv;
const an = (process.env.AN ?? "planspiel:ville_module_planung_1222").split(",").filter(Boolean);
const bank = await bankStarten({ karte: process.env.KARTE, an });
const s = await bank.sitzung({ drole: process.env.DROLE || "chefin", breite: 390 }); const cdp = await s.ctx.newCDPSession(s.page);
console.log(Math.round(performance.now() / 1000) + "s", "bereit", JSON.stringify(s.zeiten));
if (s.griff) { console.log("GRIFF", s.griff); await s.bild(`${ziel}/griff.jpg`); }
await s.page.waitForTimeout(7000);
const lage = (id) => s.page.evaluate((i) => { const g = [...document.querySelectorAll(`.ps1215 [data-o="${CSS.escape(i)}"]`)].map((x) => x.getBoundingClientRect()).find((r) => r.width > 0); const k = document.querySelector(".ps1215 svg.pl-karte, .ps1215 .pl-karte svg, .ps1215 svg")?.getBoundingClientRect(); return g ? { x: g.left + g.width / 2, y: g.top + g.height / 2, k: k && [k.left, k.top, k.right, k.bottom].map(Math.round) } : null; }, id);
const wischen = async (dx, dy) => { const x0 = 195 - dx / 2, y0 = 470 - dy / 2, n = 8; await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= n; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + (dx * i) / n, y: y0 + (dy * i) / n }] }); await s.page.waitForTimeout(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await s.page.waitForTimeout(500); };
const gr = (v, m) => Math.max(-m, Math.min(m, v));
for (const o of orte.split(",")) {
  const weg = []; let r = await s.klick(o);
  for (let i = 0; i < 6 && r !== true; i++) { const l = await lage(o); if (!l) { r = "absent"; break; }
    weg.push(`${Math.round(l.x)},${Math.round(l.y)}`); const dx = gr(195 - l.x, 260), dy = gr(470 - l.y, 300);
    if (Math.abs(dx) < 40 && Math.abs(dy) < 60) { const p = await s.page.$('.ps1215 button[aria-label*="ergrößern"], .ps1215 button:text-is("+")'); if (p) { await p.click().catch(() => {}); weg.push("+"); await s.page.waitForTimeout(500); } } else await wischen(dx, dy);
    r = await s.klick(o); }
  if (r !== true) { const l = await lage(o); const d = await s.page.evaluate(([x, y]) => { const t = document.elementFromPoint(x, y), g = t?.closest("[data-o]"); return { x, y, trifft: g?.dataset.o || null, klasse: t?.getAttribute("class"), text: (t?.closest("g")?.textContent || t?.textContent || "").slice(0, 50) }; }, [l.x, l.y]); weg.push(JSON.stringify(d)); await s.bild(`${ziel}/${o}-davor.jpg`); await s.page.touchscreen.tap(l.x, l.y); }   // couvert : toucher quand même, comme un doigt
  const seit = performance.now(); const kam = await s.page.waitForSelector("[data-modul]", { timeout: +(process.env.WARTEN || 9000), state: "attached" }).then(() => Math.round(performance.now() - seit) + " ms", () => "nie"); await s.page.waitForTimeout(700);
  const da = await s.page.evaluate(() => ({ blatt: document.querySelector(".pl-seite:not([hidden]) h2, .pl-seite:not([hidden]) h3")?.textContent.slice(0, 40), titel: document.querySelector(".pli-kopf, .pl-innen")?.textContent.replace(/\s+/g, " ").trim().slice(0, 40), module: [...document.querySelectorAll("[data-modul]")].map((e) => e.dataset.modul + ":" + e.dataset.stand + ":" + e.dataset.wartet) }));
  console.log(Math.round(performance.now() / 1000) + "s", o, "| klick", r, "| Strasse", kam, "| weg", weg.join(" → ") || "direkt", "| Blatt", da.blatt, "| innen", da.titel, "|", da.module.join(" ")); await s.bild(`${ziel}/${o}.jpg`);
  await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(100); const z = await s.page.$(".pli button:has-text('Stadt'), .pl-innen button:has-text('Stadt')"); if (z) await z.click({ timeout: 2000 }).catch(() => {}); await s.page.waitForTimeout(300);
}
await s.zu(); await bank.zu();
