#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — SONDE 1 : DÉMARRAGE, CONNEXION, CHAQUE ÉCRAN DU MENU.
//  Pour chaque rôle (lohn, verwaltung) × taille (1440×900, 820×1180, 390×844 CPU ×4) × N passages :
//    · masque de connexion (à froid : contexte neuf), connexion → menu utilisable ;
//    · chaque entrée du menu (data-view), 1re ouverture (« froid » : chunk pas encore chargé)
//      puis 2e ouverture (« chaud ») ;
//    · par geste : ms jusqu'au contenu, ms jusqu'au calme, requêtes (n, Ko gz/brut, doublons,
//      profondeur de cascade, ≥ 5 fois la même clé = N+1), chunks (n, Ko brut/gz, noms),
//      commits React, tâches longues > 50 ms (n, somme, max), ms de script.
//  Sortie : docs/PROFILS-1111/mesures/lohn-l-ecrans-<rôle>.json (médiane et pire par chiffre).
//    TZ=UTC node scripts/profils-1111/lohn-l-ecrans.mjs [--rollen lohn,verwaltung] [--geraete 1440,820,390]
//        [--laeufe 5] [--dist <dir>] [--neu-bauen] [--ansichten <regex>] [--aus <dossier>]
//  Code de sortie : 0 = mesuré ; 2 = banc cassé ; 3 = une requête est partie hors 127.0.0.1.
// ============================================================
import path from "node:path";
import { arg, bancOuvrir, zusammen, schreiben, kopf, mediane, pire } from "./lohn-l-banc.mjs";

const ROLLEN = String(arg("rollen", "lohn,verwaltung")).split(",");
const GER = String(arg("geraete", "1440,820,390")).split(",");
const LAEUFE = Number(arg("laeufe", 5));
const AUS = path.resolve(arg("aus", "docs/PROFILS-1111/mesures"));
const NUR = arg("ansichten") ? new RegExp(arg("ansichten")) : null;

let b;
try { b = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
let fremdGesamt = 0;
for (const rolle of ROLLEN) {
  const erg = { ...kopf(), sonde: "lohn-l-ecrans", rolle, geraete: {} };
  for (const g of GER) {
    const laeufe = [];
    for (let i = 0; i < LAEUFE; i++) {
      const s = await b.sitzung(rolle, g);
      const lauf = { boot: s.boot, kalt: {}, warm: {} };
      await s.ruhig(20000, 1500);
      const views = await s.page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view], .side [data-view]")].map((el) => el.getAttribute("data-view")))]);
      // Une entrée du menu ouvre son GROUPE (bande « Zentrale » en haut) : le groupe retient son dernier sous-écran.
      // On clique donc l'entrée du menu PUIS le maillon de la bande — sinon « Lohn & Gehalt » mesurerait Lohn-Monat.
      const klick = (v) => s.page.evaluate(async (v) => { const el = document.querySelector(`nav.side-nav [data-view="${v}"], .side [data-view="${v}"]`); if (!el) return false; el.click();
        await new Promise((r) => requestAnimationFrame(() => r())); const glied = document.querySelector(`.zentrale-glied[data-anker$=".${v}"]`); if (glied && !glied.classList.contains("an")) glied.click(); return true; }, v);
      const da = (v) => `(document.querySelector('.zentrale-glied[data-anker$=".${v}"]') ? !!document.querySelector('.zentrale-glied.an[data-anker$=".${v}"]') : !!document.querySelector('[data-view="${v}"].on')) && ((document.querySelector("main, .main, .content") || document.body).innerText || "").trim().length > 40`;
      for (const phase of ["kalt", "warm"]) {
        for (const v of views) {
          if (NUR && !NUR.test(v)) continue;
          lauf[phase][v] = await s.aktion(v, () => klick(v), da(v));
        }
      }
      lauf.konsole = s.konsole.slice(0, 6); lauf.fremd = s.fremd.length; fremdGesamt += s.fremd.length;
      await s.schliessen();
      laeufe.push(lauf);
      console.error(`${rolle} ${g} passage ${i + 1}/${LAEUFE} : masque ${lauf.boot.maske_ms} ms, connexion ${lauf.boot.anmelden.ms} ms (calme ${lauf.boot.anmelden.ruhig}), ${Object.keys(lauf.kalt).length} écrans`);
    }
    const views = Object.keys(laeufe[0].kalt);
    erg.geraete[g] = {
      masque: { ms: mediane(laeufe.map((l) => l.boot.maske_ms)), ms_pire: pire(laeufe.map((l) => l.boot.maske_ms)), chunks: laeufe[0].boot.maske_chunks, kb_gz: laeufe[0].boot.maske_kb_gz, kb_roh: laeufe[0].boot.maske_kb_roh,
        lt_summe: mediane(laeufe.map((l) => l.boot.maske_lt.summe)), lt_max: pire(laeufe.map((l) => l.boot.maske_lt.max)), namen: laeufe[0].boot.maske_namen },
      connexion: zusammen(laeufe.map((l) => l.boot.anmelden)),
      froid: Object.fromEntries(views.map((v) => [v, zusammen(laeufe.map((l) => l.kalt[v]))])),
      chaud: Object.fromEntries(views.map((v) => [v, zusammen(laeufe.map((l) => l.warm[v]))])),
      console_erreurs: [...new Set(laeufe.flatMap((l) => l.konsole))].slice(0, 8), hors_local: laeufe.reduce((a, l) => a + l.fremd, 0),
    };
  }
  schreiben(path.join(AUS, `lohn-l-ecrans-${rolle}.json`), erg);
  // tableau court sur la sortie standard
  for (const g of GER) { const e = erg.geraete[g]; console.log(`\n${rolle} · ${g} — masque ${e.masque.ms} ms (pire ${e.masque.ms_pire}) · connexion ${e.connexion.ms} ms (pire ${e.connexion.ms_pire}), ${e.connexion.req} req, ${e.connexion.req_kb} Ko gz`);
    console.log("écran".padEnd(16), "froid ms".padStart(9), "pire".padStart(6), "calme".padStart(6), "req".padStart(4), "dbl".padStart(4), "Ko gz".padStart(7), "chunks".padStart(7), "Ko gz".padStart(7), "commits".padStart(8), "LT max".padStart(7), "| chaud ms".padStart(10), "pire".padStart(6), "req".padStart(4), "commits".padStart(8));
    for (const [v, k] of Object.entries(e.froid)) { const w = e.chaud[v] || {};
      console.log(v.padEnd(16), String(k.ms).padStart(9), String(k.ms_pire).padStart(6), String(k.ruhig).padStart(6), String(k.req).padStart(4), String(k.doppelt).padStart(4), String(k.req_kb).padStart(7), String(k.chunks).padStart(7), String(k.chunks_kb_gz).padStart(7), String(k.commits).padStart(8), String(k.lt_max_pire).padStart(7), "|" + String(w.ms).padStart(9), String(w.ms_pire).padStart(6), String(w.req).padStart(4), String(w.commits).padStart(8)); } }
}
await b.schliessen();
if (fremdGesamt) { console.error(`HORS LOCAL : ${fremdGesamt} requête(s) coupée(s) hors 127.0.0.1`); process.exit(3); }
