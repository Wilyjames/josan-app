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
import { wilyAllesAn } from "../wilyTeam1224/schalter.js";

const darf = () => aktuellerLeser().darf.plan === true;
const zeigen = (quelle) => { if (darf()) import("./sofortZeigen.jsx").then((m) => m.sofortZeigen(quelle)).catch((e) => console.warn("[nacht-probe] Ersatzplan nicht gezeigt", e)); };

/** @returns true : la proposition est lancée ; false : clé éteinte. */
export function ausfallSofort(antrag) {
  if (!nachtProbeAn() || !antrag) return false;
  zeigen({ antrag });
  return true;
}

/** Die Abwesenheit ist zurückgenommen (team:wily_alles_1226) : die Karte, die noch dasteht, geht zu. Keine da : nichts wird geladen. */
export function ausfallVorbei(antrag, d = globalThis.document) {
  if (!wilyAllesAn() || !antrag || !darf() || !d || !d.querySelector("[data-zwilling-ersatzplan]")) return false;
  import("./sofortZeigen.jsx").then((m) => m.sofortVorbei(antrag)).catch(() => {}); return true;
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
  if (!nachtProbeAn() || !hausId || !darf()) return nichts;   // 25.12. : dieselbe Tür wie oben, vor dem Lesen und vor dem Laden
  try {
    const vorher = await (await import("./rechnen.js")).eingangHolen({});
    if (!vorher) return nichts;
    return () => { zeigen({ hausId, vorher }); return true; };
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
