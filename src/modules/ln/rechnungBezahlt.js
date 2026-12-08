// ============================================================
//  NUIT 30.11 · L3 vague 2 (C12-RECH) — LE ZAHLUNGSEINGANG D'UNE RECHNUNG,
//  UNE SEULE SOURCE DE VÉRITÉ.
//
//  LE MANQUE (base eab71a3d38) : la facturation s'arrêtait à la Zuordnung
//  (state:rechnungzuordnung) — aucun état « bezahlt ». Le LV-Tracker tenait,
//  lui, son PROPRE registre de paiement (`abrufe[].bezahltAm`, saisi à la main
//  dans TrackerLos), sans lien avec la Rechnung : deux vérités possibles.
//
//  LE GESTE, sous read_from["rechnung:bezahlt_1130"] = "an" (AUS : rien) :
//   · la Zuordnung confirmée porte `bezahltAm` (date du Zahlungseingang,
//     AAAA-MM-JJ), posé par le LN-Management (RechnungAbgleich) sur TOUTES
//     les lignes confirmées de la même Rechnungs-Nr. — une facture est payée
//     une fois, quel que soit le nombre de Kästen qu'elle couvre ;
//   · le LV-Tracker LIT cette date par la Rechnungs-Nr. de l'Abruf
//     (trackerDaten.js) au lieu de son `bezahltAm` ; son champ devient
//     lecture seule (TrackerLos). Le champ ancien reste dans les données,
//     inerte sous AN (aucune donnée retirée).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { lnAuditFixAn } from "./auditFix1208.js";   // M3 AUDIT C23

export const RECHNUNG_BEZAHLT_SCHALTER = "rechnung:bezahlt_1130";
export const BEZAHLT_OHNE_ZUORDNUNG = "Für diese Rechnung gibt es keine bestätigte Zuordnung";
export const BEZAHLT_DATUM_UNLESBAR = "Zahlungseingang: bitte ein gültiges Datum wählen";
export const BEZAHLT_AUS = "Der Zahlungseingang ist nicht eingeschaltet";
export const BEZAHLT_DATUM_ZUKUNFT = "Zahlungseingang: das Datum liegt in der Zukunft";
/** M3 AUDIT C23 : le jour de Berlin (AAAA-MM-JJ) d'un instant ISO. */
export function berlinHeute(jetzt = new Date().toISOString()) {
  const d = new Date(jetzt);
  if (Number.isNaN(d.getTime())) return "9999-12-31";
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function rechnungBezahltAn() {
  try { return schalterAn(RECHNUNG_BEZAHLT_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();
export const nrSchluessel = (nr) => txt(nr).toLowerCase();

/** « AAAA-MM-JJ » d'un jour réel, ou "". */
export function bezahltTag(v) {
  const s = txt(v); const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s : "";
}

/** Map(Rechnungs-Nr. en minuscules → date du Zahlungseingang), depuis la Zuordnung confirmée. */
export function bezahltNachNr(zuordnung) {
  const out = new Map();
  Object.values(zuordnung || {}).forEach((z) => {
    if (!z || !z.bestaetigt || z.abgelehnt || !txt(z.nr)) return;
    const t = bezahltTag(z.bezahltAm);
    if (t) out.set(nrSchluessel(z.nr), t);
  });
  return out;
}

/** La Zuordnung après le geste : toutes les lignes confirmées de `nr` portent la date (ou la perdent : datum ""). */
export function bezahltAnwenden(zuordnung, { nr, datum, akteur = "", jetzt = new Date().toISOString() }) {
  const k = nrSchluessel(nr);
  const t = bezahltTag(datum);
  if (txt(datum) && !t) throw new Error(BEZAHLT_DATUM_UNLESBAR);
  if (t && lnAuditFixAn() && t > berlinHeute(jetzt)) throw new Error(BEZAHLT_DATUM_ZUKUNFT);   // M3 AUDIT C23 (clé ln:audit_fix_1208) : un Zahlungseingang ne se date pas dans le futur
  const neu = { ...(zuordnung || {}) };
  let n = 0;
  for (const [key, z] of Object.entries(neu)) {
    if (!z || !z.bestaetigt || z.abgelehnt || nrSchluessel(z.nr) !== k) continue;
    const r = { ...z };
    if (t) { r.bezahltAm = t; r.bezahltVon = txt(akteur) || "LN-Management"; r.bezahltTs = jetzt; }
    else { delete r.bezahltAm; r.bezahltVon = txt(akteur) || "LN-Management"; r.bezahltTs = jetzt; r.bezahltZurueck = true; }
    neu[key] = r; n++;
  }
  if (!k || !n) throw new Error(BEZAHLT_OHNE_ZUORDNUNG);
  return { zuordnung: neu, anzahl: n, datum: t };
}

/** M10-B2 (04.12) — une Zuordnung RÉÉCRITE de la même facture (lot étendu, Betrag corrigé) garde son Zahlungseingang ;
 *  une autre facture sur le Kasten ne reprend pas celui de l'ancienne. Rend les champs à recopier, ou {}. */
export function bezahltUebernehmen(alt, nr) {
  if (!alt || !bezahltTag(alt.bezahltAm) || !nrSchluessel(nr) || nrSchluessel(alt.nr) !== nrSchluessel(nr)) return {};
  return { bezahltAm: alt.bezahltAm, ...(alt.bezahltVon ? { bezahltVon: alt.bezahltVon } : {}), ...(alt.bezahltTs ? { bezahltTs: alt.bezahltTs } : {}) };
}
