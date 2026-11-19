// ============================================================
//  UI-TEXTE 1119 (M6.diag, ticket M6 a50h) — LE BANDEAU « VOM SERVER ABGELEHNT » DIT LA VRAIE CAUSE.
//  Constat : quand le serveur refuse une écriture (42501) parce que le MOIS EST CLOS (« Monat AAAA-MM ist
//  abgeschlossen — zuerst den Monat wieder öffnen », gardes de mois clos), la saisie part au Papierkorb et le
//  bandeau de la OfflineLeiste dit « … — keine Berechtigung. Nicht gespeichert … ». La cause est fausse : la
//  personne a le droit, c'est le mois qui est fermé. Le toast, lui, montre déjà le message du serveur.
//  Clé NEUVE, ÉTEINTE : `ui:abgelehnt_grund_server_1119`.
//   AUS : tout comme aujourd'hui — rien n'est gardé de plus, le bandeau dit « keine Berechtigung ».
//   AN  : la mise de côté garde le message du refus (`serverGrund`, 200 signes au plus) ; le bandeau dit la
//         cause du serveur quand c'est un mois clos, ou un message de garde connu ; « keine Berechtigung » sinon
//         (refus générique de Postgres — RLS, « permission denied » — ou aucun message).
//  Fiche : docs/schalter/ui-abgelehnt-grund-server-1119.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const ABGELEHNT_GRUND_SCHALTER = "ui:abgelehnt_grund_server_1119";
export const SERVER_GRUND_MAX = 200;
const MONAT_ZU = /Monat \d{4}-\d{2} ist abgeschlossen/;
// Un refus générique (RLS, droit de table, jeton) ne dit RIEN de plus que « keine Berechtigung ».
const GENERISCH = /row-level security|permission denied|violates|policy|jwt|not allowed|unauthori[sz]ed|forbidden/i;

let forciert = null;
export function abgelehntGrundAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(ABGELEHNT_GRUND_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement. */
export function abgelehntGrundSetzen(an) { forciert = an == null ? null : !!an; }

/** Le message d'un refus serveur, nettoyé (une ligne, ≤ 200 signes), ou null. */
export function serverGrundAus(fehler) {
  const m = fehler && (typeof fehler === "string" ? fehler : (fehler.message || fehler.details || ""));
  const t = String(m || "").replace(/\s+/g, " ").trim();
  return t ? t.slice(0, SERVER_GRUND_MAX) : null;
}

/** La cause à dire au bandeau, pour une liste d'entrées mises de côté ({ serverGrund }), ou null
 *  (= « keine Berechtigung », le texte d'aujourd'hui). Le mois clos passe d'abord. */
export function abgelehntUrsache(eintraege) {
  const gruende = (eintraege || []).map((x) => x && x.serverGrund).filter((g) => typeof g === "string" && g.trim());
  const zu = gruende.find((g) => MONAT_ZU.test(g));
  if (zu) return zu;
  const bekannt = gruende.find((g) => !GENERISCH.test(g));
  return bekannt || null;
}
