// ============================================================
//  LAUF 4 · K9 · LES ANCRES QUE L'APP BÂTIT, ET QU'AUCUNE TABLE NE PEUT LISTER.
//
//  POURQUOI CE MODULE EXISTE, ET IL N'EXISTE QUE POUR M'EMPÊCHER D'ACCUSER.
//  La table du code (`ANCRES-PAR-VUE-LAUF-4.json`) relève des ancres LITTÉRALES.
//  Or l'app en bâtit aussi : `data-anker={`plan-konflikt-${i}-nimm-meins`}`
//  (PlanKonflikte.jsx:161). Aucun relevé de littéraux ne peut porter ce nom-là,
//  donc `ankerImCode("plan-konflikt-0-nimm-meins")` rend `false` — et ce `false`
//  voulait dire « l'app ne la porte nulle part », ce qui est FAUX ici. Mesuré le
//  15.10 : 13 gestes de la fenêtre tombaient dans ce cas, et mon relevé les
//  routait vers ANC comme des noms inventés.
//
//  CE MODULE NE DIT JAMAIS « L'ANCRE EXISTE ». Il dit seulement « je ne peux pas
//  l'accuser d'être absente » : la différence est tout l'objet. Il ne rend donc
//  qu'un doute, et ce doute est fondé sur un patron du code, jamais sur une
//  ressemblance de mon cru.
//
//  ET LA LIMITE EST DANS LE VERDICT, pas dans un commentaire : un patron qui
//  commence par la variable (`${anker}-zeile`) accepterait n'importe quel nom
//  fini en `-zeile`. Celui-là ne prouve rien et n'est PAS retenu ; le relevé
//  compte combien de patrons ont été écartés pour cette raison, pour qu'on sache
//  ce que la mesure ne couvre pas. La discipline est celle de D2, adoptée par la
//  maison le 15.10 : un chiffre cité sans ses limites est un chiffre dont on ne
//  sait pas ce qu'il vaut.
//
//  Usage : node scripts/v10/lauf4/ecran/ankren-dynamisch.mjs [nom…]
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("../../../../", import.meta.url));
export const QUELL_DIR = join(RACINE, "src");

/** La longueur minimale du préfixe LITTÉRAL d'un patron pour qu'il prouve quelque chose. */
export const MIN_PRAEFIX = 4;

let CACHE = null;

function dateien(dir, raus = []) {
  let eintraege;
  try { eintraege = readdirSync(dir); } catch { return raus; }
  for (const e of eintraege) {
    if (e === "node_modules" || e === "__tests__" || e.startsWith(".")) continue;
    const p = join(dir, e);
    let s;
    try { s = statSync(p); } catch { continue; }
    if (s.isDirectory()) dateien(p, raus);
    else if (/\.(jsx?|tsx?)$/.test(e)) raus.push(p);
  }
  return raus;
}

/**
 * Rend { muster: [{ re, patron, datei, zeile }], verworfen: [{ patron, grund }],
 * stellen: number }. `muster` ne contient que les patrons dont le préfixe
 * littéral atteint `MIN_PRAEFIX` : les autres sont dans `verworfen`, comptés et
 * nommés.
 */
export function dynamischeMuster(dir = QUELL_DIR) {
  if (CACHE && CACHE.dir === dir) return CACHE;
  const muster = [], verworfen = [];
  let stellen = 0;
  for (const datei of dateien(dir)) {
    let text;
    try { text = readFileSync(datei, "utf8"); } catch { continue; }
    if (!text.includes("data-anker={`")) continue;
    const zeilen = text.split("\n");
    for (let i = 0; i < zeilen.length; i++) {
      for (const m of zeilen[i].matchAll(/data-anker=\{`([^`]*)`\}/g)) {
        const patron = m[1];
        stellen++;
        const praefix = patron.split("${")[0];
        if (praefix.length < MIN_PRAEFIX) {
          verworfen.push({ patron, grund: `le patron commence par la variable (préfixe littéral « ${praefix} ») : il accepterait trop de noms` });
          continue;
        }
        // LA VARIABLE VAUT UN SEUL SEGMENT, sans tiret, et cette borne n'est pas
        // cosmétique : avec un `[^"\s]+` gourmand, le patron `plan-konflikt-${i}`
        // (PlanKonflikte.jsx:146) avalait `plan-konflikt-0-nimm-meins` et
        // excusait un nom qu'il ne bâtit pas — un module qui excuse tout ne sert
        // à rien. Avec un segment, c'est le patron voisin de la ligne 161,
        // `plan-konflikt-${i}-nimm-meins`, qui répond, et c'est le bon.
        // LA LIMITE QUI RESTE, dite ici : si la variable contient elle-même un
        // tiret (`${a}` = `ma-xyz`), le patron n'excuse pas, et je peux donc
        // encore accuser à tort. Le relevé en dit le compte, il ne le cache pas.
        const quelle = patron.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\$\\\{[^}]*\\\}/g, "[^\"\\s-]+");
        muster.push({ re: new RegExp(`^${quelle}$`), patron, datei: datei.slice(RACINE.length), zeile: i + 1 });
      }
    }
  }
  return (CACHE = { muster, verworfen, stellen, dir, da: stellen > 0 });
}

/**
 * « Puis-je accuser ce nom d'être absent de l'app ? » Rend le patron qui
 * l'excuse, ou `null` quand aucun ne le fait. JAMAIS un `true` : l'appelant doit
 * lire le patron et sa ligne, et c'est voulu — un doute se cite.
 */
export function ankerVielleichtDynamisch(nom, tab = null) {
  const s = String(nom || "").trim();
  if (!s) return null;
  const t = tab || dynamischeMuster();
  return t.muster.find((m) => m.re.test(s)) || null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const t = dynamischeMuster();
  console.log(`${t.stellen} ancre(s) bâtie(s) dans le code ; ${t.muster.length} patron(s) retenu(s), ${t.verworfen.length} écarté(s) comme trop larges`);
  for (const n of process.argv.slice(2)) {
    const m = ankerVielleichtDynamisch(n, t);
    console.log(`  ${n} → ${m ? `peut-être bâtie par « ${m.patron} » (${m.datei}:${m.zeile})` : "aucun patron ne l'excuse"}`);
  }
  if (process.argv.length <= 2) for (const m of t.muster.slice(0, 10)) console.log(`        ${m.patron}   (${m.datei}:${m.zeile})`);
  process.exit(0);
}
