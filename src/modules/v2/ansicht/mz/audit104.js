// ============================================================
//  V2-MZ · AUDIT 10.4 (rapport docs/plan-1217/audit/AUDIT-10-4.md, compte 2) — les écarts qui tombent dans mz/**, sous LA
//  clé de l'audit, concept:v2_audit_10_4_1219 (même chose : pas de 2e clé). Un seul calcul : `ersterSchirm` du voisin
//  v2/audit104/erster.js (pur, sans paie). PUR ici aussi.
//   · E-3 : la ligne §10.2 compte les actions V2 ET les étapes et ordres attribués (Meine Schritte, Meine Aufträge) ;
//           une source non lue → « Eigene Aufgaben noch nicht vollständig geprüft » (mzLibell, concept 10.2) ;
//   · E-4 : « Wo werde ich gebraucht? » ne mène jamais à « Im Blick behalten » (sans action personnelle) ;
//   · E-5 : le cas « zu bestätigen » de l'Einsatzleitung : « Bestätigung nachfassen » (la réponse à relancer), plus
//           « Besetzung bestätigen » ;
//   · E-8 : « Vertretung: nicht gelesen. » reçoit « Erneut prüfen » (le relais host.jsx relit) — rendu dans V2MeinZwilling.
//  AUS : null / le verbe d'hier — l'écran d'hier à l'identique.
// ============================================================
import { v2Audit104An } from "../../audit104/schalter.js";
import { ersterSchirm } from "../../audit104/erster.js";

export const NACHFASSEN = Object.freeze({ alt: "Besetzung bestätigen", verb: "Bestätigung nachfassen", ergebnis: "Antwort des Teams eingeholt" });

/** E-5 : le verbe et le résultat attendu d'une règle (AUS : ceux de la règle). */
export function verbUndErgebnis(r, an = v2Audit104An) {
  return r && r.verb === NACHFASSEN.alt && an() ? { verb: NACHFASSEN.verb, ergebnis: NACHFASSEN.ergebnis } : { verb: r && r.verb, ergebnis: r && r.ergebnis };
}

/**
 * E-3 / E-4 : → null (AUS) ou { eigene, vollstaendig, ziel(aktion), schirm }. `ziel` : l'ancre que l'action de la ligne
 * ouvre — la première liste où le profil agit, sinon la liste commune ; jamais « v2.mz.blick » ; « Erneut prüfen » : null.
 */
export function mzErster({ m = null, daten = null, heute = "", gemeinsam = null } = {}, an = v2Audit104An) {
  if (!an()) return null;
  const s = ersterSchirm({ mz: m, daten, heute, gemeinsam });
  return { eigene: s.eigene, vollstaendig: s.vollstaendig, ziel: (aktion) => (aktion === "Erneut prüfen" ? null : s.gebraucht), schirm: s };
}

/**
 * QUELLEN « null statt 0 » (§10.4 « Zéro réel » : préciser le périmètre) : sans source lue, jamais un 0 ni « kein Profil ».
 * → {} (AUS, ou lu avec un profil) ; sinon les remplacements pour mzModell : { leer, eigeneText, profilText }.
 */
export function nullStatt0({ gelesen = true, meine = [], geteilt = 0 } = {}, an = v2Audit104An) {
  if (!an()) return {};
  const profilText = meine.length ? null : "Profil nicht gelesen";
  if (gelesen) return profilText ? { profilText } : {};
  return { profilText, eigeneText: "nicht gelesen", leer: { text: "Eigene Aufgaben nicht gelesen", umfang: "Noch kein Wochenplan geöffnet: keine Einsätze geprüft.", geteilt } };
}
