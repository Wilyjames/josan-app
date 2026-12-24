// ============================================================
//  P1 (23.12.2026) — LE HANDLUNGSBEDARF D'UN LOS, ses mots et ses formats, sorti d'alarmZentrale.js.
//  alarmZentrale.js importait nachtragModell.js, qui importait celui-ci en retour : un cycle (garde c2-cycles). Le code est le même, mot
//  pour mot ; alarmZentrale.js le réexporte, ses lecteurs ne changent pas. PUR.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { LN_STATUS } from "./tracker.js"; import { rechnungHinweis } from "./rechnungOhneLv.js";

/** Sans nom saisi, « Auftraggeber » est masculin ; un nom de société garde « der » (P1, 23.12). */ export const firmaMit = (fall, f) => (clean(f) && clean(f) !== "Auftraggeber" ? `${fall === "vom" ? "von der" : "der"} ${clean(f)}` : fall === "vom" ? "vom Auftraggeber" : "des Auftraggebers"); export const R2 = (x) => Math.round((+x || 0) * 100) / 100;
export const tag = (x) => { const s = String(x || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
export const deDatum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
export const deZ = (x, n = 1) => (Math.round((+x || 0) * 10 ** n) / 10 ** n).toFixed(n).replace(".", ",");
export const pct = (q) => `${deZ(q * 100, 1)} %`;
export const HANDLUNG = Object.freeze({ NACHFASSEN: "NT läuft – nachfassen", JETZT: "➜ NT jetzt beantragen", EINPLANEN: "Prognose: NT einplanen", BEOBACHTEN: "beobachten", NICHTS: "–" });

const PRIO = [[/JETZT/i, 4, "NT beantragen"], [/nachfassen/i, 3, "NT nachfassen"], [/einplanen/i, 2, "NT einplanen"]];
/** §4.4 — le Handlungsbedarf d'un Los : top 3 des positions (score > 0) + la 1re facture « RE offen ». */
export function handlungsbedarf(lz) {
  const kandidaten = lz.zeilen.map((z) => {
    const p = PRIO.find(([re]) => re.test(z.handlung)); if (!p) return null;
    const score = p[1] * 10 + (1 - Math.min(1, Math.max(0, z.restQuote))) + z.zeile / 1e5;
    const teile = [`Rest ${pct(z.restQuote)}`];
    if (p[1] === 2) teile.push(`Prognose: Bedarf von ${deZ(z.ntBedarf, 0)} bis Projektende nicht gedeckt`);
    else { if (z.erschoepft) teile.push(`voraussichtlich erschöpft am ${deDatum(z.erschoepft)}`); if (z.ntBeantragt > 0) teile.push(`NT ${deZ(z.ntBeantragt, 0)} beantragt`); if (z.ntInPruefung > 0) teile.push(`NT ${deZ(z.ntInPruefung, 0)} in Prüfung`); }
    return { score, zeile1: `${z.nr} ${clean(z.kurztext)}`, badge: p[2], zeile2: teile.join(" · "), nr: z.nr };
  }).filter((k) => k && k.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  const positionen = kandidaten.length ? kandidaten
    : [{ zeile1: "Keine kritischen Positionen", badge: "OK", zeile2: lz.prognoseVerlauf ? "Alle Positionen über der Warn-Schwelle · keine Prognose: noch kein bezahlter LN mit Datum" : "Alle Positionen über der Warn-Schwelle, Prognose gedeckt" }];   // Z1 V394 : « Prognose gedeckt » serait faux sans prognose (AN seulement)
  // 4e ligne : la PREMIÈRE facture « RE offen » (statut LN de tracker.js, E2) dans l'ordre de saisie.
  const offen = (lz.ln || []).filter((x) => x.status === LN_STATUS.RE_OFFEN);
  const hin = rechnungHinweis(lz); let rechnung = offen.length && !(hin && hin.badge === "RE fehlt") ? null : hin; if (rechnung) return { positionen, rechnung };   // 23.12.2026 : ein leeres LV ist nicht « bezahlt »
  if (offen.length) {
    const x = offen[0];
    const teile = [x.rechnungBrutto > 0 ? `${euro(R2(x.rechnungBrutto))} brutto` : null, tag(x.datum) ? `LN vom ${deDatum(tag(x.datum))}` : null,
      `Zahlung ${firmaMit("des", lz.parameter.firma)} ausstehend`, offen.length > 1 ? `+${offen.length - 1} weitere` : null].filter(Boolean);
    rechnung = { zeile1: `Rechnung ${clean(x.rechnungNr)} (${clean(x.ln)})`, badge: "Zahlung prüfen", zeile2: teile.join(" · ") };
  } else rechnung = { zeile1: "Keine offenen Rechnungen", badge: "OK", zeile2: `Alle gestellten Rechnungen sind ${firmaMit("vom", lz.parameter.firma)} bezahlt` };
  return { positionen, rechnung };
}
