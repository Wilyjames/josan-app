// N1 (13.12.2026, lot réseau) — LE VOCABULAIRE DES MESSAGES DE REFUS (liste blanche du compteur client_fehler).
// Les mots des messages que le CODE écrit dans les migrations (raise exception '…', message = '…', format('…')),
// pour les migrations ANTÉRIEURES à 20261213600400 (borne fixe : la liste est reproductible, un lot plus récent ne la
// change pas). Un mot d'un message de refus qui n'est pas dans cette liste (un nom, une valeur) devient « … ».
// Sortie : src/lib/fehlerWortschatz.js (client) ; la même liste est recopiée dans 20261213600400 (serveur).
// Usage : node scripts/n1-fehler-wortschatz.mjs [--pruefen]   (--pruefen : n'écrit rien, rend 1 si la liste diffère)
import { istPaieMigration } from "./paie-garde.mjs";   // C 1219d : une migration *lohn* est écartée par son NOM avant lecture
import fs from "node:fs";
import path from "node:path";

export const BORNE = "20261213600400";
export function wortschatz(dir = "supabase/migrations") {
  const w = new Set();
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql") && x < BORNE && !istPaieMigration(path.join(dir, x))).sort()) {
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    const lits = [];
    for (const m of s.matchAll(/raise\s+exception\s+'((?:[^']|'')*)'/gi)) lits.push(m[1]);
    for (const m of s.matchAll(/message\s*=\s*'((?:[^']|'')*)'/gi)) lits.push(m[1]);
    for (const m of s.matchAll(/raise\s+exception\s+using[^;]*?message\s*=\s*format\('((?:[^']|'')*)'/gis)) lits.push(m[1]);
    for (const l of lits) for (const x of l.replace(/''/g, "'").matchAll(/[A-Za-zÄÖÜäöüß]+/g)) w.add(x[0]);
  }
  return [...w].sort();
}
export function alsModul(liste) {
  return "// GÉNÉRÉ par scripts/n1-fehler-wortschatz.mjs — ne pas éditer à la main. N1 (13.12.2026).\n"
    + "// Les mots des messages de refus écrits par le code (migrations < " + BORNE + ") : la liste blanche du compteur\n"
    + "// client_fehler (lib/fehlerZaehler.js meldungSaeubern) ; la même liste vit dans client_fehler_meldung_saeubern.\n"
    + "export const FEHLER_WORTSCHATZ = Object.freeze(" + JSON.stringify(liste) + ");\n";
}
if (process.argv[1] && process.argv[1].endsWith("n1-fehler-wortschatz.mjs")) {
  const ziel = "src/lib/fehlerWortschatz.js";
  const text = alsModul(wortschatz());
  if (process.argv.includes("--pruefen")) process.exit(fs.existsSync(ziel) && fs.readFileSync(ziel, "utf8") === text ? 0 : 1);
  fs.writeFileSync(ziel, text);
}
