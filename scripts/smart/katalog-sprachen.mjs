// ============================================================
//  LES SIX LANGUES DU CATALOGUE SMART — INSERTION CIBLÉE.
//
//  07.10.2026, lot C. Les phrases du catalogue (`src/lib/smart/katalog.js`)
//  passent par `tt(e.satz)` : l'allemand est la clé, et les cinq autres
//  langues vivent dans `src/i18n.auto.js`. Le collecteur de la maison
//  (`scripts/complete-i18n.cjs`) ne lit que les chaînes ÉCRITES dans un .jsx ;
//  une phrase qui vient d'une table ne passe pas devant lui. Sans cet outil,
//  le catalogue parlerait allemand aux cinq autres langues sans qu'aucun banc
//  ne rougisse — un manque muet.
//
//  CE QU'IL FAIT, ET RIEN D'AUTRE. Il lit `katalog-sprachen.json`, compare
//  avec ce que `i18n.auto.js` porte déjà, et n'écrit QUE les clés absentes,
//  chacune dans le bloc de sa langue, derrière une ligne de commentaire datée.
//  Une clé déjà traduite n'est jamais réécrite : deux fenêtres travaillent
//  dans ce fichier, et un remplacement écraserait le travail de l'autre.
//
//  SANS --anwenden, IL LIT ET DIT. Aucun tour n'est lancé par `--help`.
//    node scripts/smart/katalog-sprachen.mjs
//    node scripts/smart/katalog-sprachen.mjs --anwenden
//
//  Codes de sortie : 0 lecture ou écriture faite · 1 incident · 2 refus
//  (une phrase du catalogue sans traduction dans la table, ou l'inverse).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "..", "..");
const AUTO = path.join(WURZEL, "src", "i18n.auto.js");
/** La table est écrite en PLUSIEURS fichiers (`katalog-sprachen-1.json`,
 *  `-2.json`, …) : un seul fichier de mille lignes se relit mal, et deux mains
 *  qui l'écrivent en même temps se gênent. Ils se lisent dans l'ordre de leur
 *  nom et se joignent ; une clé en double entre deux fichiers est un refus. */
function tabelleLesen() {
  const dateien = fs.readdirSync(HIER)
    .filter((n) => /^katalog-sprachen-\d+\.json$/.test(n)).sort();
  const alles = {}, doppelt = [];
  for (const n of dateien) {
    const teil = JSON.parse(fs.readFileSync(path.join(HIER, n), "utf8"));
    for (const k of Object.keys(teil)) {
      if (alles[k]) doppelt.push(`${k} (${n})`);
      alles[k] = teil[k];
    }
  }
  if (doppelt.length) throw new Error("clés en double entre les fichiers : " + doppelt.join(", "));
  if (!dateien.length) throw new Error("aucun fichier katalog-sprachen-<n>.json");
  return alles;
}
const LANGS = ["fr", "en", "tr", "pl", "ro"];
const MARKE = "// 07.10.2026 - SMART lot C : le catalogue des phrases de Josan";

/** Les valeurs anciennes dont les signes avaient été retirés, et que le
 *  catalogue a fait apparaître : en posant « évitable » et « Obsłuż », leurs
 *  jumelles nues sont devenues candidates au banc n337. Une digue ne monte
 *  jamais, et on ne contourne pas un banc : on répare le mot. Le remplacement
 *  n'a lieu que si le texte mesuré est encore là, au caractère près. */
const KORREKTUREN = [
  ["evitable avec un covoiturage", "évitable avec un covoiturage"],
  ["Obsluz razem", "Obsłuż razem"],
];

/** Les clés que l'écran du catalogue donne à `tt`. Lues DANS le code, jamais
 *  recopiées : si une phrase est ajoutée à la table du catalogue, elle entre
 *  ici le jour même, et l'outil dit qu'elle n'a pas encore ses cinq langues. */
async function schluesselAusCode() {
  const k = await import(path.join(WURZEL, "src", "lib", "smart", "katalog.js").replace(/\\/g, "/").replace(/^([A-Za-z]):/, "file:///$1:"));
  const feste = [
    "Was kann ich dich fragen?", "Sätze für dein Profil", "davon schon lesbar",
    "Suchen …", "Im Katalog suchen", "Auch zeigen, was mein Profil nicht darf",
    "Kein Satz passt zu dieser Suche.", "Auftrag", "Frage", "noch nicht lesbar",
    "Der Satz steht im Katalog, Josan kann ihn noch nicht lesen.", "Das kann:",
    "niemand", "Mitarbeiter",
  ];
  return [...new Set([
    ...k.SMART_DOMAENEN.map((d) => d.titel),
    ...k.SMART_KATALOG.map((e) => e.satz),
    ...feste,
  ])];
}

