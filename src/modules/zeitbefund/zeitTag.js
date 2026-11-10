// ============================================================
//  LE JOUR D'UNE HEURE — trois petites règles pures, posées à côté (audit du
//  domaine, 11.11.2026). Un fichier NEUF : aucune ligne des fichiers voisins
//  ne bouge, leurs bancs les citent par numéro.
//
//  ① `istTagVon`      — le jour VÉCU d'une Ist-Zeit. Plan 22:00–06:00 le
//     24.10, Ist 00:30–06:30 : ces heures sont celles du 25.10, et la paie
//     (`lib/lohn.js#istEinsatz`, ZF-01) les compte à ce jour-là — 390 min. La
//     proposition de l'écran les comptait au jour du plan : 360 min.
//  ② `abweichungAmGelebtenTag` — le même jour vécu pour l'écart affiché.
//  ③ `tagIsoAus`      — « 21.09.2026 » est une date. La boîte de l'absence
//     la comparait comme un texte ISO et répondait « Das Ende liegt vor dem
//     Anfang » à 21.09.2026–05.10.2026.
//  (Les deux règles des MINUTES d'un décompte au jour du changement d'heure
//  vivent en fin de `abrechnung.js` : `minutenAmTag`, `minutenGrenzeText`.)
//
//  PUR : aucun magasin, aucun React, aucune horloge.
// ============================================================
import { clean } from "../../lib/format.js";
import { istTagVersatz } from "../../lib/lohn.js";
import { spanneMinuten, abweichungText } from "../durchfuehrung/differenz.js";

const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const DE_TAG = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})$/;
const zwei = (n) => String(n).padStart(2, "0");

/** Un jour ISO décalé de `n` jours — "" quand le jour ne se lit pas. Les
 *  champs sont posés en UTC : aucun changement d'heure ne peut y entrer. */
export function tagPlus(tagIso, n = 0) {
  const m = ISO_TAG.exec(String(tagIso || "").slice(0, 10));
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + (Number(n) || 0)));
  return isNaN(d) ? "" : d.toISOString().slice(0, 10);
}

/** ① Le jour vécu de l'Ist d'un Zeitbefund : le jour du plan, ±1 quand les
 *  heures réelles recouvrent mieux le plan la veille ou le lendemain
 *  (`istTagVersatz`, la règle de la paie — importée, jamais recopiée).
 *  `null` sans jour connu. */
export function istTagVon(zb) {
  const tag = clean(zb && zb.tag);
  if (!tag) return null;
  const plan = (zb && zb.plan) || null, ist = (zb && zb.ist) || null;
  if (!plan || !ist) return tag;
  const v = istTagVersatz(plan.von, plan.bis, ist.von, ist.bis);
  return v ? (tagPlus(tag, v) || tag) : tag;
}

/** ② L'écart Ist/Plan d'une ligne, chaque plage comptée À SON jour : le plan au
 *  sien, l'Ist au jour vécu. Même forme que `istAbweichung` (differenz.js) ;
 *  `null` quand une des quatre heures manque. */
export function abweichungAmGelebtenTag(zb) {
  const plan = (zb && zb.plan) || null, ist = (zb && zb.ist) || null;
  if (!plan || !ist) return null;
  const tag = clean(zb.tag) || null;
  const p = spanneMinuten({ von: plan.von, bis: plan.bis, datum: tag });
  const i = spanneMinuten({ von: ist.von, bis: ist.bis, datum: istTagVon(zb) });
  if (p == null || i == null) return null;
  const d = i - p;
  return { minuten: d, art: d > 0 ? "mehr" : d < 0 ? "weniger" : "gleich", text: abweichungText(d) };
}

/** ③ Une date saisie, ramenée au jour ISO : « 21.09.2026 », « 21.9.26 » et
 *  « 2026-09-21 » désignent le même jour. Tout le reste repart tel quel
 *  (dix premiers caractères) : c'est la porte qui dit alors « kein gültiges
 *  Datum », avec la saisie. */
export function tagIsoAus(x) {
  const roh = clean(x);
  const m = DE_TAG.exec(roh);
  if (!m) return roh.slice(0, 10);
  const jahr = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return `${jahr}-${zwei(m[2])}-${zwei(m[1])}`;
}

/** Le jour tel qu'un lecteur allemand le lit : « 10.11.2026 ». Les cloches du
 *  domaine écrivaient la clé ISO (« 2026-11-10 ») là où les cloches voisines
 *  (absences, Durchführung) écrivent la date allemande. Ce qui n'est pas un
 *  jour ISO repart tel quel — on ne fabrique pas une date sur du vide. */
export function tagDeutsch(x) {
  const roh = String(x || "").slice(0, 10);
  const m = ISO_TAG.exec(roh);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : roh;
}
