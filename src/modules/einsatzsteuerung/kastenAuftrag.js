// ============================================================
//  kastenAuftrag.js — les deux règles que le Baustellenkasten (KastenAuftrag)
//  et le Schicht-Detail (NachweisPanel) lisent ensemble, pour qu'ils ne se
//  contredisent jamais sur le même chantier. 01.10.2026.
// ============================================================
import { lnwTypFuerKunde } from "../../lib/kunden.js";
import { gleicherName } from "../../lib/format.js";
import { nachweisNormalisieren } from "../../lib/nachweis.js";

/** Les libellés des numéros, les mêmes que ceux du Schicht-Detail. */
export const KOPF_LABEL = Object.freeze({
  anr: "A-Nummer (Baumaßnahme)", ort: "Ort / Strecke", sapIh: "SAP / IH-Nummer",
  interneNr: "interne Nr. / Objektnr.", aar: "AAR-Nummer", bahnstelle: "Bahnstelle",
  rahmenkostenstelle: "Rahmenkostenstelle",
});

/** La Vorlage que le Nachweis portera : déduite du Kunde quand son nom ou sa
 *  fiche la donnent, sinon celle choisie à la main. Une seule règle, lue par
 *  le Kasten ET par le Schicht-Detail, pour qu'ils ne se contredisent pas. */
export function vorlageDesKastens(nachweis, planKunde, kundeAkte) {
  const n = nachweisNormalisieren(nachweis) || {};
  const name = String(planKunde || "").trim() || String(n.kunde || "").trim();
  const akte = kundeAkte && name && gleicherName(kundeAkte.name, name) ? kundeAkte : null;
  const abgeleitet = lnwTypFuerKunde(akte || (name ? { name } : null));
  return { kunde: name, vorlage: abgeleitet.typ || n.vorlage || "", abgeleitet, vonHand: n.vorlage || "" };
}


// 17.11.2026 (R9 staging, M6.DIAG) — « Sonstiges » NE S'OUVRAIT PAS quand le Kunde du plan porte déjà un type
// (InfraGO, FWD, FSG) : le choix suivait le nom d'abord, et le clic (`sonstOffen`) était ignoré — impossible de saisir
// un autre client. Sous `read_from["kasten:sonstiges_auch_mit_typ"] = "an"` (clé NEUVE, AUS) : le clic l'emporte, le
// champ s'ouvre (vide ; rien n'est écrit avant le `onCommit`). AUS : comme avant. PUR, `an` passé par l'appelant.
export const SONSTIGES_AUCH_MIT_TYP_SCHALTER = "kasten:sonstiges_auch_mit_typ";
export function kundeWahlVon({ typAusName = null, kundenAnzahl = 0, sonstOffen = false, an = false, sonstiges = "sonstiges" } = {}) {
  if (an === true && sonstOffen === true) return sonstiges;
  return typAusName ? typAusName : ((kundenAnzahl || sonstOffen) ? sonstiges : "");
}
