// ============================================================
//  V2 · L6 GEDÄCHTNIS · dossierBezug.js (T-D, 16.12.2026 ; renommé en vague 2 : ce n’est plus une copie locale) — ALIGNÉ SUR LE DOSSIER DE T-A (v2/dossier/entscheidung.js).
//  Les identifiants et la trace viennent de T-A, importés (pas recopiés) :
//    dossier   = dossierOeffnen(…) : { id: "ent-<16 hex>", phase, ausgang: { stichtag (minute) }, operationen, pruefung, … }
//    operation = { id: "op-<16 hex>", schluessel: "v2:<entscheidung>:<schritt>", schritt, modul, geste, art, nurMensch,
//                  extern, abhaengig, ziel, status (OP_STATUS), versuche, antworten: [{ status, antwortId, zeit, text }] }
//  Ce fichier n'ajoute que des LECTURES (aucun champ renommé, aucun champ nouveau dans les objets de T-A) :
//    · istBelegt(op) : le module a confirmé — status « bestaetigt » ET une réponse « bestaetigt » datée (antworten[].zeit) ;
//      un envoi (« gesendet »), un appel sans réponse (« ohne_antwort ») ou un clic ne sont PAS une exécution attestée ;
//    · belegtZeit(op) : la minute de cette confirmation ;
//    · gehoertZu(dossier, op) : op.id === operationsId(dossier.id, op.schritt) (même format d'id que T-A).
//  Les observations (réponses sur des Schichten) n'existent pas chez T-A : forme locale { id, schicht, minuten, zeit }.
//  Temps : minutes depuis epoch (CONTRAT §2) ; une chaîne ISO est convertie.
//  PUR : importe v2/dossier/entscheidung.js (→ kern, autopilotRessourcen/planer.js → inventar.js, purs — banc reinheit).
// ============================================================
import { entscheidungsId, operationsId, operationsSchluessel, OP_STATUS, PHASEN } from "../dossier/entscheidung.js";

export { entscheidungsId, operationsId, operationsSchluessel, OP_STATUS, PHASEN };

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Minute epoch depuis une minute entière ou une chaîne ISO ; null sinon. */
export function zeitMinute(v) {
  if (Number.isInteger(v)) return v;
  const s = txt(v);
  if (!s || !Number.isFinite(Date.parse(s))) return null;
  return Math.floor(Date.parse(s) / 60000);
}

/** La confirmation datée du module (la première « bestaetigt »), ou null. */
export function belegtZeit(o) {
  if (!o || o.status !== "bestaetigt" || !Array.isArray(o.antworten)) return null;
  const a = o.antworten.find((x) => x && x.status === "bestaetigt" && zeitMinute(x.zeit) != null);
  return a ? zeitMinute(a.zeit) : null;
}

/** Une opération est ATTESTÉE quand le module l'a confirmée et a daté sa réponse. */
export const istBelegt = (o) => belegtZeit(o) != null;

/** L'opération appartient-elle à ce dossier (même format d'id que T-A) ? */
export const gehoertZu = (d, o) => !!d && !!o && txt(o.id) === operationsId(d.id, o.schritt);

/** Une opération est-elle partie vers un module (au moins envoyée) ? « geplant » ne compte pas comme tentative. */
export const istVersuch = (o) => !!o && o.status !== "geplant";

/** Les Schichten visées par les opérations d'un dossier (champ `ziel` de T-A), plus d'éventuelles cibles explicites. */
export function zielSchichten(d, extra = []) {
  const ops = d && Array.isArray(d.operationen) ? d.operationen : [];
  return [...new Set([...ops.map((o) => txt(o.ziel)), ...(Array.isArray(extra) ? extra : []).map(txt)].filter(Boolean))];
}

export function normBeobachtung(b = {}) {
  const m = Number(b.minuten);
  return { id: txt(b.id), schicht: txt(b.schicht), minuten: Number.isFinite(m) && m >= 0 ? m : null, zeit: zeitMinute(b.zeit ?? b.am), art: txt(b.art) || "bestaetigt" };
}
