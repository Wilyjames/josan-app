// Sonde jetable : traduit les mots allemands qui subsistent dans le contenu
// des notices, en reprenant les libelles de l'application.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");
const M = {
  "durchgeführt": "réalisé", "Durchgeführt": "Réalisé", "DURCHGEFÜHRT": "RÉALISÉ",
  "geprüft": "contrôlé", "Geprüft": "Contrôlé", "GEPRÜFT": "CONTRÔLÉ",
  "bestätigt": "confirmé", "Bestätigt": "Confirmé", "BESTÄTIGT": "CONFIRMÉ",
  "bestätigen": "confirmer", "überfällig": "en retard", "Überfällig": "En retard",
  "ÜBERFÄLLIG": "EN RETARD", "BERFÄLLIG": "EN RETARD", "berfällig": "en retard",
  "prüfen": "vérifier", "PRÜFEN": "VÉRIFIER", "PRÜFUNG": "CONTRÔLE",
  "fällig": "échu", "demnächst": "prochainement", "zurückgebracht": "rapporté",
  "zurücknehmen": "reprendre", "zurück": "retour", "verfügbar": "disponible",
  "VERFÜGBAR": "DISPONIBLE", "Verfügbar": "Disponible", "gültig": "valide",
  "gelöscht": "supprimé", "hinzufügen": "ajouter", "Rückmeldungen": "Retours",
  "LÄUFT": "EN COURS", "läuft": "en cours", "grün": "vert", "früheren": "antérieur",
  "draußen": "à l'extérieur", "gleichmäßig": "uniformément", "unnötig": "inutile",
  "FÜHRERSCHEIN": "PERMIS DE CONDUIRE",
};
const paires = Object.entries(M).sort((a, b) => b[0].length - a[0].length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let n = 0;
for (const f of readdirSync(DIR)) {
  if (!f.endsWith(".mjs")) continue;
  const p = resolve(DIR, f);
  let s = readFileSync(p, "utf8");
  for (const [de, fr] of paires) {
    const re = new RegExp(`(^|[^\\wÀ-ÿ-])(${esc(de)})(?![\\wÀ-ÿ-])`, "g");
    s = s.replace(re, (t, a) => { n++; return a + fr; });
  }
  writeFileSync(p, s, "utf8");
}
console.log(n, "remplacements");
