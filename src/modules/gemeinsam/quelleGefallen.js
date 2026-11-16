// ============================================================
//  13.11.2026 · T28 (GfCockpit:181, M3.css37) — UN CHIFFRE NON LU N'EST PAS UN ZÉRO.
//  Vrai si une des clés de `quelle` est tombée (lib/leseFehler.js, rempli par sGet)
//  ET si l'interrupteur read_from["ui:fehlerzustand"] est EIN. AUS : toujours faux
//  (l'app d'aujourd'hui à l'identique). Pour un écran qui montre des chiffres
//  (« nicht gemessen ») et pas un état vide (là : LeerOderFehlerSchalter).
// ============================================================
import { useLeseFehler } from "../../lib/leseFehlerHook.js";
import { fehlerzustandAn } from "./FehlerZustand.jsx";

export function useQuelleGefallen(quelle) {
  const gefallen = useLeseFehler(quelle);
  return !!gefallen && fehlerzustandAn();
}
