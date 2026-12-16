// ============================================================
//  V2 · DOSSIER · LECTEURS (T-A, 16.12.2026) · lesen/index.js — RASSEMBLER LES SOURCES DÉJÀ CHARGÉES, EN LECTURE SEULE.
//  Aucun appel réseau, aucune écriture : chaque lecteur reçoit ce que l'app a déjà lu (ou null = « nicht gelesen »).
//  Sources sans lecteur dans ce lot :
//   · lager  — le stock par lieu ET par intervalle appartient à R-C (v2/ressourcen) ; ici « nicht gelesen ».
//   · buero  — titulaire/suppléant daté appartient à R-C ; ici « nicht gelesen ».
//  « bereit » reste donc impossible pour un dossier qui déclare l'une d'elles obligatoire (kern, règle 1).
// ============================================================
import { wochenplanLesen } from "./wochenplan.js";
import { unterkunftLesen } from "./unterkunft.js";
import { fuhrparkLesen } from "./fuhrpark.js";
import { projekteLesen } from "./projekte.js";

export const OHNE_LESER = Object.freeze({
  lager: "Lager je Ort und Zeitraum (Lot R-C)",
  buero: "Büro: Inhaber und Vertretung mit Datum (Lot R-C)",
});

/**
 * @param roh { weeks, unterkuenfte, fahrzeugZuordnungen, projekte } — null/absent = non lu
 * @param meta { gelesenAm, versionen: { wochenplan, unterkunft, fuhrpark, projekte } }
 */
export function quellenSammeln(roh = {}, { gelesenAm = null, versionen = {} } = {}) {
  const wp = wochenplanLesen(roh.weeks, { version: versionen.wochenplan ?? null, gelesenAm });
  const uk = unterkunftLesen(roh.unterkuenfte, { version: versionen.unterkunft ?? null, gelesenAm });
  const fp = fuhrparkLesen(roh.fahrzeugZuordnungen, { version: versionen.fuhrpark ?? null, gelesenAm });
  const einsaetze = wp.bedarfe.map((b) => ({ engagementId: b.engagementId, baustelle: b.baustelle, segment: b.segment, ...(roh.pnrJeEngagement?.[b.engagementId] || {}) }));
  const pj = projekteLesen(einsaetze, roh.projekte, { version: versionen.projekte ?? null, gelesenAm });
  const quellen = { wochenplan: wp.zustand, unterkunft: uk.zustand, fuhrpark: fp.zustand, projekte: pj.zustand };
  for (const k of Object.keys(OHNE_LESER)) quellen[k] = "nicht gelesen";
  return {
    quellen, bedarfe: wp.bedarfe, entfallen: wp.entfallen,
    beziehungen: [...wp.beziehungen, ...uk.beziehungen, ...fp.beziehungen, ...pj.beziehungen],
    fehlendeDaten: [...wp.fehlendeDaten, ...uk.fehlendeDaten, ...fp.fehlendeDaten],
    nichtZugeordnet: [...wp.nichtZugeordnet, ...uk.nichtZugeordnet, ...fp.nichtZugeordnet, ...pj.nichtZugeordnet],
    nichtGelesen: Object.keys(quellen).filter((k) => quellen[k] !== "gelesen").sort(),
  };
}
