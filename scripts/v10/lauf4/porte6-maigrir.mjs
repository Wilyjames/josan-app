// ============================================================
//  LAUF 4 · PORTE 6 — LA LISTE MAIGRIT (M7, garde debout du 12.10 soir).
//
//  Le concept (§12 décision 4, §2 précision 3) : une exclusion n'existe que
//  signée, ligne par ligne avec son motif. Wilfrid a délégué la signature des
//  226 éléments d'origine (commit 0a8d30c99, « le reste tu decides selon ton
//  vorschlag ») À LA CONDITION que « une ligne SORT de la liste sans nouvelle
//  signature dès qu'un lot rend un geste jouable qui la couvre ». Ce script
//  tient cette condition, soir après soir : il rejoue la MÊME méthode que
//  celle décrite par `quelle` dans le fichier lui-même (« liesDrehbuch sur la
//  tête courante ; mort = banc.spielbar ET ecran.spielbar faux »), sur le
//  Drehbuch d'AUJOURD'HUI, et retire ce qui a trouvé un geste vivant.
//
//  MORT, EXACTEMENT : un geste est mort si banc.spielbar === false ET
//  ecran.spielbar === false (les deux posés, les deux faux). Un geste encore
//  NON MESURÉ (ni banc ni ecran renseigné) n'est pas mort : il n'a pas encore
//  tranché, et le compter mort inventerait un défaut. C'est la même garde que
//  Wilfrid a posée ailleurs (« une mesure faite dans la demo peut inventer un
//  defaut ») appliquée ici à l'absence de mesure.
//
//  CE QU'IL NE FAIT PAS : il ne touche AUCUN autre fichier, il n'écrit RIEN
//  tant qu'on ne lui demande pas --ecrire, et il ne retire JAMAIS une ligne
//  sans nommer le geste vivant qui la couvre désormais (la preuve).
//
//  Usage :
//    node scripts/v10/lauf4/porte6-maigrir.mjs            (rapport, lecture seule)
//    node scripts/v10/lauf4/porte6-maigrir.mjs --ecrire    (réécrit le fichier)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, RACINE, DREHBUCH_DIR } from "./geste-schema.mjs";

const LISTE_PFAD = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "PORTE-6-AUSSCHLUSS-LISTE.json");

const estMort = (g) => !!(g.banc && g.banc.spielbar === false && g.ecran && g.ecran.spielbar === false);

function construireIndex(gesten) {
  // element (« funktion:… », « tor:… », …) -> { vivants: [ids], morts: [ids] }
  const idx = new Map();
  for (const g of gesten) {
    for (const d of g.deckt || []) {
      if (!idx.has(d)) idx.set(d, { vivants: [], morts: [] });
      idx.get(d)[estMort(g) ? "morts" : "vivants"].push(g.id);
    }
  }
  return idx;
}

export function mesurer({ listePfad = LISTE_PFAD, drehbuchDir = DREHBUCH_DIR } = {}) {
  const liste = JSON.parse(readFileSync(listePfad, "utf8"));
  const { gesten, fehler } = liesDrehbuch(drehbuchDir);
  const idx = construireIndex(gesten);

  const restent = [];
  const sortent = [];
  for (const e of liste.elemente || []) {
    const h = idx.get(e.element);
    if (h && h.vivants.length) {
      sortent.push({ element: e.element, motif: e.motif, preuve_sortie: `couvert par un geste vivant : ${h.vivants[0]}` + (h.vivants.length > 1 ? ` (+${h.vivants.length - 1} autre(s))` : "") });
    } else {
      restent.push(e);
    }
  }
  return { liste, restent, sortent, fehler, gestenTotal: gesten.length, gestenMorts: gesten.filter(estMort).length };
}

function main() {
  const ecrire = process.argv.includes("--ecrire");
  const { liste, restent, sortent, fehler, gestenTotal, gestenMorts } = mesurer();

  console.log(`Drehbuch relu : ${gestenTotal} gestes, ${gestenMorts} morts (fehler schéma : ${fehler.length}).`);
  console.log(`Liste avant : ${(liste.elemente || []).length} éléments.`);
  console.log(`Sortent (geste vivant trouvé) : ${sortent.length}`);
  for (const s of sortent) console.log(`  - ${s.element} — ${s.preuve_sortie}`);
  console.log(`Restent (toujours couverts par des morts seuls, ou par rien) : ${restent.length}`);

  if (ecrire) {
    // sorten se recalcule depuis ce qui RESTE : un total qui ne compte plus
    // ce qu'il contient est exactement le chiffre périmé que la maison refuse.
    const sorten = {};
    for (const e of restent) { const p = e.element.split(":")[0]; sorten[p] = (sorten[p] || 0) + 1; }
    // `sorties` est un JOURNAL qui s'ajoute, jamais un champ qu'on réécrit : un
    // tour sans rien à sortir ne doit pas effacer la preuve d'un tour d'avant
    // (mesuré ici même, le 13.10 : un premier essai avait écrasé la trace du
    // 12.10 avec un tableau vide). On n'ajoute une entrée que s'il y a quelque
    // chose à dire.
    const jour = new Date().toISOString().slice(0, 10);
    const sorties = Array.isArray(liste.sorties) ? [...liste.sorties] : [];
    if (sortent.length) sorties.push({ quand: jour, elements: sortent });
    const neu = { ...liste, gemessen: new Date().toISOString().slice(0, 16), elemente: restent,
      summe: { ...(liste.summe || {}), gesten: gestenTotal, gestenMorts, elemente: restent.length, sorten },
      sorties };
    writeFileSync(LISTE_PFAD, JSON.stringify(neu, null, 1) + "\n", "utf8");
    console.log(`Écrit : ${LISTE_PFAD} (${restent.length} éléments restants).`);
  } else {
    console.log("(lecture seule — relancer avec --ecrire pour appliquer)");
  }
}

main();
