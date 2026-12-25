// Z2, 25.12.2026 — was hinter den Betriebs-Zahlen steht (ZahlAuf.jsx#ZahlTeile, Prop `rechne`), je Zeile ein Klick zum Eintrag, und das Loch mit seinem Knopf aus lib/zwilling/loesen/. REIN.
import { positionZiel, rechnungZiel, ohneQuelle } from "./zahlTeile1224.js"; import { clean, euro } from "../../lib/format.js"; import { kostenPositionLabel } from "./logic.js"; import { anzeigeTag } from "../../lib/dates.js";

export const tageWort = (n) => `${n} ${n === 1 ? "Tag" : "Tage"}`, prozentWort = (n) => `${String(n).replace(".", ",")} %`;
const ALS_ZAHL = (n) => String(n), geh = (darf, view, opt) => (darf(view) ? { view, opt } : null), loch = (ursache, wort, dinge) => (dinge.length ? [{ ursache, wort, n: dinge.length, dinge }] : []);
/** `auf` : { k, s } ; `b` : das Ergebnis von betriebLesen für diese Zeit, je Thema. */
export function betriebTeile(auf, b, darf = () => true) {
  const { k, s } = auf, d = b[s]; if (!d) return null;
  if (s === "krank") return { titel: ["", "Krankheitstage"], wert: d.tage, form: ALS_ZAHL, zeilenForm: tageWort, teile: d.zeilen.map((p) => ({ wort: p.name, name: true, neben: p.von === p.bis ? anzeigeTag(p.von) : `${anzeigeTag(p.von)} bis ${anzeigeTag(p.bis)}`, betrag: p.tage, ziel: geh(darf, "abwesenheiten") })), loecher: loch("antwort", "Krankmeldungen ohne Entscheidung", d.offen.map(({ id, name, tag }) => ({ id, name: `Krankmeldung ${name}`, tag, namen: [name] }))) };
  if (s === "unfall") return { titel: ["", "Unfälle"], wert: d.n, form: ALS_ZAHL, zeilenForm: () => "", loecher: loch("unfall", "Unfallmeldungen, noch nicht bearbeitet", d.offen.map((u) => ({ id: u.id, name: `Arbeitsunfall ${u.baustelle}`.trim(), tag: u.tag }))),
    teile: [...(d.arbeit || []).map((u) => ({ wort: "Arbeitsunfall", tag: u.tag, neben: u.baustelle || (u.offen ? ["Noch offen"] : ""), betrag: 0, ziel: geh(darf, "medizinisch") })), ...(d.fahrzeug || []).map((u) => ({ wort: "Fahrzeugunfall", tag: u.tag, neben: u.name, betrag: 0, ziel: geh(darf, "fzereignis") }))].sort((x, y) => y.tag.localeCompare(x.tag)) };
  if (s === "fahrzeug") { const v = d.zeilen.find((z) => z.id === k);
    if (v) return { titel: [v.name, "Kosten"], wert: v.betrag, teile: v.teile.map((t) => ({ wort: ohneQuelle(kostenPositionLabel(t.kp)) || "Kosten", name: true, tag: t.tag || null, betrag: t.betrag, ziel: positionZiel(t.kp, darf) })) };
    return { titel: ["", "Alle Fahrzeuge zusammen"], wert: d.summe, teile: [...d.zeilen.map((z) => ({ wort: z.name, name: true, neben: z.kraftstoff ? `davon Kraftstoff ${euro(z.kraftstoff)}` : "", betrag: z.betrag, sprung: { k: z.id, s: "fahrzeug", oben: true } })), ...(d.ohne.betrag ? [{ wort: "Nicht im Betrag: Belege ohne Fahrzeug", betrag: d.ohne.betrag }] : [])] }; }
  if (s === "zahlung") return { nichts: "Es ist noch kein Tag einer Zahlung eingetragen.", titel: ["", d.schnitt == null ? "Zahlungsdauer" : "Tage bis zur Zahlung, im Schnitt"], wert: d.schnitt || 0, form: d.schnitt == null ? () => "" : ALS_ZAHL, zeilenForm: tageWort, teile: d.zeilen.map((r) => ({ wort: `Rechnung ${r.nr}`, name: true, tag: r.bezahltAm, neben: r.kunde, betrag: r.tage, ziel: rechnungZiel(clean(r.nr), darf) })), loecher: loch("zahlung", "Überfällige Rechnungen", d.ueberfaellig.map((r) => ({ id: `rechnung:${r.nr}`, name: `Rechnung ${r.nr}`, tag: r.faellig }))) };
  return null;
}
