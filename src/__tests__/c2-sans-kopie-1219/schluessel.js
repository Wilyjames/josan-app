// C2-SANS-KOPIE (I159) — les clés V2 lues par src/ et les profils, repris de C2-AUS-OCTET-GLOBAL (même règle : toutes les
// chaînes « concept:v2_… » hors tests, hors paie, + les clés de C2-ZUGANG écrites par concaténation). Aucun fichier de paie
// n'est lu : ils sont écartés AVANT toute lecture.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();

export const PROFILE = {
  "Büro": { role: "disposition", drole: "chefin" },
  "Disponent": { role: "disposition", drole: "einsatzleiter" },
  "Mitarbeiter": { role: "mitarbeiter", drole: "mitarbeiter" },
};

const ZUGANG_ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_mz_1217", "ecran_nutzen_1219",
  "ecran_selbst_1217", "ecran_stadt_1217", "ecran_tafel_1219", "ecran_terrain_1217", "ecran_vergleich_1217", "ecran_wochenplan_1217", "ergebnis_1218",
  "inverse_1219", "krise_voll_1218", "libellen_1218", "messen_1219", "niveau4_1219", "pilot_1219", "ressourcen_1219", "selbst_faelle_1217", "warum_1218"];

export const LOHN = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|\/modules\/lohn\/|\/lib\/lohn/i;   // I154j : /i (LohnAusgleichHinweis.jsx, LohnkostenAblage.jsx…)

/** Toutes les clés V2 lues par src/ (hors tests, hors paie), triées. */
export function c2Schluessel() {
  const s = new Set(ZUGANG_ALLE.map((k) => `concept:v2_${k}`));
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(WURZEL, p).split(path.sep).join("/");
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      // I158i : LOHN tient compte de la casse ; « LohnAusgleichHinweis.jsx » était lu. Test insensible à la casse AVANT la lecture (COORD 08:41Z).
      if (!/\.(m?js|jsx)$/.test(e.name) || /\.test\./.test(e.name) || LOHN.test(rel) || /(^|\/)lohn/i.test(rel)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) s.add(m[0]);
    }
  };
  gehen(path.join(WURZEL, "src"));
  return [...s].sort();
}
