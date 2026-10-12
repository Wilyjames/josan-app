// ============================================================
//  LAUF 4 · K9 · LE CATALOGUE DES RECETTES, PAR FAMILLE (Wortlaut 540, Wortlaut 541).
//
//  QUESTION DE K7, LE 12.10 : un geste à porte sans recette propre, est-ce que
//  le joueur trouve ses pas ailleurs ? Mesure : 877 gestes convertis, 621 sans
//  pas, mais SEIZE familles seulement (`rz-el-schicht` 77 gestes,
//  `rz-ma-schicht` 77, `rz-el-durchfuehrung` 77…). Écrire 621 listes de pas
//  quand le même geste se répète avec d'autres valeurs n'est pas du travail,
//  c'est de la copie. La maison a d'ailleurs toujours fait l'inverse : une
//  recette PAR FAMILLE (`scripts/v10/schirm/proben/rz-el-schicht.schirm.mjs`),
//  nourrie des valeurs du geste.
//
//  CE CATALOGUE DIT DONC LES PAS UNE FOIS PAR FAMILLE, et le geste n'apporte
//  que ses valeurs. Un fichier par famille :
//    scripts/v10/lauf4/ecran/rezepte/<familie>.json
//    {
//      "familie": "rz-el-schicht",
//      "schirm":  "plan",                    l'écran de départ, si le geste n'en dit pas
//      "braucht": ["maId", "baustelle", "von", "bis"],
//      "toren":   ["planungRepository.writeWeekZusammengefuehrt"],
//      "schritte": [ { "warte": "wochenplan.raster" }, { "fuelle": "k2-name", "wert": "$eingabe.maId" } ],
//      "anmerkung": "d'où viennent ces ancres (la recette de la maison, fichier:ligne)"
//    }
//
//  TROIS GARDES, parce qu'un gabarit appliqué à un geste qu'il ne va pas
//  CLIQUERAIT et donc ÉCRIRAIT :
//  1. l'appariement est NOMMÉ, jamais devine : par `rezept.familie` exacte ;
//     à défaut, par `tor` si UNE SEULE famille déclare ce tor (deux : rien) ;
//  2. le gabarit dit ce qu'il EXIGE du geste (`braucht`) ; une valeur qui
//     manque n'est pas remplacée par du vide : le geste est refusé, cause
//     `rezept`, et la valeur manquante est nommée ;
//  3. la preuve porte le gabarit qui a joué (`lu.rezept` = « katalog:<familie> »),
//     pour qu'un rouge se lise contre le bon gabarit.
//
//  Les ancres d'un gabarit se LISENT dans la recette de la maison de cette
//  famille ; elles ne s'inventent pas. Un gabarit faux est pire qu'un gabarit
//  absent : c'est pourquoi ce dossier naît VIDE, et chaque famille y entre
//  avec sa note d'origine.
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const REZEPTE_DIR = join(dirname(fileURLToPath(import.meta.url)), "rezepte");

/** Les fautes d'un gabarit (vide = utilisable). */
export function pruefeRezept(r, datei = "") {
  const f = [];
  const nenne = (m) => f.push(`${datei}${datei ? " : " : ""}${m}`);
  if (!r || typeof r !== "object") { nenne("le gabarit n'est pas un objet"); return f; }
  if (!/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(String(r.familie || ""))) nenne(`familie invalide : ${r.familie}`);
  if (!Array.isArray(r.schritte) || !r.schritte.length) nenne("schritte est une liste non vide");
  for (const k of ["braucht", "toren"]) if (r[k] !== undefined && !Array.isArray(r[k])) nenne(`${k} est une liste`);
  if (!r.anmerkung) nenne("anmerkung absente : un gabarit dit d'où viennent ses ancres (la recette de la maison, fichier:ligne)");
  return f;
}

/** Lit le catalogue. Rend { rezepte: Map<familie, gabarit>, fehler }. */
export function katalogLesen(dir = REZEPTE_DIR) {
  const rezepte = new Map();
  const fehler = [];
  if (!existsSync(dir)) return { rezepte, fehler };
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    let r;
    try { r = JSON.parse(readFileSync(join(dir, datei), "utf8")); }
    catch (e) { fehler.push(`${datei} : JSON illisible (${e.message})`); continue; }
    const f = pruefeRezept(r, datei);
    if (f.length) { fehler.push(...f); continue; }
    if (`${r.familie}.json` !== datei) fehler.push(`${datei} : le fichier porte le nom de sa famille (${r.familie}.json)`);
    if (rezepte.has(r.familie)) { fehler.push(`${datei} : famille en double (${r.familie})`); continue; }
    rezepte.set(r.familie, r);
  }
  return { rezepte, fehler };
}

/** Les valeurs qu'un gabarit exige et que le geste ne porte pas. */
export function fehlendeWerte(rezept, geste) {
  const e = (geste && geste.eingabe) || {};
  return (rezept.braucht || []).filter((k) => e[k] === undefined || e[k] === null || e[k] === "");
}

/**
 * Le gabarit d'un geste. Rend null si aucun ne le réclame, sinon
 * { rezept, quelle, fehlt } : `fehlt` non vide veut dire « ce gabarit est le
 * bon, mais le geste ne porte pas tout ce qu'il exige ».
 */
export function rezeptFuerGeste(geste, katalog) {
  if (!katalog || !katalog.size) return null;
  const familie = geste && geste.rezept && geste.rezept.familie;
  if (familie && katalog.has(familie)) {
    const r = katalog.get(familie);
    return { rezept: r, quelle: `katalog:${r.familie}`, fehlt: fehlendeWerte(r, geste) };
  }
  if (familie) return null;                                   // la famille est nommée et inconnue : rien ne se devine
  const tor = geste && geste.tor;
  if (!tor) return null;
  const kandidaten = [...katalog.values()].filter((r) => (r.toren || []).includes(tor));
  if (kandidaten.length !== 1) return null;                   // deux gabarits pour une porte : on ne choisit pas
  const r = kandidaten[0];
  return { rezept: r, quelle: `katalog:${r.familie} (par la porte ${tor})`, fehlt: fehlendeWerte(r, geste) };
}
