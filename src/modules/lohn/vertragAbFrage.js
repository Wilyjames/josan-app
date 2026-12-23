// P7-LOHN (23.12.2026) — lohn:vertrag_ab_datum_1223 : die Frage « gültig ab? » beim Wechsel der Vertragsart (Regel : vertragAbDatum.js).
import { tt } from "../../i18n.js";
import { monthLabel } from "../../lib/dates.js";
import { sperrSicher, SPERRE_UNBEKANNT_TEXT } from "../../lib/sperrLesung.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../abschluss/repository.js";
import { geschlosseneMonate } from "../abschluss/logic.js";
import { deutsch, ersterDesFolgemonats, tagLesen, vertragAbDatumAn, vertragAnteiligAn } from "./vertragAbDatum.js";

/** Ein Lohnmonat ab `monat` ist geschlossen (oder der Stand ist nicht lesbar) → der Grund, sonst "". */
export async function vertragMonatZu(monat) {
  const alle = await abschlussRepository.list();
  if (!sperrSicher(ABSCHLUSS_KEY)) return tt(SPERRE_UNBEKANNT_TEXT);
  const zu = geschlosseneMonate(alle).map(String).filter((m) => m >= monat).sort();
  return zu.length ? `${tt("Der Monat")} ${zu.map(monthLabel).join(", ")} ${tt("ist geschlossen.")} ${tt("Der Vertrag bleibt unverändert — bitte einen späteren Beginn wählen.")}` : "";
}

/** Der Tag, ab dem der neue Vertrag gilt : `{ ab }`, `{ abbruch: true }` oder `{ fehler }`. AUS, oder noch kein Vertrag da : `heute`.
 *  Ein abgeschlossener Monat wird nicht neu gerechnet : ein Beginn darin (oder davor) wird abgelehnt. */
export async function vertragAbFragen({ ma, neuLabel, heute, frage, monatZu = vertragMonatZu }) {
  if (!vertragAbDatumAn() || !(ma && ma.vertrag)) return { ab: heute };
  const vorschlag = ersterDesFolgemonats(heute);
  const r = await frage({ titel: tt("Neuer Vertrag — gültig ab?"), text: `${ma.name || ""} · ${neuLabel || tt("— kein Vertrag —")}`,
    details: `${tt("Leer lassen für")} ${deutsch(vorschlag)}. ${tt(vertragAnteiligAn() ? "Bis zum Vortag gilt der bisherige Vertrag. Bei einem Beginn mitten im Monat wird das Stunden-Soll ab Januar 2027 nach den Arbeitstagen beider Verträge geteilt." : "Bis zum Vortag gilt der bisherige Vertrag. Ein Beginn mitten im Monat rechnet das Stunden-Soll des ganzen Monats mit dem neuen Vertrag.")}`,
    eingabe: { label: tt("Gültig ab (TT.MM.JJJJ)"), platzhalter: deutsch(vorschlag) }, okLabel: tt("Vertrag ändern") });
  if (!r || !r.ok) return { abbruch: true };
  const ab = String(r.text || "").trim() ? tagLesen(r.text) : vorschlag;
  if (!ab) return { fehler: tt("Datum nicht lesbar — bitte TT.MM.JJJJ eingeben. Der Vertrag ist unverändert.") };
  const zu = await monatZu(ab.slice(0, 7));
  if (zu) return { fehler: zu };
  return { ab };
}
