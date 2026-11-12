// ============================================================
//  PROFILS 1111 · M2.p-gf-f · PASSAGE 1, FONCTION : pour chaque écran du menu d'un rôle
//   (1) ouvrir par le menu ; (2) cliquer chaque onglet ([role=tab]) et relever erreurs / textes suspects / réponses ≥ 400 ;
//   (3) retour arrière puis avant : l'écran précédent puis le même reviennent-ils ?
//  Le rechargement n'est PAS joué : il ramène à l'accueil PAR DÉCISION (src/lib/startAnsicht.js, Inhaber 05.11.2026).
//  Lecture seule : aucun bouton d'écriture n'est pressé.
//    node scripts/profils-1111/gf-f-fonction.mjs --rolle chefin|master [--taille 1440] [--nur a,b] [--aus f.json]
//  Code 0 = mesure faite (ce n'est pas un banc). 2 = harnais cassé.
// ============================================================
import fs from "node:fs";
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin"); const taille = Number(arg("taille", "1440")); const nur = arg("nur", "") ? arg("nur", "").split(",") : null;
let h; try { h = await starten(); } catch (e) { console.error("BANK KAPUTT", e); process.exit(2); }
const c = await h.kontext(taille); const page = await c.newPage();
let errs = []; page.on("pageerror", (e) => errs.push("PAGEERROR " + String(e).slice(0, 200))); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
await h.anmelden(page, rolle);
const SUSPEKT = /undefined|\bNaN\b|\[object Object\]|Invalid Date|Something went wrong|Etwas ist schiefgelaufen|TypeError|is not a function|Cannot read/;
const aktiv = () => page.evaluate(() => { const a = document.querySelector("nav.side-nav [data-view].active, nav.side-nav [data-view][aria-current], nav.side-nav [data-view].on"); return { pfad: location.pathname + location.search + location.hash, aktiv: a ? a.getAttribute("data-view") : null, titre: ((document.querySelector("main h1, main h2, main .page-title") || {}).innerText || "").trim().slice(0, 50), len: (document.querySelector("main") || document.body).innerText.length }; });
const suspekt = () => page.evaluate((re) => { const t = (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "); const m = new RegExp(re).exec(t); return m ? t.slice(Math.max(0, m.index - 50), m.index + 50) : null; }, SUSPEKT.source);
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
const aus = { rolle, taille, quand: new Date().toISOString(), ecrans: {} };
let vorher = null;          // { v, seg } : la vue d'avant ET le 1er segment de SON chemin (plusieurs entrées de menu ouvrent un autre chemin : plan → /plan/kwNN, showroom → /unbest/kwNN, lohnauto → /lohnmonat)
for (const v of views) { if (nur && !nur.includes(v)) continue;
  errs = []; const n0 = h.antworten.length; const r = { tabs: [] };
  await h.menue(page, v); await warten(3200);   // 11.11 : 1800 ms ne suffisait pas à la Disposition (le chemin d'avant tenait encore) — artefact de l'outil, pas de l'app
  r.offen = await aktiv(); r.suspekt = await suspekt();
  // onglets
  const tabs = await page.evaluate(() => [...document.querySelectorAll("main [role=tab]")].map((e, i) => ({ i, t: e.innerText.trim().replace(/\s+/g, " ").slice(0, 30), dis: e.disabled || e.getAttribute("aria-disabled") === "true" })));
  for (const t of tabs.slice(0, 20)) { if (t.dis) continue; const e0 = errs.length; const a0 = h.antworten.length;
    const ok = await page.evaluate((i) => { const e = document.querySelectorAll("main [role=tab]")[i]; if (!e) return false; e.click(); return true; }, t.i); await warten(900);
    const sel = await page.evaluate((i) => { const e = document.querySelectorAll("main [role=tab]")[i]; return e ? e.getAttribute("aria-selected") : "weg"; }, t.i);
    r.tabs.push({ t: t.t, ok, sel, err: errs.slice(e0).slice(0, 2), s: await suspekt(), bad: h.antworten.slice(a0).filter((a) => a.status >= 400).map((a) => `${a.m} ${a.pfad.slice(0, 90)} ${a.status}`).slice(0, 2) }); }
  // retour arrière
  // les onglets poussent eux aussi des entrées d'historique : retour/avant ne sont jugés que sur un écran SANS onglet
  if (vorher && !r.tabs.length) { await page.goBack(); await warten(1500); r.zurueck = await aktiv(); await page.goForward(); await warten(1500); r.vor = await aktiv(); }
  r.errs = [...new Set(errs)].slice(0, 5); r.bad = h.antworten.slice(n0).filter((a) => a.status >= 400).map((a) => `${a.m} ${a.pfad.slice(0, 100)} ${a.status}`).filter((x, i, a) => a.indexOf(x) === i).slice(0, 6);
  aus.ecrans[v] = r;
  const f = []; if (r.zurueck && r.zurueck.pfad.split("/")[1] !== vorher.seg) f.push(`ZURÜCK ${r.zurueck.pfad} (soll /${vorher.seg} = ${vorher.v})`); if (r.vor && r.vor.pfad !== r.offen.pfad) f.push(`VOR ${r.vor.pfad} (soll ${r.offen.pfad})`); if (r.errs.length) f.push(`err ${r.errs.length}: ${r.errs[0]}`); if (r.bad.length) f.push(`≥400 ${r.bad.join(" | ")}`); if (r.suspekt) f.push(`TEXTE « ${r.suspekt} »`);
  for (const t of r.tabs) { if (t.err.length || t.s || t.bad.length || t.sel === "false") f.push(`onglet «${t.t}» ${t.sel === "false" ? "pas sélectionné " : ""}${t.err[0] || ""} ${t.s || ""} ${t.bad[0] || ""}`); }
  console.log(`${v.padEnd(18)} ${r.offen.pfad.padEnd(22)} onglets ${String(r.tabs.length).padStart(2)} ${f.join(" · ")}`);
  vorher = { v, seg: r.offen.pfad.split("/")[1] };
}
const datei = arg("aus", ""); if (datei) fs.writeFileSync(datei, JSON.stringify(aus, null, 1));
await h.schluss(); process.exit(0);
