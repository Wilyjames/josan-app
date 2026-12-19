// ============================================================
//  LES NOMS DE LA DÉMONSTRATION SONT INVENTÉS. (Wortlaut 350, 02.10.2026 :
//  « Remplace avec des noms inventés ».)
//
//  LE FAIT. `demoData()` et ses semis portaient cinq noms réels. Tant que la
//  démonstration n'était ouverte qu'au Master, cela passait ; le Tutorial y
//  fait s'exercer CHAQUE Mitarbeiter, sous le nom de l'un d'eux, avec des
//  heures et des demandes inventées. Un nom réel sur des faits inventés ne
//  se montre pas à toute la maison.
//
//  CE QUE FAIT CE SCRIPT. Il remplace les cinq noms partout sous `src/`,
//  dans leurs trois casses, mot entier seulement. Les nouveaux noms gardent
//  les mêmes initiales, la même longueur et le même ordre alphabétique, pour
//  que ni une pastille d'initiales, ni un tri, ni une coupure ne change.
//  Il est REJOUABLE : après la fusion d'une branche qui porte encore les
//  anciens noms, on le relance, et un second passage ne change rien.
//
//  Il ne touche ni `scripts/` ni `docs/` : les recettes d'écran visent le
//  sol de staging, qui a ses propres personnes, et les preuves rangées sont
//  de l'histoire.
//
//    node scripts/demo/namen-ersetzen.mjs            → remplace, et compte
//    node scripts/demo/namen-ersetzen.mjs --pruefen  → compte seulement (code 1 s'il en reste)
// ============================================================
import { gardeFs } from "../paie-garde.mjs"; import fsRoh from "node:fs"; const fsG = gardeFs(fsRoh); const fs = fsG;
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = path.join(WURZEL, "src");

/** [ancien, nouveau], prénom puis nom. */
export const PAARE = Object.freeze([
  ["Daniel", "Dorian"], ["Hebinger", "Hellmann"],
  ["Teddy", "Timon"], ["Noumsi", "Neuber"],
  ["Franck", "Fabian"], ["Nami", "Nack"],
  ["Mesut", "Milan"], ["Akbas", "Alder"],
  ["Bertan", "Bertil"], ["Bogazkaya", "Bornemann"],
]);

/** « nami » en minuscules est un mot polonais (« z nami ») : il ne se remplace
 *  que collé au prénom, dans un identifiant. */
const NUR_IM_VERBUND = new Set(["nami"]);

function regeln() {
  const out = [];
  for (const [alt, neu] of PAARE) {
    // Pas de `\b` : il tient le tiret bas pour une lettre (« _Daniel » restait),
    // et « \tDaniel » dans une source colle le nom au « t » de l echappement.
    // On borne par la CASSE : la forme a majuscule initiale ne continue pas en
    // minuscule ; la forme capitale n est pas au milieu de capitales ; la forme
    // minuscule n est pas au milieu de minuscules.
    out.push([new RegExp(alt + "(?![a-zà-ÿ])", "g"), neu]);
    out.push([new RegExp("(?<![A-Z])" + alt.toUpperCase() + "(?![A-Z])", "g"), neu.toUpperCase()]);
    const klein = alt.toLowerCase();
    if (!NUR_IM_VERBUND.has(klein)) out.push([new RegExp("(?<![a-zà-ÿ])" + klein + "(?![a-zà-ÿ])", "g"), neu.toLowerCase()]);
  }
  out.push([/\b(fabian|franck)([-_.])nami\b/g, "fabian$2nack"]);
  return out;
}

/** Remplace dans un texte ; rend le texte et le nombre de remplacements. */
export function ersetze(text) {
  let n = 0; let s = text;
  for (const [re, neu] of regeln()) s = s.replace(re, (...m) => { n += 1; return typeof neu === "string" && neu.includes("$2") ? "fabian" + m[2] + "nack" : neu; });
  return { text: s, n };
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
  let gesamt = 0; let betroffen = 0;
  for (const p of dateien(SRC)) {
    const alt = fs.readFileSync(p, "utf8");
    const { text, n } = ersetze(alt);
    if (!n) continue;
    gesamt += n; betroffen += 1;
    if (!nurPruefen) fs.writeFileSync(p, text, "utf8");
  }
  process.stdout.write(`${nurPruefen ? "gefunden" : "ersetzt"}: ${gesamt} Stellen in ${betroffen} Dateien\n`);
  if (nurPruefen && gesamt) process.exit(1);
}
