// ============================================================
//  T44 · P1 P54 (d2) — LES JOURS DE TRAVAIL DE LA PERSONNE.
//
//  POURQUOI CE FICHIER EXISTE (relecture légale M5, 8ozg § B). Aujourd'hui, un
//  jour d'Urlaub est CHAQUE jour du lundi au vendredi, pour tout le monde : une
//  semaine de congé coûte cinq jours, même à qui travaille trois jours. Tant
//  que c'est vrai, les règles b et c de l'Urlaubsregel sont FAUSSES — elles
//  donnent un droit en jours de travail de la personne (3 j/sem → c = 12), et
//  douze jours décomptés lun–ven ne font que 2,4 semaines, SOUS LE MINIMUM
//  LÉGAL. C'est pour cela que d1 ne les propose même pas.
//
//  CE QUE (d2) POSE : les jours réellement travaillés, sur la fiche, DATÉS.
//
//  LA DATE N'EST PAS UN LUXE. Sans elle, faire passer quelqu'un à 3 j/sem en
//  novembre RECOMPTE son congé de janvier — mot pour mot le bug L-B4 que
//  `vertragVerlauf` a été créé pour fermer (lib/vertrag.js:70-84). D'où
//  `ma.arbeitstageVerlauf`, calqué à l'identique, et `arbeitstageAm`.
//
//  LA FORME, ET POURQUOI ELLE EST DE PREMIER NIVEAU. `ma.arbeitstage` est un
//  champ de premier niveau de l'élément Mitarbeiter. La projection serveur de
//  `app:stammdaten` (20261028020400_r32_feldprojektion_stammdaten.sql:121)
//  range par `rest` tout champ non nommé dans `teile` → groupe `mitarbeiter`,
//  droits `mitarbeiter.write`, déjà posés. AUCUNE migration, AUCUN droit neuf.
//  Le loger sous `ma.vertrag` l'aurait fait passer au groupe `lohn`
//  (`lohn.write`) : ce serait un DÉPLACEMENT DE DROITS, interdit par l'ordre du
//  propriétaire (ak0s, « laisse les droits, ne touche rien »).
//
//  LES DEUX INTERRUPTEURS. `lohn:urlaub_regel` (d1) ET `lohn:urlaub_regel_tage`
//  (d2), tous deux « an ». L'un éteint : le décompte d'aujourd'hui, à l'octet,
//  et les cases posées ne changent RIEN (c'est le banc ②).
//
//  CE QUE CE FICHIER NE FAIT PAS : il ne décompte rien et ne lit aucun compte.
//  Il dit seulement QUELS JOURS une personne travaille, à une date donnée.
//
//  Fiche : docs/schalter/lohn-urlaub-regel-tage.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { urlaubRegelAn } from "./urlaubRegel.js";

export const URLAUB_REGEL_TAGE_SCHALTER = "lohn:urlaub_regel_tage";

//  Lundi = 1 … samedi = 6, comme `Date#getDay` (dimanche = 0). Le dimanche
//  n'est pas offert : il n'est un jour de travail dans aucun contrat de la
//  maison, et l'ouvrir changerait le sens de « Werktag » partout.
export const ARBEITSTAGE_MIN = 1;
export const ARBEITSTAGE_MAX = 6;
/** Les jours de quelqu'un dont la fiche ne dit rien : lundi–vendredi, comme aujourd'hui. */
export const ARBEITSTAGE_STANDARD = [1, 2, 3, 4, 5];

let URLAUB_REGEL_TAGE = null;   // forçage de banc seulement ; `null` = on lit la carte
export function urlaubRegelTageSetzen(an) { URLAUB_REGEL_TAGE = an == null ? null : !!an; }
/** Les jours de la personne comptent-ils ? Il faut les DEUX clés. */
export function urlaubRegelTageAn() {
  if (!urlaubRegelAn()) return false;
  if (URLAUB_REGEL_TAGE !== null) return URLAUB_REGEL_TAGE;
  try { return schalterAn(URLAUB_REGEL_TAGE_SCHALTER) === true; } catch { return false; }
}

const VERLAUF_TAG = /^\d{4}-\d{2}-\d{2}$/;
const tagIso = (d) => {
  if (d instanceof Date) return isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const t = String(d == null ? "" : d).slice(0, 10); return VERLAUF_TAG.test(t) ? t : "";
};

