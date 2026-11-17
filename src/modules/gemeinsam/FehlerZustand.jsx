/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  12.11.2026 · T28 (M3.t28) — UNE PANNE N'EST PAS « RIEN À FAIRE ».
//
//  Un écran qui lit ses données et ne les reçoit pas (réseau, 5xx, délai)
//  montrait son état vide : « Keine Einträge », « Nichts zu tun ». La personne
//  croyait la liste vide. La lecture tombée est déjà DITE par la bibliothèque
//  (lib/leseFehler.js, rempli par `sGet` ; `q.isError` côté React Query) :
//  cet élément la montre à la place de l'état vide.
//
//  Interrupteur `read_from["ui:fehlerzustand"] = "an"`, STANDARD AUS :
//  AUS, `children` est rendu tel quel (l'app d'aujourd'hui à l'identique).
//  EIN : lecture tombée (`fehler`, ou le registre pour `quelle`) → le
//  `LeseFehlerHinweis` (« Konnte nicht geladen werden … », « Erneut laden »).
//  Banc : src/modules/gemeinsam/__tests__/t28-fehlerzustand.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx";
import { useLeseFehler } from "../../lib/leseFehlerHook.js";

export const FEHLERZUSTAND_SCHALTER = "ui:fehlerzustand";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function fehlerzustandAn() {
  try { return schalterAn(FEHLERZUSTAND_SCHALTER) === true; } catch { return false; }
}

/**
 * L'état vide d'un écran, qui devient l'état d'erreur quand la lecture est tombée.
 * `fehler` : la lecture de l'écran a échoué (ex. `q.isError`) ; `quelle` : clé(s) lues par `sGet`.
 * `onErneut` : relire (ex. `() => q.refetch()`) ; sans lui, les clés de `quelle` sont relues.
 */
export function LeerOderFehlerSchalter({ quelle = null, fehler = false, onErneut = null, text = null, className = "empty", children = null }) {
  const gefallen = useLeseFehler(quelle);
  if (!fehlerzustandAn() || (!gefallen && !fehler)) return children;
  return <LeseFehlerHinweis quelle={quelle} fehler={!!fehler} onErneut={onErneut} text={text} className={className} />;
}
