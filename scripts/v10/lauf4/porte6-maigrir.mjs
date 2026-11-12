// ============================================================
//  LAUF 4 · PORTE 6 — LA LISTE MAIGRIT (M7, garde debout du 12.10 soir).
//
//  Le concept (§12 décision 4, §2 précision 3) : une exclusion n'existe que
//  signée, ligne par ligne avec son motif. le propriétaire a délégué la signature des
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
//  le propriétaire a posée ailleurs (« une mesure faite dans la demo peut inventer un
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
import { pathToFileURL } from "node:url";
import { liesDrehbuch, RACINE, DREHBUCH_DIR } from "./geste-schema.mjs";

const LISTE_PFAD = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "PORTE-6-AUSSCHLUSS-LISTE.json");

/** LA RÈGLE, exportée pour que le banc la JOUE au lieu de la recopier : un
 *  geste est mort si banc.spielbar === false ET ecran.spielbar === false —
 *  les deux posés, les deux faux. Tout le reste (non mesuré, ou vivant d'un
 *  côté au moins) est vivant : compter mort un geste qu'on n'a pas encore
 *  tranché inventerait un défaut. */
export const estMort = (g) => !!(g.banc && g.banc.spielbar === false && g.ecran && g.ecran.spielbar === false);

/** element (« funktion:… », « tor:… », …) -> { vivants: [ids], morts: [ids] }.
 *  Un élément couvert par AU MOINS UN geste vivant quitte la liste, même s'il
 *  est aussi couvert par des morts : c'est le vivant qui compte, jamais le
 *  rapport des deux. */
export function construireIndex(gesten) {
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

/** LA MISE À JOUR, pure et exportée : rend le fichier NEUF à écrire, sans
 *  jamais y toucher elle-même. APPEND-ONLY au schéma — c'est la garde de ce
 *  lot, trouvée en la commettant presque le 13.10 : un premier essai
 *  écrivait `sortis_<date>` à chaque tour, et un tour sans rien à sortir
 *  aurait effacé la preuve d'un tour d'avant. `sorties` est donc un JOURNAL
 *  qui ne reçoit qu'une entrée nouvelle, jamais réécrit : ce qui y était hier
 *  y reste aujourd'hui, et `historique` (l'incident et sa réparation) n'est
 *  même pas regardé ici — il traverse par le simple `...liste`. */
export function construireMiseAJour({ liste, restent, sortent, gestenTotal, gestenMorts, jour }) {
  // sorten se recalcule depuis ce qui RESTE : un total qui ne compte plus
  // ce qu'il contient est exactement le chiffre périmé que la maison refuse.
  const sorten = {};
  for (const e of restent) { const p = e.element.split(":")[0]; sorten[p] = (sorten[p] || 0) + 1; }
  const sorties = Array.isArray(liste.sorties) ? [...liste.sorties] : [];
  if (sortent.length) sorties.push({ quand: jour || new Date().toISOString().slice(0, 10), elements: sortent });
  return { ...liste, gemessen: new Date().toISOString().slice(0, 16), elemente: restent,
    summe: { ...(liste.summe || {}), gesten: gestenTotal, gestenMorts, elemente: restent.length, sorten },
    sorties };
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
    const neu = construireMiseAJour({ liste, restent, sortent, gestenTotal, gestenMorts });
    writeFileSync(LISTE_PFAD, JSON.stringify(neu, null, 1) + "\n", "utf8");
    console.log(`Écrit : ${LISTE_PFAD} (${restent.length} éléments restants).`);
  } else {
    console.log("(lecture seule — relancer avec --ecrire pour appliquer)");
  }
}

// N'appelle main() QUE si ce fichier est le point d'entrée réel (node
// porte6-maigrir.mjs…) — jamais à l'import depuis un banc, qui sinon
// écrirait sur le registre partagé à chaque lecture du module.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