/** Une liste de jours propre : entiers 1..6, sans doublon, triés. `null` si rien d'utilisable. */
export function arbeitstageNormalisieren(roh) {
  if (!Array.isArray(roh)) return null;
  const set = new Set();
  for (const x of roh) {
    const n = Number(x);
    if (Number.isInteger(n) && n >= ARBEITSTAGE_MIN && n <= ARBEITSTAGE_MAX) set.add(n);
  }
  return set.size ? [...set].sort((a, b) => a - b) : null;
}

const verlaufVon = (ma) => (Array.isArray(ma && ma.arbeitstageVerlauf) ? ma.arbeitstageVerlauf : [])
  .filter((v) => v && VERLAUF_TAG.test(String(v.bis || ""))).slice().sort((a, b) => (a.bis < b.bis ? -1 : a.bis > b.bis ? 1 : 0));

/** Les jours EN VIGUEUR le jour `datum` (Date ou « AAAA-MM-JJ… »). Sans date : ceux d'aujourd'hui.
 *  `null` = la fiche ne dit rien, et c'est l'appelant qui décide (en général : lun–ven). */
export function arbeitstageAm(ma, datum = null) {
  const heute = arbeitstageNormalisieren(ma && ma.arbeitstage);
  const t = tagIso(datum);
  if (!t) return heute;
  const v = verlaufVon(ma).find((e) => t <= e.bis);
  return v ? arbeitstageNormalisieren(v.arbeitstage) : heute;
}

/** Les jours à APPLIQUER le jour `datum` : ceux de la fiche, sinon lun–ven.
 *  Clé éteinte : TOUJOURS lun–ven, même si la fiche porte des cases. */
export function arbeitstageWirksam(ma, datum = null) {
  if (!urlaubRegelTageAn()) return ARBEITSTAGE_STANDARD;
  return arbeitstageAm(ma, datum) || ARBEITSTAGE_STANDARD;
}

/** « Arbeitstage pro Woche » — UN SEUL champ sert aux deux (M5 § B point 1). */
export const arbeitstageAnzahl = (ma, datum = null) => arbeitstageWirksam(ma, datum).length;

/** Ce jour-ci (ISO) est-il un jour de travail de la personne ? Suit les clés. */
export function istArbeitstag(ma, iso, datum = null) {
  const t = String(iso || "").slice(0, 10);
  if (!VERLAUF_TAG.test(t)) return false;
  const wd = new Date(t + "T12:00:00").getDay();
  return arbeitstageWirksam(ma, datum || t).includes(wd === 0 ? 7 : wd);
}

/** Les mêmes, SANS les clés : les jours de la fiche, sinon lun–ven.
 *  C'est ce que lit la MESURE des soldes (`verwaltung/urlaubEinheit.js`) : elle
 *  doit dire la vérité pendant que la clé est encore ÉTEINTE, puisque l'ordre
 *  est « mesurer en lecture seule → montrer au propriétaire → écrire ». Une
 *  mesure qui ne répondrait que clé allumée ne servirait à rien. */
export const arbeitstageRoh = (ma, datum = null) => arbeitstageAm(ma, datum) || ARBEITSTAGE_STANDARD;
export function istArbeitstagRoh(ma, iso) {
  const t = String(iso || "").slice(0, 10);
  if (!VERLAUF_TAG.test(t)) return false;
  const wd = new Date(t + "T12:00:00").getDay();
  return arbeitstageRoh(ma, t).includes(wd === 0 ? 7 : wd);
}

/** L'écriture d'un changement de jours qui vaut À PARTIR de `ab` : le patch
 *  `{ arbeitstage, arbeitstageVerlauf }`. Calqué sur `vertragWechsel` : les
 *  anciens jours sont gardés jusqu'à la VEILLE de `ab`, et un Verlauf qui
 *  finissait après est coupé — on ne réécrit jamais deux fois le même jour.
 *  `ab` illisible = aucun Verlauf (comme avant). */
