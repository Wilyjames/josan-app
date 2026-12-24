// _foto.mjs <dist> <karte> <aus-präfix> <ohne,…|-> ; ZIEL=[[profil,seite,breite,selector|null],…]
import { bankStarten } from "./bank.mjs"; const [,, dist, karte, aus, ohne] = process.argv;
const bank = await bankStarten({ karte, dist, ohne: ohne === "-" ? [] : ohne.split(",") });
for (const [w, o, b, sel] of JSON.parse(process.env.ZIEL)) { const s = await bank.sitzung({ drole: w, breite: b, hoehe: b < 500 ? 780 : 900, planspiel: false }); try { await s.geh(w === "mitarbeiter" ? "/ma/" + o : "/" + o); await s.ruhig(15000, 2000);
  await s.page.evaluate(async () => { const c = document.querySelector(".content,.macontent,main"); for (const x of [document.scrollingElement, c]) if (x && x.scrollHeight > x.clientHeight + 40) for (let y = 0; y < x.scrollHeight; y += 700) { x.scrollTop = y; await new Promise((r) => setTimeout(r, 50)); } }); await s.ruhig(8000, 800);
  if (sel) { const e = s.page.locator(sel).first(); if (await e.count()) { await e.scrollIntoViewIfNeeded().catch(() => {}); console.log("##", w, o, b, JSON.stringify((await e.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 9000)), "| hoch", await e.evaluate((x) => Math.round(x.getBoundingClientRect().height))); } else console.log("##", w, o, b, "FEHLT", sel); }
  await s.page.screenshot({ path: `${aus}-${w}-${o.replace(/\W/g, "_")}-${b}.png`, ...(process.env.GANZ ? { fullPage: true } : {}) }); } catch (e) { console.log("FEHLER", w, o, String(e).slice(0, 200)); } await s.ctx.close(); }
await bank.zu(); process.exit(0);
