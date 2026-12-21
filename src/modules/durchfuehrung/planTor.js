// ============================================================
//  21.11.2026 · DURCH-1 — LA PORTE DU PLAN, DEVANT LE CONSTAT DE DURCHFÜHRUNG.
//
//  Même famille que CONF2-1 (bestaetigung/planTor.js). `state:durchfuehrung`
//  nomme une Schicht par sa POSITION (`b<bi>:t<d>:p<pi>`). La rangée effacée
//  et le Kasten dupliqué renumérotent ce qui est déjà écrit ; un constat
//  calculé AVANT le geste d'un collègue et écrit APRÈS (board pas encore relu,
//  second Disponent) gardait l'ancienne clé : il se perdait, ou se posait sur
//  la Schicht voisine — et ce constat commande la paie.
//
//  Les clés ne bougent pas (décision M6 pour CONF2-1). Le board joint au geste
//  l'empreinte de la ligne qu'il montre (`planRefVon` : jour, heure, Baustelle,
//  Treffpunkt, fonction, et le maId de la cellule) ; la porte relit la semaine
//  DU MAGASIN (lecture fraîche, bornée, lecteur de fond — `planWocheLesen`) et
//  retrouve l'Einsatz (`einsatzAmPlan`) : elle rend la clé DU MOMENT.
//  Introuvable ou ambiguë : refus « Der Plan wurde geändert — bitte neu
//  ansehen », rien d'écrit. Sans lecture fraîche ou sans empreinte, la porte
//  ne juge pas : le geste passe comme hier.
//
//  INTERRUPTEUR : `read_from["durchfuehrung:plan_tor_1121"] = "an"`. AUS
//  (défaut, carte illisible comprise) = l'app d'hier, octet pour octet : pas
//  d'empreinte jointe, aucune lecture du plan, la clé du geste.
//  Fiche : docs/schalter/durchfuehrung-plan-tor-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { isoDay } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { einsatzAmPlan, planWocheLesen, PLAN_GEAENDERT_TEXT } from "../bestaetigung/planTor.js";

export const DURCH_PLAN_TOR_SCHALTER = "durchfuehrung:plan_tor_1121";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function durchPlanTorAn() {
  if (forciert.has(DURCH_PLAN_TOR_SCHALTER)) return forciert.get(DURCH_PLAN_TOR_SCHALTER);
  try { return schalterAn(DURCH_PLAN_TOR_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function durchPlanTorSetzen(an) {
  if (an == null) forciert.delete(DURCH_PLAN_TOR_SCHALTER); else forciert.set(DURCH_PLAN_TOR_SCHALTER, !!an);
}

/** L'empreinte de la ligne du board (`arbeitsliste`), jointe au geste.
 *  `undefined` sous AUS : rien ne voyage de plus qu'hier. */
export function planRefVon(z) {
  if (!durchPlanTorAn() || !z) return undefined;
  const d = z.datum instanceof Date ? (Number.isNaN(z.datum.getTime()) ? "" : isoDay(z.datum)) : String(z.datum || "").slice(0, 10);
  if (!d) return undefined;
  return { snap: { d, u: z.uhrzeit || "", b: z.baustelle || "", t: z.tp || "", f: z.funktion || "" }, maId: z.maId || null };
}

const aufloesen = (week, name, schichtKey, planRef) => {
  const r = einsatzAmPlan(week, { name, maId: planRef.maId || null, schichtKey, snap: planRef.snap });
  if (!r) return schichtKey;                                   // semaine illisible : la porte ne juge pas
  if (r.refus) throw new Error(tt(PLAN_GEAENDERT_TEXT));       // introuvable ou ambiguë : jamais au hasard
  return r.key;
};

/** La porte du constat unitaire : rend la clé du moment, ou lève. */
export async function durchPlanTor({ tag, name, schichtKey, planRef } = {}) {
  if (!durchPlanTorAn() || !tag || !schichtKey || !planRef || !planRef.snap) return schichtKey;   // AUS : l'app d'hier
  return aufloesen(await planWocheLesen(tag), name, schichtKey, planRef);
}

/** La même porte pour « Alle als durchgeführt » : une seule ligne introuvable
 *  ou ambiguë refuse le geste entier, rien n'est écrit. */
export async function durchPlanTorMasse(tag, eintraege = []) {
  if (!durchPlanTorAn() || !tag || !eintraege.some((e) => e && e.planRef && e.planRef.snap)) return eintraege;
  const week = await planWocheLesen(tag);
  return eintraege.map((e) => {
    if (!e || !e.planRef || !e.planRef.snap) return e;
    const key = aufloesen(week, e.name, e.schichtKey, e.planRef);
    return key === e.schichtKey ? e : { ...e, schichtKey: key };
  });
}