export function arbeitstageWechsel(ma, neu, ab) {
  const alt = arbeitstageNormalisieren(ma && ma.arbeitstage);
  const nach = arbeitstageNormalisieren(neu);
  const t = tagIso(ab);
  const patch = { arbeitstage: nach };
  if (!t) return patch;
  const d = new Date(t + "T12:00:00");
  d.setDate(d.getDate() - 1);
  const bis = tagIso(d);
  const garde = verlaufVon(ma).filter((e) => e.bis < bis);
  //  PREMIÈRE SAISIE SUR UNE FICHE QUI N'AVAIT RIEN (M5, jxcx) : le Verlauf
  //  garde **lun–ven** jusqu'à la veille. C'est ce que cette fiche décomptait
  //  jusque-là — sans cette ligne, une case cochée aujourd'hui changerait un
  //  mois passé, clos ou déjà parti en DATEV.
  //  DEUX CHANGEMENTS DANS LE MÊME MOIS : la borne de ce mois-ci est DÉJÀ
  //  posée, et elle tient. La réécrire figerait les jours d'hier (déjà
  //  remplacés ce mois-ci) à la place de ceux que le mois passé a vraiment
  //  connus — un mois passé ne change jamais.
  const schon = verlaufVon(ma).find((e) => e.bis === bis);
  return { ...patch, arbeitstageVerlauf: [...garde, schon || { bis, arbeitstage: alt || ARBEITSTAGE_STANDARD }] };
}

// ------------------------------------------------------------
//  LES DEUX LISTES DE JOURS. Elles vivent ICI et non dans
//  `verwaltung/logic.js`, parce que ce fichier-là est cité PAR NUMÉRO DE LIGNE
//  (bancs SIM5 « le 1:1 ») : il ne gagne pas une ligne. Les corps sont donc
//  posés ici, et logic.js ne garde que des appels.
// ------------------------------------------------------------
const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** Les jours d'une période, en ISO, bornes comprises. Période illisible : []. */
function tageZwischen(vonIso, bisIso) {
  const von = String(vonIso || "").slice(0, 10);
  const bis = String(bisIso || vonIso || "").slice(0, 10);
  if (!von) return [];
  const a = new Date(von + "T12:00:00"), b = new Date((bis || von) + "T12:00:00");
  if (isNaN(a) || isNaN(b) || b < a) return [];
  const out = [];
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
}

/** Les jours lundi–vendredi d'une période, en ISO. **TOUJOURS** lun–ven, quelle
 *  que soit la personne et quelles que soient les clés.
 *
 *  Elle porte un NOM pour qu'on sache pourquoi on l'appelle. Elle existe pour
 *  `lohn/stundenkontoGutschrift.js`, qui crédite l'AZK par jour d'absence
 *  `Math.round((h * 60) / 5)` — un ÷ 5 EN DUR — en parcourant la semaine par
 *  cette liste. Les deux forment une PAIRE : 5 jours × h/5 = h, le Soll de la
 *  semaine. Si la liste suivait la personne sans que le ÷ 5 devienne
 *  ÷ Arbeitstage, un jour de congé d'un 3 j/sem dans une semaine SERVIE serait
 *  crédité h/5 au lieu de h/3 — pour h = 24, 4,8 h au lieu de 8 h dues, et
 *  l'écart tombe droit dans l'AZK : le bug 03-M1 que ce fichier a été écrit
 *  pour fermer. La paie sort donc ENTIÈREMENT de (d2) (M5, gsb5 point 3), et
 *  ne pas toucher le fichier NE SUFFIT PAS : il faut lui garder sa liste.
 *  Un appel nommé dit POURQUOI il ne suit pas la personne ; un argument omis
 *  ne dit rien et se « corrige » tout seul au premier passant. */
export function urlaubstageListeLunVen(vonIso, bisIso) {
  return tageZwischen(vonIso, bisIso).filter((iso) => { const wd = new Date(iso + "T12:00:00").getDay(); return wd !== 0 && wd !== 6; });
}

/** Les jours d'une période qui coûtent un jour de congé à `ma`, en ISO.
 *  Sans `ma`, clés éteintes, ou fiche sans cases : lun–ven, à l'octet.
 *  Les jours se lisent à LEUR date (`arbeitstageVerlauf`), pas à celle
 *  d'aujourd'hui : passer quelqu'un à 3 j/sem en novembre ne recompte pas son
 *  congé de janvier. */
export function urlaubstageListeVon(vonIso, bisIso, ma = null) {
  if (!ma || !urlaubRegelTageAn()) return urlaubstageListeLunVen(vonIso, bisIso);
  return tageZwischen(vonIso, bisIso).filter((iso) => TAG.test(iso) && istArbeitstag(ma, iso));
}
