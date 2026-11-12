// ============================================================
//  PROFILS 1111 · M2.p-gf-f · BALAYAGE : chaque écran du menu, par rôle et par taille.
//  Relevé (lecture seule, rien n'est écrit dans le monde) : sonde CSS (gf-f-lib.cssSonde),
//  erreurs console, réponses non-2xx du double, textes suspects.
//    node scripts/profils-1111/gf-f-balayage.mjs --rolle chefin|master --taille 390|820|1440 [--dunkel] [--gross] [--nur lohn,stamm] [--aus <fichier.json>] [--bild <dossier>]
//  Code 0 = balayage fait (ce n'est pas un banc : il mesure). 2 = harnais cassé.
// ============================================================
import fs from "node:fs";
import { starten, warten, cssSonde } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin"); const taille = Number(arg("taille", "1440")); const nur = arg("nur", "") ? arg("nur", "").split(",") : null; const bild = arg("bild", "");
let h; try { h = await starten(); } catch (e) { console.error("BANK KAPUTT", e); process.exit(2); }
const c = await h.kontext(taille); const page = await c.newPage();
let errs = []; page.on("pageerror", (e) => errs.push("PAGEERROR " + String(e).slice(0, 200))); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
await h.anmelden(page, rolle);
// --dunkel : le mode sombre (bouton « Hell / Dunkel ») ; --gross : la plus grande taille de police (« Schrift größer » jusqu'au bout)
const klick = (n) => page.evaluate((n) => { const e = [...document.querySelectorAll("button")].find((b) => (b.getAttribute("aria-label") || b.title) === n && !b.disabled); if (!e) return false; e.click(); return true; }, n);
if (process.argv.includes("--dunkel")) { await klick("Hell / Dunkel"); await warten(600); }
if (process.argv.includes("--gross")) { for (let i = 0; i < 8 && await klick("Schrift größer"); i++) await warten(250); }
const lage = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), fs: (document.querySelector(".fs-wert") || {}).innerText || "" })); console.log("réglage :", JSON.stringify(lage));
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
const SUSPEKT = /undefined|\bNaN\b|\[object Object\]|Invalid Date|\bnull\b|Something went wrong|Etwas ist schiefgelaufen|konnte nicht geladen|Fehler beim|non-2xx|Failed to fetch|TypeError|is not a function|Cannot read/;
const aus = { rolle, taille, lage, quand: new Date().toISOString(), ecrans: {} };
for (const v of views) { if (nur && !nur.includes(v)) continue;
  errs = []; const n0 = h.antworten.length; const t0 = Date.now();
  await h.menue(page, v); await warten(400);
  try { await page.waitForFunction(() => !document.querySelector(".faul-lade, .lade-skelett, [data-laedt=true]"), null, { timeout: 8000 }); } catch { /* reste en chargement : relevé quand même */ }
  await warten(1300);
  const css = await page.evaluate(cssSonde);
  const info = await page.evaluate((re) => { const m = document.querySelector("main") || document.body; const t = m.innerText.replace(/\s+/g, " "); const r = new RegExp(re, "g"); const tref = []; let x; while ((x = r.exec(t)) && tref.length < 5) tref.push(t.slice(Math.max(0, x.index - 40), x.index + 60));
    return { pfad: location.pathname, titre: ((m.querySelector("h1,h2,.page-title") || {}).innerText || "").slice(0, 60), len: t.length, suspekt: tref, boutons: m.querySelectorAll("button").length, champs: m.querySelectorAll("input,select,textarea").length, tables: m.querySelectorAll("table").length, onglets: [...m.querySelectorAll("[role=tab],.tabs button,.tab,.seg button,.segment button")].map((e) => e.innerText.trim().slice(0, 22)).slice(0, 24) }; }, SUSPEKT.source);
  const nicht2xx = h.antworten.slice(n0).filter((a) => a.status >= 300).map((a) => `${a.m} ${a.pfad.slice(0, 110)} ${a.status}`).filter((x, i, a) => a.indexOf(x) === i);
  aus.ecrans[v] = { ms: Date.now() - t0, ...info, req: h.antworten.length - n0, nicht2xx, errs: [...new Set(errs)].slice(0, 6), css };
  if (bild) await page.screenshot({ path: `${bild}/${rolle}-${taille}${process.argv.includes("--dunkel") ? "-d" : ""}${process.argv.includes("--gross") ? "-g" : ""}-${v}.png`, fullPage: false });
  const f = []; if (css.debord) f.push(`DEBORD ${css.doc.scrollWidth}>${css.doc.clientWidth}`); if (css.nHors) f.push(`hors ${css.nHors}`); if (css.nKlein) f.push(`<16px ${css.nKlein}`); if (css.tabellen.some((t) => !t.roller)) f.push("table large sans défilement"); if (css.nKontrast) f.push(`contraste ${css.nKontrast}`); if (errs.length) f.push(`console ${errs.length}`); if (nicht2xx.length) f.push(`non-2xx ${nicht2xx.length}`); if (info.suspekt.length) f.push(`texte ${info.suspekt.length}`); if (info.len < 40) f.push("VIDE");
  console.log(`${rolle} ${taille} ${v.padEnd(18)} ${String(Date.now() - t0).padStart(5)}ms ${f.join(" · ")}`);
}
aus.fremd = [...new Set(h.fremd)];
const datei = arg("aus", ""); if (datei) fs.writeFileSync(datei, JSON.stringify(aus, null, 1));
await h.schluss(); process.exit(0);
