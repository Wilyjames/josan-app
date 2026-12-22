// ============================================================
//  HOTFIX 15.12 (hotfix:lesbar_1215) — Leitstand › Lage : la base des pourcentages, en mots. Affichage seul.
//  « Gewicht der Profile » : la part de la Lücke portée par un profil = (sa perte + ce qu'il bloque au-delà du Soll admis)
//  / la somme de tous — le calcul de leitstand/kette.js#profilSollAusGesamt relu, pas refait autrement : ici seulement le
//  numérateur et le dénominateur qu'il a déjà, écrits « 120 von 200 Std Lücke · KW 50 ».
// ============================================================
import { basisText, kwText } from "../../../lib/hotfixLesbar1215.js";

const traegt = (o) => (o.blockiert_soll_quelle === "leitung" ? Math.max(0, (o.blockiert_h || 0) - (o.blockiert_soll_h || 0)) : (o.blockiert_h || 0));
const last = (o) => (Number(o.verlust_h) || 0) + traegt(o);

/** « 120 von 200 Std Lücke · KW 50 » pour la ligne `g` parmi `alle` (les profils affichés et ceux qui ne pèsent rien). */
export function gewichtBasis(g, alle = [], montag = null, chiffres = undefined) {
  const summe = (alle || []).reduce((s, o) => s + last(o), 0);
  if (!(summe > 0)) return "";
  const t = basisText(last(g), summe, "");   // « 120 von 200 Std » (+ « · wenig Daten »)
  const [kern, ...rest] = t.split(" · ");
  if (chiffres) return [`${kern} Lücke${gewichtBasisZusatz({ verlust: (alle || []).reduce((s, o) => s + (Number(o.verlust_h) || 0), 0), blockiert: (alle || []).reduce((s, o) => s + traegt(o), 0), kw: [kwText(montag), chiffres.bisGestern ? (einFensterAn() ? BIS_JETZT : "bis gestern") : ""].filter(Boolean).join(", "), ab: chiffres.ab || "" })}`, ...rest].filter(Boolean).join(" · ");   // L5 hotfix:chiffres_lage_1215 : la Lücke dit de quoi elle est faite
  return [`${kern} Lücke`, kwText(montag), ...rest].filter(Boolean).join(" · ");
}
import { einFensterAn, BIS_JETZT } from "../../../lib/einFenster1222.js"; import { gewichtBasisZusatz } from "../../../lib/hotfixChiffresLage1215.js";   // REPRISE 15.12 (L5)
