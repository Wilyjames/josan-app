// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE PROJET « INFRAGO BÜRO » : l'interrupteur, le ciblage, la règle de Freigabe.
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md (lot OF-1 + complément 5).
//  Clé client `ln:projekt_buero_1203` — AUS (absente, autre valeur, carte illisible) : rien ne change nulle part ;
//  toutes les fonctions ci-dessous rendent alors la réponse d'aujourd'hui (aucun projet ciblé, Freigabe libre).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. La liste des projets est une ENTRÉE (aucune donnée inventée) ;
//  l'appartenance est celle de `gehoertZuProjekt` (projekte/logic.js), jamais réécrite ici.
//  PAIE : rien ici ne lit un taux, un montant ou la Zeiterfassung.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { gehoertZuProjekt } from "../projekte/logic.js";
import { einsatzAusKasten } from "../projekte/einsatzProjekt.js";
import { BUERO_ZONE_ID, LNW_VARIANTE_INFRAGO_BUERO } from "../../lib/lnwInfragoBuero.js";

export const LN_PROJEKT_BUERO_SCHALTER = "ln:projekt_buero_1203";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnProjektBueroSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : la variante bureau pour les projets ciblés. Absent, autre valeur, carte illisible : AUS. */
export function lnProjektBueroAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_PROJEKT_BUERO_SCHALTER) === true; } catch { return false; }
}

/** La valeur de `projekte.ln_modus` qui active la variante. */
export const LN_MODUS_INFRAGO_BUERO = "infrago_buero";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le projet est-il un projet « Infrago Büro » ? (archivé = non). Ne lit pas l'interrupteur. */
export function istBueroProjekt(projekt) {
  return !!projekt && !projekt.archiviert && txt(projekt.ln_modus) === LN_MODUS_INFRAGO_BUERO;
}

/** Les Einsätze qu'un ciblage regarde : un Einsatz ({pnr, anr, baustelle}) tel quel, ou un Kasten du plan
 *  ({ days, titles }) jour par jour, par la MÊME lecture que la facette du Wochenplan (einsatzAusKasten). */
function einsaetzeVon(ziel) {
  if (!ziel || typeof ziel !== "object") return [];
  if (ziel.days || ziel.titles) {
    const out = [];
    for (let d = 0; d < 7; d++) {
      const D = (ziel.days && ziel.days[d]) || {};
      const titel = ziel.titles && ziel.titles[d];
      if (!txt(D.pnr) && !txt(D.anr) && !txt(titel)) continue;
      out.push(einsatzAusKasten(ziel, d));
    }
    return out;
  }
  return [ziel];
}

/** Les projets « Infrago Büro » auxquels l'Einsatz ou le Kasten appartient (gehoertZuProjekt), dans l'ordre
 *  de la liste. AUS : toujours []. */
export function bueroProjekteFuer(ziel, projekte, { an = lnProjektBueroAn() } = {}) {
  if (!an || !Array.isArray(projekte)) return [];
  const es = einsaetzeVon(ziel);
  if (!es.length) return [];
  return projekte.filter((p) => istBueroProjekt(p) && es.some((e) => gehoertZuProjekt(p, e)));
}

/** L'Einsatz / le Kasten relève-t-il de la variante bureau ? AUS : false. */
export function gehoertZuBueroProjekt(ziel, projekte, opts) {
  return bueroProjekteFuer(ziel, projekte, opts).length > 0;
}

/** Le réglage par projet « Unterschrift vor Freigabe erforderlich » : défaut ja ; seul un `false` explicite le lève. */
export function unterschriftVorFreigabe(projekt) {
  return !(projekt && projekt.unterschrift_vor_freigabe === false);
}

/** La zone bureau est-elle signée sur ce document ? */
export function bueroUnterschrieben(dokument) {
  const us = (dokument && Array.isArray(dokument.unterschriften)) ? dokument.unterschriften : [];
  return us.some((u) => u && u.zone === BUERO_ZONE_ID);
}

/** Complément 5 — la Freigabe d'un LN de la variante bureau est-elle permise ?
 *  { ok: true } ou { ok: false, grund: "unterschrift_vor_freigabe" }.
 *  AUS, ou projet non « Infrago Büro » : { ok: true } (la règle d'aujourd'hui, inchangée). */
export function bueroFreigabeErlaubt({ dokument = null, projekt = null } = {}, { an = lnProjektBueroAn() } = {}) {
  if (!an || !istBueroProjekt(projekt)) return { ok: true };
  if (!unterschriftVorFreigabe(projekt)) return { ok: true };
  if (bueroUnterschrieben(dokument)) return { ok: true };
  return { ok: false, grund: "unterschrift_vor_freigabe" };
}

/** Tranche PDF (03.12) — la variante de gabarit à passer au chooser (gabarite.js#gabaritFuerDokument,
 *  lnwInfragoBuero.js#lnwGabaritVariante) pour un LN de ce projet : "infrago_buero" seulement si la clé
 *  est AN ET le projet est « Infrago Büro » ; sinon null (le gabarit d'aujourd'hui). */
export function lnwVarianteFuer(projekt, { an = lnProjektBueroAn() } = {}) {
  return an && istBueroProjekt(projekt) ? LNW_VARIANTE_INFRAGO_BUERO : null;
}
