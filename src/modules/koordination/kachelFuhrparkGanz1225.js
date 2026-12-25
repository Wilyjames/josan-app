// ============================================================
//  25.12.2026 — DIE KACHEL « FUHRPARK » ZEIGT DAS GANZE GELD DER FAHRZEUGE.
//  Schlüssel `gf:kachel_fuhrpark_ganz_1225` ("an" ; sonst wie bisher).
//
//  Gemessen im Übungsbetrieb : der Schirm Kfz-Kosten zählte 778,15 €, die Kachel 124,25 €. Sie las `summe.kfz`, also nur, was
//  auf einer Baustelle gebucht ist. Was auf alle Baustellen umgelegt wird oder ohne Baustelle bleibt, stand in der Kachel « Verwaltung ».
//  Hier zieht dieses Geld um : dieselbe Summe, die richtige Abteilung. Gewinn, Marge und Kosten der Firma ändern sich nicht.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { defizitPosten } from "../statistik/logic.js";

export const KACHEL_FUHRPARK_GANZ = "gf:kachel_fuhrpark_ganz_1225";
export function kachelFuhrparkGanzAn() { try { return schalterAn(KACHEL_FUHRPARK_GANZ) === true; } catch { return false; } }

const ct = (x) => Math.round((+x || 0) * 100);
const vomFuhrpark = (x) => !!x && (x.posten === "kfz" || String(x.id || "").startsWith("fuhrpark:"));

/** Was der Fuhrpark kostet und `summe.kfz` nicht enthält, in Cent. `raus` : der Teil davon, der in den Kosten der Firma steckt (eine Umlage ohne eine einzige Baustelle steckt nicht darin). */
export function fuhrparkUmgelegt(res) {
  const p = (res && res.pauschal) || {}; let umlage = 0, ohne = 0;
  for (const x of p.items || []) {
    if (!vomFuhrpark(x) || String(x.schluessel || "").startsWith("leistungszeitraum")) continue;   // Leistungszeitraum : schon auf den Baustellen gebucht
    if (x.schluessel === "nicht_zugeordnet") ohne += ct(x.betrag); else umlage += ct(x.betrag);
  }
  for (const x of p.gemein || []) if (vomFuhrpark(x)) ohne += ct(x.betrag);
  for (const z of (res && res.zeilen) || []) for (const h of z.herkunft || []) if (String(h.quelle || "").startsWith("fuhrpark_") && h.spalte === "sonstige" && !h.kfz && defizitPosten(h.kategorie) !== "kfz") ohne += ct(h.betrag);   // auf der Baustelle gebucht, aber unter « Sonstige »
  return { dazu: umlage + ohne, raus: ohne + (ct(p.verteilt) > 0 ? umlage : 0) };
}

/** { kfz, verwaltung } der zwei Kacheln. Ohne Jahr oder Schlüssel : unverändert. */
export function kachelGeld({ res = null, kfz = 0, verwaltung = 0, an = kachelFuhrparkGanzAn() } = {}) {
  if (!an || !res) return { kfz, verwaltung };
  const { dazu, raus } = fuhrparkUmgelegt(res);
  return { kfz: (ct(kfz) + dazu) / 100, verwaltung: (ct(verwaltung) - raus) / 100 };
}

/** Was die große Zahl der Leiste « Steuerung » zählt. Die Leiste rechnet immer das laufende Jahr. */
const WORT = Object.freeze({
  fuhrpark: "Kosten in diesem Jahr: Kfz-Kosten, Versicherungen und Schäden",
  verwaltung: "Übrige Kosten in diesem Jahr: Material, Unterkunft, Verwaltung und Umlagen",
  lohn: "Lohnkosten in diesem Jahr",
  statistiker: "Gewinn in diesem Jahr",
});
export const hauptWort1225 = (rolle, res, an = kachelFuhrparkGanzAn()) => (an && res ? WORT[rolle] || "" : "");
