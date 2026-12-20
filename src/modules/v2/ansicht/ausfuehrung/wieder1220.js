// ============================================================
//  LOT concept:v2_wiederaufnahme_1220 (20.12.2026, compte 3) — concept 14.4 (l. 1043, l. 1045) dans l'écran d'exécution :
//   a) reprise partielle d'un dossier dont l'ordre est tombé : ce qui tient (les ordres exécutés du même objet), ce qui attend
//      (dépendance non stockée → « nicht gelesen », rien n'est suspendu en base), une autre option du dossier ;
//   b) un message déjà reçu : correction EXPLICITE, jamais un retrait silencieux — l'écran MONTRE la correction à envoyer,
//      il ne l'envoie pas (aucun envoi, aucune écriture).
//  PUR. Calcul : ausfuehrung/wiederaufnahme1220.js (teilStandAusDossiers, korrekturStattRueckzug ; sur teilStand et wasRueckgaengig de wiederaufnahme.js).
//  Clé AUS : wiederZeilen rend [] — l'écran est celui d'avant. Fiche : docs/schalter/concept-v2-wiederaufnahme-1220.md.
// ============================================================
import { wiederaufnahmeAn } from "./schalter.js";
import { teilStandAusDossiers, korrekturStattRueckzug } from "../../ausfuehrung/wiederaufnahme1220.js";
import { zeitBerlin } from "./stand.js";

const optionName = (x) => {
  const o = x && Array.isArray(x.optionen) ? x.optionen.find((y) => y && y.id === x.gewaehlt) : null;
  return o ? String(o.name || o.id) : "nicht gelesen";
};

/** La ligne de reprise d'un dossier tombé ; "" sinon. */
export function wiederaufnahmeZeile(d, alle = []) {
  const t = teilStandAusDossiers(d, alle);
  if (!t) return "";
  const behalten = t.behalten.length ? t.behalten.map((x) => { const w = zeitBerlin(x.auftrag && x.auftrag.ausgefuehrt_am, true); return w ? `${optionName(x)} (ausgeführt ${w})` : optionName(x); }).join(", ") : "kein ausgeführter Auftrag zum selben Objekt";
  const wartend = t.wartend.length ? `${t.wartend.length} ${t.wartend.length === 1 ? "wartender Auftrag" : "wartende Aufträge"} zum selben Objekt, Abhängigkeit nicht gelesen` : "nichts wartet zum selben Objekt";
  const andere = t.optionen.length ? `andere Option: ${t.optionen.join(", ")}` : "keine andere Option im Dossier";
  return `Wiederaufnahme — Behalten: ${behalten} · Aussetzen: ${wartend} · Vorschlag: ${andere}${t.vorschlag ? ` · ${t.vorschlag}` : ""}`;
}

/** La correction explicite d'un effet qui a pu atteindre quelqu'un ; "" sinon. `offen` = la confirmation de Rückgängig est ouverte. */
export function korrekturZeile(d, geste, { offen = false } = {}) {
  const wann = zeitBerlin(d && d.auftrag && d.auftrag.ausgefuehrt_am, true);
  const k = korrekturStattRueckzug(d, geste, { wann });
  if (!k) return "";
  if (k.art === "vor_rueckgaengig" && !offen) return "";
  return k.zuSenden ? `${k.text} · Zu senden (Josan sendet nichts selbst): ${k.zuSenden}` : k.text;
}

/** Les lignes de l'écran (AUS → []). */
export function wiederZeilen(karte, d, { alle = [], geste = null, offen = false } = {}) {
  if (!wiederaufnahmeAn(karte)) return [];
  return [wiederaufnahmeZeile(d, alle), korrekturZeile(d, geste, { offen })].filter(Boolean);
}
