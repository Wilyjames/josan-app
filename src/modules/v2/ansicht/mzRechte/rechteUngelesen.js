// ============================================================
//  V2 · ANSICHT · mzRechte/rechteUngelesen.js (compte 2, I161g, 19.12.2026) — droits non lus ≠ « rien à faire » ; lecture
//  incomplète → l'en-tête le dit. PORTÉ D'I161f (écarté par C1 07:58Z) : seulement le minimum dont I161g a besoin — la clé
//  `fix:v2_mz_rechte_ungelesen_1219`, `mzRechteAn`, `RECHTE_GRUND`, `mitRechten` (texte d'I161f 1690589e64, inchangé). Le montage
//  d'I161f dans V2MeinZwilling (droits non lus, patch I161f/mz-kopie/01) N'EST PAS repris.
//  ① « Heute zuerst » (HeuteZuerst.jsx:117, lot audit 10.4) : sous concept:v2_echte_daten_1217 AN, `useV2Verdikte` (anschluss/
//     EchtAnsicht.jsx:29) rend `[]` quand `L.darf.plan` est faux, y compris quand les droits ne sont pas encore lus (`L.gelesen`
//     faux, anschluss/sicht.js:67) ; mzModell reçoit `gelesen: true` et `ersterSchirm` conclut « Heute keine eigenen Schritte oder
//     Aufträge offen ». Correctif : `mitRechten` (via le hook useRechte.js) → aucune donnée, motif « Rechte nicht gelesen ».
//  ② « Mein Zwilling », lecture incomplète ET tâches trouvées : l'en-tête comptait les tâches (« 5 eigene Aufgaben offen ») au-dessus
//     de « Noch nicht vollständig geprüft ». Concept §10.2 (ligne Mein digitaler Zwilling) : « Quand la lecture est incomplète,
//     remplacer le premier message par Eigene Aufgaben noch nicht vollständig geprüft » ; §10.7 : les étapes exploitables restent.
//  Clé livrée AUS ; agit seulement avec echte_daten AN. AUS : chaque fonction rend son entrée (même objet) → écrans identiques à
//  l'octet. Montés par les patchs C1 docs/plan-1217/compte2/besoins/I161g/. Fiche docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md.
//  PUR : aucune lecture, aucune horloge.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const V2_MZ_RECHTE = "fix:v2_mz_rechte_ungelesen_1219";
const an = (f) => { try { return f() === true; } catch { return false; } };
export const mzRechteAn = () => an(() => schalterAn(V2_MZ_RECHTE)) && an(v2EchteDatenAn);
export const RECHTE_GRUND = "Rechte nicht gelesen: keine Aussage über eigene Aufgaben.";

/** `wahl` = { daten, echt, grund } (sortie de useV2Verdikte, voll) ; `L` = le lecteur (useLeser). */
export function mitRechten(wahl, L) {
  if (!mzRechteAn() || !wahl || !wahl.echt || (L && L.gelesen)) return wahl;
  return { ...wahl, daten: [], grund: RECHTE_GRUND };
}

/** ② — le libellé du concept (§10.2) quand la lecture est incomplète ; les tâches trouvées restent listées (§10.7). */
export const KOPF_UNVOLLSTAENDIG = "Eigene Aufgaben noch nicht vollständig geprüft";

/** Sortie de mzModell (V2MeinZwilling) : AUS, lecture complète ou aucune tâche → même objet ; sinon l'en-tête du concept. */
export function mitKopf(m) {
  if (!mzRechteAn() || !m || !m.unvollstaendig || !m.eigene) return m;
  return { ...m, satz: KOPF_UNVOLLSTAENDIG };
}
