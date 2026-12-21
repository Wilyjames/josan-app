// C2-VSK (I150k, compte 2) — la garde de paie et la liste des clés V2 de la scène (copie de c2-sans-kopie-1219/schluessel.js
// c2Schluessel, le nom testé AVANT toute lecture). Aucun écran importé : _scene.jsx (jsdom) et _chromium-serie.js (node) s'en servent.
import fs from "node:fs";
import path from "node:path";

// --- PAIE : copies exactes de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs (vérifiées comme texte par ohne-paie-1219) ---
export const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
export const istPaie = (rel) => PAIE_NAME.test(rel) || /(^|\/)lohn/i.test(rel);   // + « lohn » en tête de segment, sans casse (LohnAusgleichHinweis.jsx), comme a2fd8eddbf

// --- copie de c2-sans-kopie-1219/schluessel.js (c2Schluessel), le nom testé AVANT la lecture ---
const ZUGANG_ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_mz_1217", "ecran_nutzen_1219",
  "ecran_selbst_1217", "ecran_stadt_1217", "ecran_tafel_1219", "ecran_terrain_1217", "ecran_vergleich_1217", "ecran_wochenplan_1217", "ergebnis_1218",
  "inverse_1219", "krise_voll_1218", "libellen_1218", "messen_1219", "niveau4_1219", "pilot_1219", "ressourcen_1219", "selbst_faelle_1217", "warum_1218"];
/** refus A9 (R2) : exclu par le NOM — le prédicat de paie ET « lohn » n'importe où dans le chemin ENTIER, sans casse. */
export const ausgeschlossen = (rel) => istPaie(rel) || /lohn/i.test(rel);
export function c2Schluessel(wurzel = process.cwd()) {
  const s = new Set(ZUGANG_ALLE.map((k) => `concept:v2_${k}`));
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(wurzel, p).split(path.sep).join("/");
      if (ausgeschlossen(rel)) continue;   // AVANT tout stat ou lecture (refus A9 R2 : /lohn/i sur le chemin entier)
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name) || /\.test\./.test(e.name)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) s.add(m[0]);
    }
  };
  gehen(path.join(wurzel, "src"));
  return [...s].sort();
}

