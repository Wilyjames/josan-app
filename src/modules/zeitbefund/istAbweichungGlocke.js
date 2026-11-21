// ============================================================
//  NUIT 21.11.2026 (M8.material, n°140) — LA CLOCHE « Abweichung Ist/Soll » TOMBE QUAND L'IST EST VALIDÉ.
//  OUI de M3 POUR CODER (yh6f, DECISIONS-36 B). Constat : whb7 / k08v.
//
//  Une Ist-Zeit écrite « offen » fait sonner dispo:einsatzleiter : cloche `ist-abweichung:<case>`
//  (repository.js `istSetzen`, ZF-04 ; MaPlan.jsx `saveIst` pour le Mitarbeiter hors tolérance). Rien ne la
//  retirait : l'Ist validé (« ok ») ou effacé, elle restait non lue chez CHAQUE Einsatzleiter.
//
//  Sous la clé : dès qu'une écriture du BUREAU (pas du Mitarbeiter) laisse la case hors de « offen » —
//  validée, ou effacée —, la cloche de CETTE case est retirée, EN TÂCHE DE FOND : le geste n'attend jamais
//  la porte des cloches et n'en reçoit aucune erreur (règle du train n°1). Une case qui reste « offen »
//  n'appelle rien. La cloche regroupée « rückwirkend » (autre id, autre clé) n'est pas touchée.
//
//  Ce fichier n'écrit AUCUN Ist ni Zeitbefund et ne touche aucun calcul. repository.js est cité par numéro
//  de ligne : ses deux appels sont posés en fin de ligne existante, il garde ses 1567 lignes.
//
//  INTERRUPTEUR `zeitbefund:ist_abweichung_glocke_1121`, AUS (règle de M6 : le lot RETIRE une cloche visible).
//   · AUS (défaut, absente, toute autre valeur que "an", carte illisible) : aujourd'hui, octet pour octet —
//     la porte du retrait n'est pas appelée ;
//   · "an" : l'Ist validé ou effacé par le bureau retire sa cloche.
//  Fiche : docs/schalter/zeitbefund-ist-abweichung-glocke-1121.md
//  Banc : src/__tests__/m8-nuit-1121/zeitbefund-ist-abweichung-glocke.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const IST_ABWEICHUNG_GLOCKE_SCHALTER = "zeitbefund:ist_abweichung_glocke_1121";
/** Le seul lecteur de la clé ; seule la valeur "an" allume, toute erreur de lecture = AUS. */
export function istAbweichungGlockeAn() { try { return schalterAn(IST_ABWEICHUNG_GLOCKE_SCHALTER) === true; } catch { return false; } }

/** L'id de la cloche à retirer, ou null. Pur. `k` : la clé de la case de state:ist ; `wert` : la case
 *  APRÈS le geste (null = effacée). Une case qui reste « offen » ne retire rien. */
export function istAbweichungGlockeId(k, wert) {
  const z = clean(k);
  if (!z) return null;
  if (wert && typeof wert === "object" && clean(wert.st) === "offen") return null;
  return "ist-abweichung:" + z;
}

/** Retire sans attendre. Ne lève jamais, ne rend rien. Clé éteinte : rien n'est appelé. */
export function istAbweichungGlockeAus(repo, k, wert) {
  if (!istAbweichungGlockeAn()) return;
  const gid = istAbweichungGlockeId(k, wert);
  if (!gid || !repo) return;
  void Promise.resolve().then(() => repo.zurueckziehenAlle([gid]))
    .catch((e) => { console.warn("[zeitbefund] Glocke « Abweichung Ist/Soll »", e); });
}
