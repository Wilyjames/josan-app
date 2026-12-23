// ============================================================
//  A1-WOCHENPLAN · 23.12.2026 — « ERSATZ VORBEREITEN » DIT LE REPOS MANQUANT DÈS LA LISTE (clé ketten:ersatz_ruhe_1223, AUS).
//  Quelqu'un qui finit sa nuit à 06:00 était proposé en vert, « frei », pour 07:00 ; « weniger als 11 Stunden Ruhe » ne
//  se lisait qu'APRÈS l'avoir choisi. AN : chaque candidat est posé à l'essai sur la case de l'absent et jugé par la
//  MÊME règle que la porte ArbZG (`arbzgSchreibPruefung`, semaines voisines comprises) ; un constat s'écrit sous son nom
//  et il passe derrière les autres. Personne ne disparaît, rien n'est interdit : la porte ArbZG garde ses propres clés.
//  AUS (absente, autre valeur, carte illisible) : la liste d'hier. Rien n'est écrit.
//  Fiche : docs/schalter/ketten-ersatz-ruhe-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { arbzgSchreibPruefung, wochenNachbarn } from "../../lib/arbzgSchreiben.js";
import { wocheMitZelle } from "../assistent/arbzgZelle.js";

export const ERSATZ_RUHE = "ketten:ersatz_ruhe_1223";
export function ersatzRuheAn() { try { return schalterAn(ERSATZ_RUHE) === true; } catch { return false; } }

export const RUHE_WORT = Object.freeze({ ruhe: "weniger als 11 Stunden Ruhe", tag_plafond: "mehr als 10 Stunden Arbeit" });

/** La liste des candidats, chacun avec `arbzg` (les règles enfreintes) ; ceux qui en ont une passent derrière. */
export function kandidatenMitRuhe(lage, { woche = null, wochen = null, kontext = null } = {}) {
  const k = kontext || {};
  if (!lage || !Array.isArray(lage.kandidaten) || !woche || ![k.block, k.tag, k.pi].every(Number.isInteger)) return lage;
  // La case se juge avec le SEUL remplaçant : l'absent n'y travaille plus, sous aucun de ses deux noms.
  const leer = ["gemeldet", "abgerechnet", "maId", "abMaId"].reduce((w, f) => wocheMitZelle(w, k.block, k.pi, k.tag, f, ""), woche);
  const nachbarn = wochenNachbarn(wochen, woche);
  const liste = lage.kandidaten.map((x) => {
    const { verstoesse } = arbzgSchreibPruefung({ alt: leer, neu: wocheMitZelle(leer, k.block, k.pi, k.tag, "gemeldet", x.name), ...nachbarn });
    return { ...x, arbzg: [...new Set(verstoesse.flatMap((v) => v.regeln))] };
  });
  return { ...lage, kandidaten: [...liste.filter((x) => !x.arbzg.length), ...liste.filter((x) => x.arbzg.length)] };
}