/** Ce que `i18n.auto.js` porte déjà, par langue. */
async function schonDa() {
  const mod = await import(AUTO.replace(/\\/g, "/").replace(/^([A-Za-z]):/, "file:///$1:"));
  return mod.default || {};
}

/** La ligne d'une clé dans un bloc de langue, écrite comme le fichier l'écrit. */
const zeile = (schluessel, wert) =>
  `    ${JSON.stringify(schluessel)}: ${JSON.stringify(wert)},`;

function einfuegen(text, lang, zeilen) {
  const kopf = new RegExp(`\\n  "${lang}": \\{\\n`);
  const treffer = kopf.exec(text);
  if (!treffer) throw new Error(`bloc de langue introuvable : ${lang}`);
  const stelle = treffer.index + treffer[0].length;
  return text.slice(0, stelle) + `    ${MARKE}\n` + zeilen.join("\n") + "\n" + text.slice(stelle);
}

async function lauf() {
  const anwenden = process.argv.includes("--anwenden");
  const tabelle = tabelleLesen();
  const schluessel = await schluesselAusCode();
  const vorhanden = await schonDa();

  const ohneTabelle = schluessel.filter((s) => !tabelle[s]);
  const ohneCode = Object.keys(tabelle).filter((s) => !schluessel.includes(s));

  //  Ce qui se pose : TOUT ce que la table porte et que le dictionnaire n'a
  //  pas encore. Les phrases du catalogue en sont le gros, mais une table peut
  //  aussi porter un texte né dans une autre logique (`modules/*/**.js`) que le
  //  collecteur de .jsx ne voit pas davantage — le laisser dehors reviendrait à
  //  connaître un manque et à ne pas le combler.
  const alleSchluessel = [...new Set([...schluessel, ...Object.keys(tabelle)])];
  const fehlend = {};
  for (const lang of LANGS) {
    fehlend[lang] = alleSchluessel.filter((s) => tabelle[s] && !(vorhanden[lang] || {})[s]);
  }

  console.log(`clés du catalogue : ${schluessel.length}`);
  console.log(`sans traduction dans la table : ${ohneTabelle.length}`);
  if (ohneTabelle.length) console.log("  " + ohneTabelle.slice(0, 12).join("\n  "));
  if (ohneCode.length) console.log(`dans la table mais plus dans le code : ${ohneCode.length}`);
  for (const lang of LANGS) console.log(`  ${lang} : ${fehlend[lang].length} à poser`);

  if (!anwenden) {
    console.log("lecture seule ; rien n'est écrit (ajouter --anwenden)");
    process.exit(ohneTabelle.length ? 2 : 0);
  }
  if (ohneTabelle.length) {
    console.log("REFUS : des phrases du catalogue n'ont pas leurs cinq langues dans la table.");
    process.exit(2);
  }

  //  LES DEUX RÉPARATIONS QUE LA DIGUE n337 A FAIT APPARAÎTRE. En posant les
  //  mots accentués du catalogue (« évitable », « Obsłuż »), le dictionnaire a
  //  révélé deux valeurs plus anciennes dont les signes avaient été retirés :
  //  elles sont devenues candidates au banc n337, et une digue ne monte jamais.
  //  On ne les contourne pas, on les répare — et seulement si elles portent
  //  encore EXACTEMENT le texte mesuré, pour ne jamais écraser un voisin.
  let text = fs.readFileSync(AUTO, "utf8");
  for (const [alt, neu] of KORREKTUREN) {
    const alte = `: ${JSON.stringify(alt)},`;
    if (!text.includes(alte)) { console.log(`correction sautée, le texte mesuré n'est plus là : ${alt}`); continue; }
    text = text.replace(alte, `: ${JSON.stringify(neu)},`);
    console.log(`corrigé : ${alt} → ${neu}`);
  }
  let gesamt = 0;
  for (const lang of LANGS) {
    const zeilen = fehlend[lang].map((s) => zeile(s, tabelle[s][lang]));
    if (!zeilen.length) continue;
    text = einfuegen(text, lang, zeilen);
    gesamt += zeilen.length;
  }
  if (!gesamt) { console.log("rien à poser"); process.exit(0); }
  fs.writeFileSync(AUTO, text, "utf8");
  console.log(`posé : ${gesamt} traductions dans ${AUTO}`);
  process.exit(0);
}

lauf().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
