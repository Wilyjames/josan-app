// ============================================================
//  V2 · ANSICHT · mzRechte/rechteUngelesen.js (compte 2, I161g, 19.12.2026) — droits non lus ≠ « rien à faire » ; lecture
//  incomplète → l'en-tête le dit. I161f et I161g RÉUNIS, sans l'historique d'I161f (C1 : le commit 006b40d5c0 est écarté, pas la
//  clé) : la clé `fix:v2_mz_rechte_ungelesen_1219`, `mzRechteAn`, `RECHTE_GRUND`, `mitRechten` (texte d'I161f 1690589e64).
//  ⓪ (I161f) « Mein Zwilling », droits non lus : `useV2Verdikte` rend `[]`, mzModell conclut « Keine eigene Aufgabe offen · Geprüft:
//     0 Einsätze dieser Woche » sous la bannière « Rechte nicht gelesen » → `mitRechten` : aucune donnée, « Noch nicht vollständig geprüft ».
//  ① « Heute zuerst » (HeuteZuerst.jsx:117, lot audit 10.4) : sous concept:v2_echte_daten_1217 AN, `useV2Verdikte` (anschluss/
//     EchtAnsicht.jsx:29) rend `[]` quand `L.darf.plan` est faux, y compris quand les droits ne sont pas encore lus (`L.gelesen`
//     faux, anschluss/sicht.js:67) ; mzModell reçoit `gelesen: true` et `ersterSchirm` conclut « Heute keine eigenen Schritte oder
//     Aufträge offen ». Correctif : `mitRechten` (via le hook useRechte.js) → aucune donnée, motif « Rechte nicht gelesen ».
//  ② « Mein Zwilling », lecture incomplète ET tâches trouvées : l'en-tête comptait les tâches (« 5 eigene Aufgaben offen ») au-dessus
//     de « Noch nicht vollständig geprüft ». Concept §10.2 (ligne Mein digitaler Zwilling) : « Quand la lecture est incomplète,
//     remplacer le premier message par Eigene Aufgaben noch nicht vollständig geprüft » ; §10.7 : les étapes exploitables restent.
//  Clé livrée AUS ; agit seulement avec echte_daten AN. AUS : chaque fonction rend son entrée (même objet) → écrans identiques à
//  l'octet. Montés par les patchs C1 docs/plan-1217/compte2/besoins/I161g/ (mz/01 : ⓪ + ② ; heute-zuerst/01 : ①). Fiche docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md.
//  PUR : aucune lecture, aucune horloge.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const V2_MZ_RECHTE = "fix:v2_mz_rechte_ungelesen_1219";
const an = (f) => { try { return f() === true; } catch { return false; } };
export const mzRechteAn = () => an(() => schalterAn(V2_MZ_RECHTE)) && an(v2EchteDatenAn);
export const RECHTE_GRUND = "Rechte nicht gelesen: keine Aussage über eigene Aufgaben.";

/** `wahl` = { daten, echt, grund[, gelesen] } (sortie de useV2Verdikte voll, ou le choix de V2MeinZwilling) ; `L` = le lecteur (useLeser). */
export function mitRechten(wahl, L) {
  if (!mzRechteAn() || !wahl || !wahl.echt || (L && L.gelesen)) return wahl;
  return { ...wahl, daten: [], grund: RECHTE_GRUND };
}

/** ② — le libellé du concept (§10.2) quand la lecture est incomplète ; les tâches trouvées restent listées (§10.7). */
export const KOPF_UNVOLLSTAENDIG = "Eigene Aufgaben noch nicht vollständig geprüft";

/** Sortie de mzModell (V2MeinZwilling) : AUS ou lecture complète → même objet. Lecture incomplète : des tâches trouvées → l'en-tête
 *  du concept ; aucune tâche → la conclusion dépendante « Keine eigene Aufgabe offen · Geprüft: 0 … » est retirée (§10.7 : « désactiver
 *  uniquement les conclusions dépendantes »), l'en-tête « Noch nicht vollständig geprüft » et le motif restent. */
export function mitKopf(m) {
  if (!mzRechteAn() || !m || !m.unvollstaendig) return m;
  if (m.eigene) return { ...m, satz: KOPF_UNVOLLSTAENDIG };
  return m.leer ? { ...m, leer: null } : m;
}

/** ③ (I169) — « Heute zuerst » hors suite (HeuteZuerst.jsx:124, patch C1 besoins/I169/heute-zuerst-124/) : sortie de `ersterSchirm`.
 *  Lecture incomplète (`vollstaendig` faux : Dossiers, Schritte ou Aufträge non lus) ET des étapes trouvées → l'en-tête du concept
 *  (§10.2 l.768) au lieu de « N eigene Schritte heute offen » ; les étapes, « Nicht gelesen: … » et l'action restent (§10.7).
 *  AUS, lecture complète ou aucune étape → même objet. */
export function schirmMitKopf(s) {
  if (!mzRechteAn() || !s || s.vollstaendig !== false || !s.eigene) return s;
  return { ...s, satz: KOPF_UNVOLLSTAENDIG };
}
