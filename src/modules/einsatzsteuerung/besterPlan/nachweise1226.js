// ZWILLING-SMART-2 (26.12.2026 ; Schlüssel planung:plan_ungeprueft_1226) · DIE NACHWEISE FÜR DEN BESTEN PLAN : ein Plan, eine Zahl für alle Profile.
//  Der Server schickt jedem Büro-Profil mit Wochenplan die Dokumente OHNE die medizinischen. Fehlte dem Profil aber das Ja / Nein über die medizinischen (Fuhrpark),
//  hielt die App ALLE zurück (v2Zufuhr.js, dossierSichtbar) : 157,5 Std. offen, wo die Einsatzleitung 225 las. Und im Worker fehlte der medizinische Richter ganz :
//  die Einsatzleitung rechnete ohne ihn, ohne es zu sagen.
//   · Dokumente, die der Server diesem Profil ohnehin gibt, zählen ;
//   · darf es das Ja / Nein fragen, fragt es (medizinVorfragen) und der Worker bekommt die Antworten ;
//   · darf es nicht, oder fehlt eine Antwort : die medizinischen Typen bleiben draußen, und die Karte sagt es. Kein Recht mehr, kein Grund, kein Dokument mehr als vorher.
import { voraussetzungsFunktionen } from "../../v2/anschluss/juges/dokumente.js";
import { MEDIZIN_QUELLE } from "./sicht.js";

const zaehlt = (t) => !!t && (!!t.pflicht || voraussetzungsFunktionen(t).length > 0);

/** @returns {{ stand, urteile: null | [[schluessel, urteil]], ungeprueft: [Quelle] }} `montag` : JJJJ-MM-TT der gerechneten Woche. */
export async function nachweiseFuerPlan(stand, montag, { medizin = null, lesen = null, tage = null } = {}) {
  const M = medizin || await import("../../verwaltung/medizinUrteil.js");
  if (!M.medizinVerdeckt()) return { stand, urteile: null, ungeprueft: [] };   // Verwaltung, Chefin : das ganze Dossier, wie immer
  let docs = Array.isArray(stand.maDokumente) ? stand.maDokumente : null;
  if (!docs) {
    const vw = await (lesen || (await import("../../../lib/storage.js")).sGet)("state:verwaltung", null);
    docs = vw && Array.isArray(vw.maDokumente) ? vw.maDokumente : null;
  }
  const typen = Array.isArray(stand.dokumentTypen) ? stand.dokumentTypen : null;
  if (!docs || !typen) return { stand, urteile: null, ungeprueft: [] };   // nicht gelesen : der Rechner nennt die Quelle selbst
  if (!typen.some((t) => M.serverTyp(t) && zaehlt(t))) return { stand: { ...stand, maDokumente: docs }, urteile: null, ungeprueft: [] };
  const leute = ((stand.sd && stand.sd.mitarbeiter) || []).filter((m) => m && m.id != null), T = tage || (await import("../../planspielFassung/direkt/teile/appstand.js")).urteilTage;
  const da = !M.medizinGesperrt() && await M.medizinVorfragen(leute.flatMap((m) => T(montag).map((datum) => ({ maId: String(m.id), datum }))));
  if (da) return { stand: { ...stand, maDokumente: docs }, urteile: M.medizinAntworten(), ungeprueft: [] };
  return { stand: { ...stand, maDokumente: docs, dokumentTypen: typen.filter((t) => !M.serverTyp(t)) }, urteile: null, ungeprueft: [MEDIZIN_QUELLE] };
}
