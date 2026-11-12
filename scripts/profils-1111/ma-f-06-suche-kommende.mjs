#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · M2.p-ma-f · PR-ma-f-06 — SONDE (juge au navigateur).
//  Téléphone 390×844, compte Mitarbeiter, mer. 11.11.2026. Le Plan montre KW 47 (16.11 et 17.11) : « 2 Schichten warten
//  auf deine Antwort ». Menu du profil → Suchen → le nom de la Baustelle.
//  Attendu : les Schichten de KW 47 sont trouvées (le Mitarbeiter cherche d'abord où il va), à venir avant le passé.
//  Obtenu sur la candidate du train 30 : 9 résultats, seulement des Schichten CONFIRMÉES (13.07 … 10.11), aucune de KW 47 :
//  `src/components/MaSearch.jsx:34` saute toute Schicht dont `wirk.zaehlt` est faux, et une Schicht non confirmée
//  (woche.js:114 NICHT_BESTAETIGT) ne « compte » pas — le commentaire ne voulait écarter que les stornierte (n°116).
//    node scripts/profils-1111/ma-f-06-suche-kommende.mjs [--dist <dir>]     Sortie 0 = vert ; 1 = rouge ; 2 = banc cassé.
// ============================================================
import { bancOuvrir } from "./ma-f-banc.mjs";

let banc;
try { banc = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
const { page } = await banc.ma({ largeur: 390, hauteur: 844 });
await page.getByRole("button", { name: /Nächste Woche/ }).first().click(); await page.waitForTimeout(900);
const imPlan = await page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].length);
const baustelle = await page.evaluate(() => (document.querySelector('[data-anker="ma-plan-karte"]')?.innerText.split("\n").find((z) => /Gbf|Baustelle|[A-Z][a-z]+ /.test(z) && !/\d\d:\d\d/.test(z)) || "").trim());
await page.click('[data-anker="ma-kopf-menu"]'); await page.waitForTimeout(500);
await page.getByText(/^Suchen$/).first().click(); await page.waitForTimeout(600);
await page.fill(".mx-sheet.on input", baustelle.slice(0, 9)); await page.waitForTimeout(800);
const treffer = await page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-suche-treffer"] > *')].map((e) => (/(\d\d\.\d\d)\.\d\d/.exec(e.innerText) || [])[1]).filter(Boolean));
const kw47 = treffer.filter((d) => d === "16.11" || d === "17.11").length;
console.log(JSON.stringify({ kartenKw47ImPlan: imPlan, requeteLongueur: baustelle.slice(0, 9).length, treffer: treffer.length, dates: treffer, kw47, etrangeres: banc.stat.etrangeres }));
const vert = imPlan > 0 && kw47 >= 1 && treffer[0] !== "13.07";
console.log(vert ? "VERT" : "ROUGE : les Schichten à venir (non confirmées) manquent à la recherche, le passé vient d'abord");
await banc.fermer();
process.exit(vert ? 0 : 1);
