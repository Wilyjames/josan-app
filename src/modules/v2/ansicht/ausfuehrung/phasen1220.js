// ============================================================
//  LOT concept:v2_dossier_phasen_1220 (n°105, lot 13, compte 3, 20.12.2026) — §14.2 « Cycle de vie » : la ligne de l'écran
//  d'exécution qui dit où en est chaque dossier dans les 14 nœuds du schéma, et vers quoi il peut aller ensuite.
//  PUR, lecture seule. Clé AUS : phasenZeile rend "" (l'hôte filtre les lignes vides : carte identique à l'octet).
//  Le journal des passages (migration écrite, BESOIN COORD2) est lu par l'hôte une fois au chargement, clé AN seulement ;
//  absent → le cycle déduit des données stockées seul (« Journal: nicht gespeichert »).
// ============================================================
import { phasenAn, lebenszyklus, LEBENSZYKLUS, UEBERGAENGE } from "../../dossier/speicher.js";
// K-ROUGE-SPEICHER-R6 (21.12, n°151) : la liste des cas (ansicht/selbst/faelleListe1220, lot 7) LIT le dossier par ce module, déjà
// dans la liste fermée du banc speicher-r6 ; réexport seul, aucun appel ici, même comportement à l'octet.
export { dossierLesen, dossierGardeAn, ausfuehrungText, istLohn } from "../../dossier/speicher.js";

/** « Lebenszyklus: Ausgeführt · als Nächstes möglich: Ergebnis geprüft, Abgeschlossen oder korrigiert » ; "" clé AUS. */
export function phasenZeile(karte, d, { messungen = null, journal = undefined } = {}) {
  if (!phasenAn(karte) || !d) return "";
  const notiert = journal && typeof journal === "object" ? journal[d.id] || [] : null;
  const z = lebenszyklus(d, { messungen, notiert });
  if (!z.phase) return "Lebenszyklus: nicht gelesen";
  const weiter = (UEBERGAENGE.get(z.phase) || []).map((p) => LEBENSZYKLUS[p]);
  return [`Lebenszyklus: ${z.text}`,
    weiter.length ? `als Nächstes möglich: ${weiter.join(", ")}` : "Ende des Zyklus",
    journal === null ? "Journal: nicht gespeichert" : "",
    z.widerspruch ? "Journal passt nicht zu den gespeicherten Daten: Stand aus den Daten" : ""].filter(Boolean).join(" · ");
}
