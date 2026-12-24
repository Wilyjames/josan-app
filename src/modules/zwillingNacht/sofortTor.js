// ============================================================
//  24.12.2026 · T3, lot 2 — LA PORTE : une absence vient d'être accordée (abwesenheit/wirkung.js l'appelle).
//  Clé zwilling:nacht_probe_1224 éteinte : rien, aucun code chargé. Allumée : la feuille se charge et se montre, sans rien retenir
//  (l'appelant n'attend pas). Jamais une erreur vers l'appelant : la décision sur l'absence est déjà enregistrée.
// ============================================================
import { nachtProbeAn } from "./schalter.js";

/** @returns true : la proposition est lancée ; false : clé éteinte. */
export function ausfallSofort(antrag) {
  if (!nachtProbeAn() || !antrag) return false;
  import("./sofortZeigen.jsx").then((m) => m.sofortZeigen(antrag)).catch((e) => console.warn("[nacht-probe] Ersatzplan nicht gezeigt", e));
  return true;
}
