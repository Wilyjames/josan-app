// ============================================================
//  EINE FREIGABE ZURÜCKNEHMEN : DIE ANFRAGE IST WIEDER OFFEN (JUMEAU-1, 25.12.2026 ; Entscheidung der Koordination, 02:38).
//  Rein : liest einen Stand (state:fuelreq), schreibt nichts. Die Tür : repository.js#freigabeZuruecknehmen. Eigene Datei, weil repository.js nach Zeilen zitiert wird.
//  Geht nur, solange nichts darauf aufbaut : kein Tankbeleg, keine Korrektur, keine Rückforderung, kein Belegverlust. Sonst sagt der Satz, warum nicht und was hilft.
//  Einen Vermerk « überwiesen » führt die App nicht : was sie von der Zahlung weiß, sind genau diese Spuren (und der abgeschlossene Monat, den die Tür selbst prüft).
//  Nichts geht verloren : die alte Auszahlung steht in der Revision der Anfrage ; eine Verrechnung wird gegengebucht, nie gelöscht.
// ============================================================
import { freigabeStand, rund2 } from "./logic.js";
import { freigabeSperrText } from "./geldSperren1224.js";

const L = (l) => (Array.isArray(l) ? l : []);
const teileVon = (S, a) => { const tx = L(S.transaktionen).find((t) => t && t.anfrageId === a.id) || null; return { tx, beleg: tx ? L(S.belege).find((b) => b && b.transaktionId === tx.id) || null : null }; };

/** null : es geht. Sonst der Satz. `vorschuss` = vorschussAbgeschlossen(S, tx) ; `stand` = die Freigabe, wie sie beim Drücken war (oder null). */
export function freigabeZurueckSperre(S, a, { vorschuss = null, stand = null } = {}) {
  if (!a) return "Anfrage nicht gefunden"; const { tx, beleg } = teileVon(S, a);
  if (a.status === "eingereicht") return "Diese Anfrage ist schon wieder offen.";
  if (beleg && (beleg.status !== "fehlt" || beleg.dateiId || L(beleg.dateien).length || L(beleg.teile).length)) return "Der Tankbeleg ist schon da, das Geld ist also ausgegeben. Bitte den Betrag über den Beleg korrigieren.";
  if (a.status !== "angenommen") return `Nur eine freigegebene Anfrage lässt sich zurücknehmen (Status ${a.status}).`;
  const zu = tx ? freigabeSperrText(S, tx, vorschuss) : null; if (zu) return zu;
  if (beleg && (L(beleg.revisionen).length || L(S.belegverluste).some((v) => v && tx && v.transaktionId === tx.id && !v.zurueckgenommenAm))) return "Am Tankbeleg ist schon etwas gebucht. Bitte die Freigabe im Kraftstoff korrigieren.";
  if (tx && L(S.bewegungen).some((b) => b && b.refId === tx.id && b.grund !== "aufrechnung")) return "Die Freigabe wurde schon korrigiert und auf dem Kraftstoff-Konto gebucht. Bitte im Kraftstoff weitermachen.";
  if (stand != null && String(stand) !== freigabeStand(a)) return "Die Freigabe wurde inzwischen geändert. Sie bleibt, wie sie jetzt ist.";
  return null;
}

/** Der neue Stand : Anfrage offen wie vorher, Auszahlung und leerer Beleg weg, Verrechnung gegengebucht. → { S, anfrage, betragAlt, aufrechnung } */
export function freigabeZurueckRechnen(S, a, { grund, akteur = null, jetzt, uid }) {
  const { tx, beleg } = teileVon(S, a), alt = a.betragFreigegeben == null ? null : rund2(a.betragFreigegeben), aufrechnung = tx ? rund2(L(S.bewegungen).filter((b) => b && b.refId === tx.id && b.grund === "aufrechnung").reduce((n, b) => n + (+b.betrag || 0), 0)) : 0;
  const revision = { id: uid(), aktion: "freigabe_zurueckgenommen", vorher: "angenommen", nachher: "eingereicht", grund, akteur, betragAlt: alt, betragNeu: null, ts: jetzt, notizAlt: a.bearbeitungNotiz || null, bearbeiterAlt: a.bearbeiter || null, ...(tx ? { auszahlungAlt: { id: tx.id, betrag: tx.betrag, gesendetAm: tx.gesendetAm || null } } : {}), ...(beleg ? { tankbelegIdAlt: beleg.id } : {}) };
  const weg = ["betragFreigegeben", "bearbeitungNotiz", "bearbeiter", "freigegebenFuer", "fahrtenFreigegeben", "fahrtenAbgesagt"], rest = Object.fromEntries(Object.entries(a).filter(([k]) => !weg.includes(k)));
  const anfrage = { ...rest, status: "eingereicht", revisionen: [...L(a.revisionen), revision], updatedAt: jetzt };
  return { anfrage, betragAlt: alt, aufrechnung, S: { ...S, anfragen: L(S.anfragen).map((x) => (x.id === a.id ? anfrage : x)), transaktionen: tx ? L(S.transaktionen).filter((t) => t.id !== tx.id) : S.transaktionen, belege: beleg ? L(S.belege).filter((b) => b.id !== beleg.id) : S.belege,
    bewegungen: aufrechnung ? [...L(S.bewegungen), { id: uid(), maId: a.maId, betrag: rund2(-aufrechnung), grund: "korrektur", art: "freigabe_zurueck", refId: tx.id, notiz: "Freigabe zurückgenommen: Verrechnung aufgehoben", createdAt: jetzt }] : S.bewegungen } };
}
