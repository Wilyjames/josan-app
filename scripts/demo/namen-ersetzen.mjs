// ============================================================
//  LES NOMS DE LA DÉMONSTRATION SONT INVENTÉS. (Wortlaut 350, 02.10.2026 :
//  « Remplace avec des noms inventés ».)
//
//  LE FAIT. `demoData()` et ses semis portaient cinq noms réels. Le Tutorial y
//  fait s'exercer CHAQUE Mitarbeiter ; un nom réel sur des faits inventés ne se
//  montre pas à toute la maison. Les noms inventés gardent les mêmes initiales,
//  la même longueur et le même ordre alphabétique que les anciens, pour que ni
//  une pastille d'initiales, ni un tri, ni une coupure ne change.
//
//  12.11.2026 (M2, train 36) — CE SCRIPT NE PORTE PLUS AUCUN NOM. La règle du
//  dépôt interdit tout nom de personne : la liste [ancien → inventé] vit HORS du
//  dépôt, dans la table de `scripts/noms-ersetzen.mjs` (même format, mêmes
//  bords de mot, mêmes formes collées). Ce script n'en est plus que l'enveloppe
//  pour `src/` (sans `src/diagnose`, régénéré par la chaîne).
//  SANS TABLE, IL S'ARRÊTE EN ERREUR ET NE FAIT RIEN.
//
//    node scripts/demo/namen-ersetzen.mjs --tabelle <fichier hors dépôt>            → remplace, et compte
//    node scripts/demo/namen-ersetzen.mjs --tabelle <fichier hors dépôt> --pruefen  → compte seulement (code 1 s'il en reste)
//    (ou la variable JOSAN_NAMEN_TABELLE à la place de --tabelle)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { tabelleLesen, plan, ersetzen } from "../noms-ersetzen.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = path.join(WURZEL, "src");
export const TABELLE_ENV = "JOSAN_NAMEN_TABELLE";

/** Le plan de remplacement, lu dans la table hors dépôt. Sans table : erreur, rien n'est fait. */
export function planLaden(pfad = process.env[TABELLE_ENV]) {
  if (!pfad) throw new Error(`namen-ersetzen : table hors dépôt manquante (--tabelle <fichier> ou ${TABELLE_ENV}) — rien n'est fait`);
  const abs = path.resolve(pfad);
  if (abs.startsWith(WURZEL + path.sep)) throw new Error("namen-ersetzen : la table est DANS le dépôt — refusé (elle porte les vrais noms)");
  return plan(tabelleLesen(abs));
}

/** Remplace dans un texte ; rend le texte et le nombre de remplacements. */
export function ersetze(text, p = planLaden()) {
  const r = ersetzen(text, p);
  let n = 0; for (const k of r.je.values()) n += k;
  return { text: r.text, n };
}

function dateien(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    // `src/diagnose` porte des registres RÉGÉNÉRÉS par la chaîne à partir des
    // recettes d'écran du staging, qui nomment les personnes de CE sol : les
    // réécrire ici serait défait au tour suivant, et fausserait le registre.
    if (e.name === "node_modules" || (e.name === "diagnose" && dir === SRC)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) dateien(p, out);
    else if (/\.(js|jsx|mjs|json|css|md|txt)$/.test(e.name)) out.push(p);
  }
  return out;
}

const direkt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) {
  const nurPruefen = process.argv.includes("--pruefen");
  const i = process.argv.indexOf("--tabelle");
  let p;
  try { p = planLaden(i > 0 ? process.argv[i + 1] : undefined); } catch (e) { process.stderr.write(e.message + "\n"); process.exit(2); }
  let gesamt = 0; let betroffen = 0;
  for (const f of dateien(SRC)) {
    const alt = fs.readFileSync(f, "utf8");
    const { text, n } = ersetze(alt, p);
    if (!n) continue;
    gesamt += n; betroffen += 1;
    if (!nurPruefen) fs.writeFileSync(f, text, "utf8");
  }
  process.stdout.write(`${nurPruefen ? "gefunden" : "ersetzt"}: ${gesamt} Stellen in ${betroffen} Dateien\n`);
  if (nurPruefen && gesamt) process.exit(1);
}
