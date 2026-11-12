#!/usr/bin/env node
// =============================================================================
// PROFILS 1111 · Teamleiter · axe F — SONDE ROUGE CSS AU NAVIGATEUR (preuve des PR-tl-f-01/02/03).
//
// Compte p-rolle-teamleiter@bank.test, build de prod local, monde de banc, réseau coupé hors 127.0.0.1.
//   PR-tl-f-01 : 390×844 — champs visibles sous 16 px sur 6 écrans du Teamleiter (attendu 0).
//   PR-tl-f-02 : 1440×900 — textes lus sous 4,5:1 portés par .muted / .ln-card-tag / .datum-anzeige (attendu 0).
//   PR-tl-f-03 : 820×1180 (tactile) — boutons de la barre haute sous 44 px (attendu 0).
//
//   TZ=UTC node scripts/profils-1111/tl-f-css-rouge.mjs --dist <dir> [--json <fichier>]
// Sortie : 0 = tout vert (fautes corrigées) ; 1 = au moins une faute encore là ; 2 = l'app n'a pas démarré.
// =============================================================================
import fs from "node:fs";
import { starten, cssMessen } from "./tl-f-harnais.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let h; try { h = await starten({ dist: arg("dist") }); } catch (e) { console.error(String(e.message || e)); process.exit(2); }
const aus = {}; let rot = 0;
const menue = async (s) => { if (!(await s.navPunkte()).length) { await s.page.evaluate(() => { const b = document.querySelector(".menu-btn, .hamburger, button[aria-label*='Menü']"); if (b) b.click(); }); await s.page.waitForTimeout(300); } };
try {
  { // PR-tl-f-01
    const s = await h.sitzung({ breite: 390, hoehe: 844 }); let n = 0; const je = {};
    for (const p of ["Durchführung", "Alle Aufgaben", "Kosten & Erlöse", "Josan-Assistent", "Abwesenheiten", "Unterkunft"]) { await menue(s); await s.oeffnen(p); const m = await s.page.evaluate(cssMessen, {}); je[p] = m.felder_klein.map((f) => `${f.s} ${f.px}px`); n += m.felder_klein_n; }
    aus["PR-tl-f-01"] = { felder_unter_16px: n, je }; if (n) rot++; await s.zu();
  }
  { // PR-tl-f-02
    const s = await h.sitzung({ breite: 1440, hoehe: 900 }); let n = 0; const je = {};
    for (const p of ["Controlling", "Leistungsnachweise", "Alle Aufgaben"]) { await s.oeffnen(p); const m = await s.page.evaluate(cssMessen, { max: 40 }); const l = m.kontrast.filter((k) => /muted|ln-card-tag|datum-anzeige/.test(k.s)); je[p] = l.map((k) => `${k.s} ${k.k}:1 ×${k.n}`); n += l.reduce((a, k) => a + k.n, 0); }
    aus["PR-tl-f-02"] = { texte_unter_4_5: n, je }; if (n) rot++; await s.zu();
  }
  { // PR-tl-f-03
    const s = await h.sitzung({ breite: 820, hoehe: 1180 }); await s.oeffnen("Koordination");
    const l = await s.page.evaluate(() => [...document.querySelectorAll(".mainbar button, .mainbar-tools button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 1 && (r.width < 43.5 || r.height < 43.5); }).map((b) => { const r = b.getBoundingClientRect(); return `${b.tagName.toLowerCase()}.${String(b.className).trim().split(/\s+/).join(".")} ${Math.round(r.width)}×${Math.round(r.height)}`; }));
    aus["PR-tl-f-03"] = { ziele_unter_44: l.length, liste: l }; if (l.length) rot++; await s.zu();
  }
} finally { await h.schluss(); }
console.log(JSON.stringify(aus, null, 1));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ tete: arg("tete", ""), ...aus }, null, 1));
process.exit(rot ? 1 : 0);
