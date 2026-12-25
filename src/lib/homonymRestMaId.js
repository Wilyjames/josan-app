// ============================================================
//  M8 · nuit 21.11.2026 — n°139 · HOMONYMES RESTANTS : LIRE LA PERSONNE PAR SON maId.
//  `read_from["ma:homonym_rest_maid_1121"] = "an"`, STANDARD AUS (OUI M3 yh6f) : absent ou toute
//  autre valeur → la lecture par le NOM d'aujourd'hui, à l'identique (`nextShifts`, `istSakra`).
//  Sous la clé, et seulement quand la session porte un maId : la règle du Plan du Mitarbeiter
//  (`istMeineSchicht`, meineSchicht.js) — le maId de la case et celui de la fiche décident seuls ;
//  une case sans maId se juge au nom. Deux fiches au même nom = deux personnes.
//  Lecteurs : lib/smart/lageMitarbeiter.js (« Deine Lage »), lib/sakra-mappe.js (Mappe « Heute »).
//  Aucun droit, aucune écriture. Fiche : docs/schalter/ma-homonym-rest-maid-1121.md
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { clean } from "./format.js";
import { allEinsaetzeGemerkt as allEinsaetze, nextShifts, schichtenVonQuelleSetzen } from "./woche.js";
import { istMeineSchicht } from "../modules/einsatzsteuerung/meineSchicht.js";
import { istSakra, traegtLn } from "../modules/ln/logic.js";
import { nurIchAn, eigeneEinsaetze } from "../modules/maHeute/nurIch1219.js";   // I157c (19.12) : ma:sicht_nur_ich_1219, AUS = rien

export const HOMONYM_REST_MAID = "ma:homonym_rest_maid_1121";
export function homonymRestMaIdAn() {
  try { return schalterAn(HOMONYM_REST_MAID) === true; } catch { return false; }
}

/** `nextShifts` de LA personne. Clé AUS ou sans maId : `nextShifts(data, name, …)` tel quel.
 *  Sous la clé : les Schichten au nom ET celles des cases à son maId (fiche renommée), puis la règle du Plan. */
export function naechsteSchichtenVon(data, name, maId, now = new Date(), mitAbgesagten = false) {
  const id = clean(maId || "");
  if (nurIchAn() && (!id || !homonymRestMaIdAn())) return eigeneEinsaetze(nextShifts(data, name, now, mitAbgesagten), id, true);   // I157c : AN, une case sans maId n'est jamais la sienne
  if (!id || !homonymRestMaIdAn()) return nextShifts(data, name, now, mitAbgesagten);
  const namen = new Set([name]);
  for (const e of allEinsaetze(data)) if (e && clean(e.maId || "") === id && clean(e.name || "")) namen.add(e.name);
  const gesehen = new Set(), out = [];
  for (const n of namen) for (const e of nextShifts(data, n, now, mitAbgesagten)) {
    const k = `${e.weekTag}|${e.block}|${e.tag}|${e.id}`;
    if (gesehen.has(k) || !istMeineSchicht(e, { id }, name) || (nurIchAn() && !eigeneEinsaetze([e], id, true).length)) continue;
    gesehen.add(k); out.push(e);
  }
  return out.sort((a, b) => a.start - b.start);
}

schichtenVonQuelleSetzen(naechsteSchichtenVon);   // AUDIT A1 (30.11) : l'ICS de woche.js (buildICS, « Wecker laden ») lit par cette porte quand l'appelant donne un maId

/** `istSakra` de LA personne. Clé AUS ou sans maId : `istSakra(data, name)` tel quel. */
export function istSakraPerson(data, name, maId) {
  const id = clean(maId || "");
  if (!id || !homonymRestMaIdAn()) return istSakra(data, name);
  if (!data || !name) return false;
  return allEinsaetze(data).some((e) => istMeineSchicht(e, { id }, name) && traegtLn(e.funktion));
}
