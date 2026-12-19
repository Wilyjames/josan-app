// ============================================================
//  V2 · ANSICHT · mzRechte/rechteUngelesen.js (compte 2, I161f, 19.12.2026) — « Mein Zwilling » ne dit plus « Keine eigene
//  Aufgabe offen » quand les DROITS ne sont pas lus. Constat (banc src/__tests__/c2-i161f-1219) : sous concept:v2_echte_daten_1217
//  AN, `useV2Verdikte` (anschluss/EchtAnsicht.jsx:29) rend `[]` quand `L.darf.plan` est faux, y compris quand les droits ne sont
//  pas encore lus (`L.gelesen` faux, anschluss/sicht.js:67) ; `datenWahl` prend cette liste vide pour une lecture réelle, et
//  mzModell (mz/modell.js:215) conclut « Keine eigene Aufgabe offen · Geprüft: 0 Einsätze dieser Woche » sous la bannière
//  « Rechte nicht gelesen ». Un faux « rien à faire ».
//  Clé `fix:v2_mz_rechte_ungelesen_1219`, livrée AUS ; agit seulement avec echte_daten AN. AUS : `mitRechten` rend son entrée
//  telle quelle (même objet) → l'écran identique à l'octet. AN et droits non lus : aucune donnée, motif « Rechte nicht gelesen »
//  → « Noch nicht vollständig geprüft ». Monté par le patch C1 docs/plan-1217/compte2/besoins/I161f/mz-kopie/ (V2MeinZwilling.jsx,
//  zone mz). Fiche docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md. PUR : aucune lecture, aucune horloge.
//  I161g (même clé, même Rückweg) : ① « Heute zuerst » (HeuteZuerst.jsx:117, lot audit 10.4, même chemin useVerdikte → mzModell) passe
//  par `mitRechten` (patch C1 besoins/I161g/heute-zuerst) ; ② « Mein Zwilling », lecture incomplète ET tâches trouvées → l'en-tête ne
//  compte plus les tâches comme une liste complète : « Eigene Aufgaben noch nicht vollständig geprüft » (concept §10.2, ligne Mein
//  digitaler Zwilling : « Quand la lecture est incomplète, remplacer le premier message par … » ; §10.7 : les étapes exploitables restent
//  montrées), `mitKopf`, patch C1 besoins/I161g/mz-kopf.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const V2_MZ_RECHTE = "fix:v2_mz_rechte_ungelesen_1219";
const an = (f) => { try { return f() === true; } catch { return false; } };
export const mzRechteAn = () => an(() => schalterAn(V2_MZ_RECHTE)) && an(v2EchteDatenAn);
export const RECHTE_GRUND = "Rechte nicht gelesen: keine Aussage über eigene Aufgaben.";

/** `wahl` = le choix de V2MeinZwilling ({ daten, echt, grund, gelesen }) ; `L` = le lecteur (useLeser). */
export function mitRechten(wahl, L) {
  if (!mzRechteAn() || !wahl || !wahl.echt || (L && L.gelesen)) return wahl;
  return { ...wahl, daten: [], grund: RECHTE_GRUND };
}

/** I161g ② — le libellé du concept (§10.2) quand la lecture est incomplète ; les tâches trouvées restent listées (§10.7). */
export const KOPF_UNVOLLSTAENDIG = "Eigene Aufgaben noch nicht vollständig geprüft";

/** Sortie de mzModell (V2MeinZwilling) : AUS, lecture complète ou aucune tâche → même objet ; sinon l'en-tête du concept. */
export function mitKopf(m) {
  if (!mzRechteAn() || !m || !m.unvollstaendig || !m.eigene) return m;
  return { ...m, satz: KOPF_UNVOLLSTAENDIG };
}
