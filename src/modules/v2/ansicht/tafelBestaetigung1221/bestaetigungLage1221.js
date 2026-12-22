// ============================================================
//  V2 · ÉCRANS · tafelBestaetigung1221/bestaetigungLage1221.js (compte 2, C2-NICHT-GELESEN P2, 22.12.2026) — clé fix:v2_tafel_bestaetigung_lage_1221
//  (livrée AUS ; agit seulement avec concept:v2_echte_daten_1217 AN).
//  Recensement sur l'app montée : la ligne « Bestätigung des Plans » du tableau de bord (6.4) restait « nicht gelesen » (Zähler,
//  Nenner, quote, axe « Quelle nicht gelesen ») sur la Lage et le GF-Cockpit, alors que la Lage, juste au-dessus, LIT ces mêmes
//  Schichten (« offen / bestätigt », maillon 3 de la chaîne, `lage.einsaetze[].stufen[3]`, résultat déposé par l'hôte Leitstand).
//  Cause : lecteur absent — `tafelEingabe` ne remplit que bedarf, dienste et dokumente ; `schichten` n'était jamais donné.
//  AN : les Schichten planifiées de la Lage → `schichten` [{ stunden, bestaetigt, beginn }], la MÊME règle que
//  lage/modell.js#offeneSchichten (geplant, heures finies, début = minuit de Berlin du jour). La porte de confirmation est
//  respectée : sans elle (quote/quoteEcht.js#ohneUngeleseneBestaetigung → einsaetze null), la ligne reste « nicht gelesen »,
//  jamais 100 % ni 0. Aucune autre ligne n'est touchée (Nachweis, Verlust, Reserve, Mehrkosten : pas de source datée).
//  PUR : aucune I/O ; imports : le lecteur de clés, la porte de confirmation, l'heure de Berlin, tafelWelt (jamais woche.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { ohneUngeleseneBestaetigung } from "../quote/quoteEcht.js";
import { berlinMinuten, istIsoTag } from "../../kern/zeit.js";
import { tafelBild } from "../tafel/tafelWelt.js";
import { v2Wahrheit06An } from "../../modell/wahrheit06Schalter.js";
import { v2Audit54An } from "../../modell/audit54Tor.js";
import { tafelQuellenFrischeAn } from "../tafel/schalter.js";

export const TAFEL_BESTAETIGUNG_SCHALTER = "fix:v2_tafel_bestaetigung_lage_1221";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const tafelBestaetigungAn = () => an(TAFEL_BESTAETIGUNG_SCHALTER) && an("concept:v2_echte_daten_1217");

/**
 * Le résultat de la Lage (hôte Leitstand : { kette, einsaetze }) → les Schichten de la Tafel, ou null (= non lu).
 * @param lage   le résultat déposé par l'hôte (prop `lage` de V2LageKopf) ; null / sans einsaetze → null
 * @param opts   { aktiv } (bancs) — par défaut la clé
 */
export function tafelSchichtenAusLage(lage, { aktiv = tafelBestaetigungAn } = {}) {
  if (!aktiv() || !lage || typeof lage !== "object") return null;
  let r = null;
  try { r = ohneUngeleseneBestaetigung(lage); } catch { return null; }
  const e = r && Array.isArray(r.einsaetze) ? r.einsaetze : null;
  if (!e) return null;
  return e.filter((x) => x && x.geplant && Number.isFinite(Number(x.stunden)))
    .map((x) => ({ stunden: Number(x.stunden), bestaetigt: !!(x.stufen && x.stufen[3]), beginn: istIsoTag(x.iso) ? berlinMinuten(x.iso, "00:00") : null }));
}

/**
 * La Tafel recalculée avec les Schichten de la Lage, ou null (clé AUS, copie, rien lu). Les mêmes options que V2Tafel
 * (concept 6.6 Lücke, audit 5.4, fraîcheur des sources : leurs clés, lues ici). Rendu par useTafelZusatz : V2Tafel fusionne
 * `{ ...bild, ...zusatz }` (ligne épinglée), donc ces champs remplacent ceux d'hier ; seule la ligne « bestaetigung » change.
 */
export function bestaetigungTafelBild(quelle, lage, { aktiv = tafelBestaetigungAn } = {}) {
  if (!quelle || quelle.kopie) return null;
  const s = tafelSchichtenAusLage(lage, { aktiv });
  if (!s) return null;
  const luecke = v2Wahrheit06An(), umfang54 = v2Audit54An(), quellenFrische = tafelQuellenFrischeAn();
  return tafelBild({ ...quelle, schichten: s }, { ...(umfang54 ? { luecke, umfang54 } : { luecke }), ...(quellenFrische ? { quellenFrische } : {}) });
}
