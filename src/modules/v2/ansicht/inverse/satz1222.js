// ============================================================
//  V2 · ÉCRANS · inverse/satz1222.js (C2-KONZEPT, 22.12.2026) — clé fix:zielsuche_satz_1222, livrée AUS
//  (fiche docs/schalter/fix-zielsuche-satz-1222.md). Recette des 60 cas, D16.
//  La phrase du moteur (ziel/varianten.js satzVon) nomme les engagements par leur identifiant (« KW51-2026|0|0 … bleiben geschützt »)
//  et parle d'un « neuer Auftrag » : sur la semaine réelle il n'y en a pas — `neue` = les Schichten du plan qui ont un poste ouvert
//  (ziel/lesen/realZustand.js). Ici la même conclusion, dite avec les Schichten et leur Baustelle. Aucun calcul ; le moteur reste tel quel.
//  PUR.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const ZIEL_SATZ_SCHALTER = "fix:zielsuche_satz_1222";
export const zielSatzAn = () => { try { return schalterAn(ZIEL_SATZ_SCHALTER) === true; } catch { return false; } };

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const schichten = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
/** Les Baustellen des engagements (trois au plus, puis « und n weitere »). Un nom absent est dit, jamais remplacé par l'identifiant. */
function orte(ids, engagements) {
  const name = new Map(liste(engagements).map((e) => [e.engagementId, txt(e.baustelle)]));
  const n = [...new Set(liste(ids).map((id) => name.get(id) || "Baustelle ohne Namen"))].sort((a, b) => a.localeCompare(b, "de"));
  return n.length <= 3 ? n.join(", ") : `${n.slice(0, 3).join(", ")} und ${n.length - 3} weitere`;
}

/** @param e  le résultat de zielSuche (montants déjà masqués selon le profil) ; @param engagements  ceux de l'état lu */
export function satzAusPlan(e, engagements) {
  const M = (e && e.mandat) || {}, g = liste(M.geschuetzt), neu = liste(M.neue);
  const max = e && e.maximum ? txt(e.maximum.text) : "";
  const kopf = !g.length ? "Keine Schicht dieser Woche ist voll besetzt."
    : e.referenz && e.referenz.zustand === "nicht_moeglich" ? (e.vollstaendig ? `Nicht alle besetzten Schichten sind haltbar (${orte(g, engagements)}).` : `Für die besetzten Schichten (${orte(g, engagements)}) wurde in der begrenzten Suche keine Lösung gefunden; unmöglich ist es damit nicht.`)
      : `${schichten(g.length)} voll besetzt, ${g.length === 1 ? "bleibt" : "bleiben"} wie geplant (${orte(g, engagements)}).`;
  if (!neu.length) return `${kopf} Kein Posten ist offen.`;
  const offen = `${schichten(neu.length)} mit offenen Posten (${orte(neu, engagements)})`;
  if (!e.sparsam) return [kopf, `${offen}: ${e.vollstaendig ? "so nicht zu besetzen." : "in der begrenzten Suche keine Lösung gefunden."}`, max].filter(Boolean).join(" ");
  const v = e.sparsam;
  return [kopf, `${offen}: ${e.vollstaendig ? "" : "beste bisher geprüfte Variante "}„${v.titel}“, ${v.volumen.text} möglich, wenn bestätigt; Mehrkosten ${v.mehrGegenReferenz ? v.mehrGegenReferenz.text : "nicht gemessen"}.`].join(" ");
}
