// Chaque clic de la navigation de l'app : temps jusqu'à la première réaction visible (l'entrée touchée est marquée ET peinte),
// jusqu'au nouvel écran, jusqu'à l'écran posé (texte stable à 3 % près). Vrais clics, monde de banc inventé, rien ne sort de 127.0.0.1.
//   BANK_TMP=<d> node scripts/app-start-1223/nav-klick.mjs --dist <dist> --karte <tsv> [--breite 1440 --cpu 4 --drole chefin --an k1,k2 --mal 2 --nur plan,lage --json f]
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, liste = (n) => String(arg(n, "")).split(",").filter(Boolean);
const breite = +arg("breite", 1440), CPU = +arg("cpu", 4), MAL = +arg("mal", 2), nur = liste("nur"), mobil = breite <= 820;
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: liste("an") });
const s = await b.sitzung({ drole: arg("drole", "chefin"), breite, planspiel: false }), p = s.page; await s.ruhig(40000, 4000);
const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
await p.evaluate(() => {
  window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: false });
  window.__ev = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "click") window.__ev.push([e.startTime, e.duration]); }).observe({ type: "event", durationThreshold: 16 });   // INP : du geste à l'image suivante, mesuré par le navigateur
  const gemalt = (f) => requestAnimationFrame(() => setTimeout(() => f(performance.now()), 0));
  window.__los = (id) => { const c = document.querySelector(".content"), k = window.__k = { t0: null, id, marke: null, schirm: null, texte: [] }; let kinder = c && [...c.children];
    addEventListener("pointerdown", (e) => { k.t0 = e.timeStamp; }, { capture: true, once: true });
    const reagiert = () => { const n = id === "#mehr" ? document.querySelector('[data-anker="mobbar-mehr"][aria-expanded="true"]') : [...document.querySelectorAll(`nav [data-view="${id}"]`)].find((x) => x.classList.contains("on") || x.classList.contains("nav-tipp") || x.getAttribute("aria-current")); if (n && k.marke == null && k.t0 != null) { k.marke = 0; gemalt((t) => { k.marke = t; }); } };
    const o = new MutationObserver(() => { reagiert(); const j = document.querySelector(".content"); if (k.schirm == null && k.t0 != null && j && ([...j.children].some((x) => !kinder.includes(x)))) { k.schirm = 0; gemalt((t) => { k.schirm = t; }); } }); o.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-expanded", "aria-current"] });
    const u = setInterval(() => { const j = document.querySelector(".content"); if (!j || k.t0 == null) return; const x = j.textContent; if (x !== k.txt) { k.txt = x; k.texte.push([performance.now(), x.length]); } }, 100); window.__aus = () => { o.disconnect(); clearInterval(u); }; };
});
const druecken = async (sel, id) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded({ timeout: 4000 }); await p.evaluate((i) => window.__los(i), id); const r = await l.boundingBox(); const n0 = s.rufe.length;
  if (mobil) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); else await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  await p.waitForTimeout(400); await s.ruhig(25000, 1200); await p.waitForTimeout(800);
  return { ...(await p.evaluate(() => { window.__aus(); const k = window.__k, T = (x) => (x ? Math.round(x - k.t0) : null), l = k.texte.length ? k.texte.at(-1)[1] : 0, v = k.texte.find((x, i) => k.texte.slice(i).every((y) => Math.abs(y[1] - l) <= Math.max(12, l * .03))); const lt = window.__lt.filter((x) => x[0] >= k.t0 - 5); const ev = window.__ev.filter((x) => x[0] >= k.t0 - 5)[0]; return { marke: k.marke == null ? null : ev ? Math.round(ev[0] + ev[1] - k.t0) : T(k.marke), schirm: T(k.schirm), steht: v ? T(v[0]) : null, blockSumme: Math.round(lt.reduce((a, x) => a + x[1], 0)), blockMax: Math.round(Math.max(0, ...lt.map((x) => x[1]))) }; })), rufe: s.rufe.length - n0 }; };
const p0 = new Set(await p.evaluate(() => [...document.querySelectorAll("#side-nav button[data-view]")].filter((x) => getComputedStyle(x).display !== "none" && !x.closest('[style*="display: none"]')).map((x) => x.dataset.view)));   // l'accordéon du bureau : une entrée par Zentrale
const alle = await p.evaluate(() => [...document.querySelectorAll("#side-nav button[data-view]")].map((x) => [x.dataset.view, x.closest("[data-gruppe]")?.dataset.gruppe]));
const ziele = alle.filter(([id]) => (nur.length ? nur.includes(id) : p0.has(id))); console.log(`${ziele.length} entrées du menu, ${breite} px, CPU ×${CPU}`);
const zeilen = {}, merke = (n, z) => { (zeilen[n] = zeilen[n] || []).push(z); };
for (let i = 0; i < MAL; i++) for (const [id, grp] of ziele) { try {
  if (mobil) { merke("#mehr", await druecken('[data-anker="mobbar-mehr"]', "#mehr")); }
  const knopf = `#side-nav [data-gruppe="${grp}"] button[data-view="${id}"]`;
  if (!(await p.locator(knopf).first().isVisible())) { await s.geh("/lage"); await p.waitForTimeout(1500); }   // le Chat prend tout l'écran : on revient par l'adresse
  if (!(await p.locator(knopf).first().isVisible())) { console.log(id, "pas visible"); continue; }
  if (await p.locator(knopf + ".on").count()) { if (mobil) await p.evaluate(() => document.querySelector(".side-close,[data-anker='menue-zu']")?.click()); continue; }
  const z = await druecken(knopf, id); merke(id, z); console.log(`${i + 1} ${id.padEnd(18)}`, JSON.stringify(z));
} catch (e) { console.log(id, "FEHLER", String(e.message).split("\n")[0].slice(0, 160)); await p.keyboard.press("Escape"); } }
const med = (l) => { const x = l.filter((y) => y != null).sort((a, c) => a - c); return x.length ? x[Math.floor((x.length - 1) / 2)] : null; };
console.log("\nécran              réaction  écran  posé  blocage max/somme  demandes");
for (const [n, l] of Object.entries(zeilen)) { const m = (k) => String(med(l.map((x) => x[k])) ?? "–").padStart(6); console.log(n.padEnd(18), m("marke"), m("schirm"), m("steht"), m("blockMax"), m("blockSumme"), m("rufe")); }
const flach = Object.entries(zeilen).filter(([n]) => n !== "#mehr").flatMap(([, l]) => l); console.log("MITTE", ["marke", "schirm", "steht", "blockMax", "rufe"].map((k) => k + " " + med(flach.map((x) => x[k]))).join(" · "), "· pire réaction", Math.max(...flach.map((x) => x.marke || 0)));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(zeilen)); await s.zu(); await b.zu(); process.exit(0);
