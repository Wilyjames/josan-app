// ============================================================
//  P7-LOHN · 23.12.2026 — UNE LISTE DE FEIERTAGE NE TOUCHE PAS UN MOIS CLOS, ET UN REFUS N'EST PAS UN SUCCÈS.
//  Ajouter ou retirer un Feiertag change le Feiertagszuschlag du jour. « Zuschlagssätze », juste au-dessus dans le même
//  écran, refuse déjà un mois clos et l'écrit ; cette liste ne posait pas la question. Rien n'est calculé ici.
// ============================================================
import { tt } from "../../i18n.js"; import { ABGELEHNT } from "./stammdatenRueckleser.js";
import { monthLabel } from "../../lib/dates.js";
import { feiertageJahr, feiertagListeRoh } from "../../lib/feiertagListe.js";
import { sperrSicher, SPERRE_UNBEKANNT_TEXT } from "../../lib/sperrLesung.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../abschluss/repository.js";
import { geschlosseneMonate } from "../abschluss/logic.js";

export const FEIERTAG_NICHT_GESPEICHERT = "Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte neu laden und erneut versuchen.";

/** Die Änderung berührt einen geschlossenen Lohnmonat (oder der Stand ist nicht lesbar) → der Grund, sonst "". Das Jahr der
 *  Eingabe kann ein anderes sein als das gezeigte : alle Jahre beider Listen werden verglichen. */
export async function feiertagMonatZu(alt, neu, jahr) {
  const jahre = new Set([jahr, ...[...feiertagListeRoh(alt), ...feiertagListeRoh(neu)].map((d) => Number(d.slice(0, 4)))]);
  const tage = (x) => new Set([...jahre].flatMap((j) => feiertageJahr(x, j).tage.map((t) => t.datum)));
  const a = tage(alt), b = tage(neu); const monate = new Set([...a, ...b].filter((d) => a.has(d) !== b.has(d)).map((d) => d.slice(0, 7)));
  if (!monate.size) return "";
  const alle = await abschlussRepository.list();
  if (!sperrSicher(ABSCHLUSS_KEY)) return tt(SPERRE_UNBEKANNT_TEXT);
  const zu = geschlosseneMonate(alle).map(String).filter((m) => monate.has(m)).sort();
  return zu.length ? `${tt("Der Monat")} ${zu.map(monthLabel).join(", ")} ${tt("ist geschlossen.")} ${tt("Der Feiertag bleibt, wie er abgerechnet wurde.")}` : "";
}

/** Schreibt die neue Liste → "" (geschrieben) oder der Grund, warum nicht. */
export async function feiertagAenderungSchreiben({ alt, neu, jahr, setStammdaten }) {
  const zu = await feiertagMonatZu(alt, neu, jahr);
  if (zu) return zu;
  const r = await setStammdaten(neu); if (r === ABGELEHNT) return tt("Nichts geändert.");   // 25.12 : die Rückfrage wurde abgebrochen
  return r === false ? tt(FEIERTAG_NICHT_GESPEICHERT) : "";
}
