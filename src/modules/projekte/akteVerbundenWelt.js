// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D18-003.
//  LE MONDE DE « VERBUNDEN » DE L'AKTE, EN FONCTION PURE.
//
//  Mesuré (profil qm, U310 Baustelle Muster A) : « Verbunden · 3 von 11
//  Gruppen gelesen », huit groupes « nicht gelesen — Diese Quelle wurde dem
//  Schirm nicht mitgegeben », sans aucune erreur réseau. L'écran possédait ou
//  pouvait lire ces sources ; il ne les passait pas.
//    · Material — `materialVerlauf(weeks)` : dérivé du plan déjà chargé, aucune
//      lecture de plus.
//    · Auftrag & Machbarkeit — les variantes RANGÉES aux projets (projekteQ,
//      déjà lu par l'écran pour la chaîne « neuer Auftrag »).
//    · Unterkünfte, Lektionen — une lecture chacune, AU CLIC (« Weitere
//      Quellen lesen ») : l'Akte ne paie pas au premier rendu ce que peu de
//      visites regardent.
//  Même règle que l'écran : une source PAS ENCORE LUE reste ABSENTE (« nicht
//  gelesen »), une source lue à vide se pose vide (« nichts verbunden »).
//  Restent non branchées, et le disent : Marge (Rentabilität du Statistiker)
//  et Offene Aufgaben (la file de décisions d'un profil).
// ============================================================
import { materialVerlauf } from "../material/logic.js";

export function akteVerbundenWelt({ jetzt, weeks, lnState, nichtkonformitaeten, stammdaten, auditProbe,
  projekte, unterkuenfte, lehren } = {}) {
  const w = { jetzt };
  if (Array.isArray(weeks) && weeks.length) {
    w.weeks = weeks;
    try { w.materialVerlauf = materialVerlauf(weeks); } catch { /* plan illisible : « nicht gelesen » */ }
  }
  if (lnState !== undefined) w.lnState = lnState || {};
  if (nichtkonformitaeten !== undefined) w.nichtkonformitaeten = nichtkonformitaeten || [];
  if (stammdaten) w.stammdaten = stammdaten;
  if (auditProbe) w.auditProbe = auditProbe;
  if (projekte !== undefined) {
    w.varianten = (projekte || []).flatMap((p) => (p && Array.isArray(p.varianten) ? p.varianten : []));
  }
  if (unterkuenfte !== undefined) w.unterkuenfte = unterkuenfte || [];
  if (lehren != null) w.lehren = lehren;
  return w;
}
