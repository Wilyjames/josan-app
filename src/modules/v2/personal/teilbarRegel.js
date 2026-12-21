// ============================================================
//  V2 · PERSONAL · teilbarRegel.js (compte 3, K-TEILBAR-REGEL, 19.12.2026) — QUELS SERVICES SONT INDIVISIBLES ?
//  Concept §19.1 l. 1483 (étude-2 E2-514, LISTE-RESTE §1 point 5) : « Définition par type de prestation et version du besoin.
//  Toute règle inconnue reste à vérifier. » Avant : « tout est indivisible sauf `teilbar: true` explicite » (zeit/glossar.js
//  ARBITRAGE.unteilbar) — une règle INCONNUE devenait « indivisible » sans être dite.
//  · La TABLE est VIDE : son contenu est une décision humaine (DECISIONS D5, source de la Leistungsart : D13). Aucune règle
//    n'est inventée ici ; un banc peut en passer une (`regeln`) pour prouver le mécanisme.
//  · `teilbarkeit(bedarf)` → { teilbar: true | false | null, quelle } :
//      explicite (`teilbar` booléen dans le Bedarf) → tel quel ; équipes nommées dans les postes → la structure est donnée ;
//      sinon la règle de la Leistungsart (`leistungsart`, version `bedarfVersion` si la règle en a une) ; sinon null = « zu prüfen ».
//  · Le plan réel ne porte aucune Leistungsart (personal/lesen/wocheLesen.js) : sur le réel, tout est « zu prüfen ».
//  Le calcul reste PRUDENT (une règle inconnue est calculée indivisible) ; ce qui change, c'est qu'on le DIT là où ça change le
//  résultat (personal/motor.js : une équipe partiellement couverte). Clé fix:v2_teilbar_regel_1219 (./teilbarSchalter.js).
//  PUR : aucun import.
// ============================================================

/** La table « teilbar » par Leistungsart (et `Leistungsart@Version`). VIDE tant que D5 / D13 ne sont pas tranchés. */
export const TEILBAR_REGELN = Object.freeze({});

const txt = (v) => (v == null ? "" : String(v)).trim();

/** @returns {{ teilbar: boolean|null, quelle: "explizit"|"Teams"|"Regel"|"zu_pruefen", grund?: string }} */
export function teilbarkeit(bedarf, regeln = TEILBAR_REGELN) {
  const b = bedarf || {};
  if (typeof b.teilbar === "boolean") return { teilbar: b.teilbar, quelle: "explizit" };
  if ((Array.isArray(b.posten) ? b.posten : []).some((p) => p && p.team != null && txt(p.team) !== "")) return { teilbar: false, quelle: "Teams" };
  const art = txt(b.leistungsart);
  if (!art) return { teilbar: null, quelle: "zu_pruefen", grund: "Leistungsart nicht gelesen" };
  const r = regeln && typeof regeln === "object" ? regeln : {};
  const v = txt(b.bedarfVersion);
  const wert = v && typeof r[`${art}@${v}`] === "boolean" ? r[`${art}@${v}`] : r[art];
  if (typeof wert === "boolean") return { teilbar: wert, quelle: "Regel" };
  return { teilbar: null, quelle: "zu_pruefen", grund: "keine Regel für diese Leistungsart" };
}
