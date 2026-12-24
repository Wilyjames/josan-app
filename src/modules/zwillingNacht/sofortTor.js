// ============================================================
//  24.12.2026 · T3, lot 2 — LA PORTE : une absence vient d'être accordée (abwesenheit/wirkung.js l'appelle), ou un véhicule vient de
//  tomber (fuhrpark/hooks.js : panne signalée, atelier, stillgelegt).
//  Clé zwilling:nacht_probe_1224 éteinte : rien, aucun code chargé. Allumée : la feuille se charge et se montre, sans rien retenir
//  (l'appelant n'attend pas). Jamais une erreur vers l'appelant : la décision sur l'absence est déjà enregistrée.
//  LA PORTE DE RÔLE EST ICI, AVANT LE CHARGEMENT : sans droit sur le Wochenplan (un Mitarbeiter qui signale une panne), la feuille et
//  tout ce qu'elle tire (le Zwilling du bureau) ne sont pas même chargés.
// ============================================================
import { nachtProbeAn } from "./schalter.js";
import { aktuellerLeser } from "../v2/anschluss/sicht.js";

const zeigen = (quelle) => { if (aktuellerLeser().darf.plan) import("./sofortZeigen.jsx").then((m) => m.sofortZeigen(quelle)).catch((e) => console.warn("[nacht-probe] Ersatzplan nicht gezeigt", e)); };

/** @returns true : la proposition est lancée ; false : clé éteinte. */
export function ausfallSofort(antrag) {
  if (!nachtProbeAn() || !antrag) return false;
  zeigen({ antrag });
  return true;
}

/** @returns true : la proposition est lancée ; false : clé éteinte ou pas de véhicule. */
export function fahrzeugSofort(fahrzeugId) {
  if (!nachtProbeAn() || !fahrzeugId) return false;
  zeigen({ fahrzeugId });
  return true;
}
/**
 * Une maison va être quittée (unterkunft/components/UnterkunftHaeuser.jsx, après la confirmation, AVANT l'écriture) : l'état est lu
 * maintenant, parce qu'après le moteur ne connaît plus la maison. Rend la fonction à appeler APRÈS l'écriture réussie : elle montre
 * la proposition. Clé éteinte : rien n'est lu, rien n'est chargé. Jamais une erreur vers l'appelant.
 */
export async function hausSofortVor(hausId) {
  const nichts = () => false;
  if (!nachtProbeAn() || !hausId) return nichts;
  try {
    const vorher = await (await import("./rechnen.js")).eingangHolen({});
    if (!vorher) return nichts;
    return () => { import("./sofortZeigen.jsx").then((m) => m.sofortZeigen({ hausId, vorher })).catch((e) => console.warn("[nacht-probe] Ersatzplan nicht gezeigt", e)); return true; };
  } catch (e) { console.warn("[nacht-probe] Stand vor dem Auszug nicht gelesen", e); return nichts; }
}

/** Ce qu'un geste du Fuhrpark fait tomber : l'id du véhicule, ou null. `vorher` : les véhicules avant le geste (un statut déjà « werkstatt » ne retombe pas). */
export function gefallenesFahrzeug(geste, a, vorher = []) {
  if (!a) return null;
  if (geste === "panneMelden") return a.fahrzeugId || null;
  if (geste === "ereignisSpeichern") return a.typ === "panne" && !a.id ? a.fahrzeugId || null : null;
  if (geste === "speichern" && (a.status === "werkstatt" || a.status === "stillgelegt") && a.id) {
    const alt = (Array.isArray(vorher) ? vorher : []).find((f) => f && f.id === a.id);
    return alt && alt.status !== "werkstatt" && alt.status !== "stillgelegt" ? a.id : null;
  }
  return null;
}
