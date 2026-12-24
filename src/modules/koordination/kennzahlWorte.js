// ============================================================
//  24.12.2026 — EINE KENNZAHL HEISST WIE IN DER KACHEL, NICHT WIE IM CODE.
//
//  Gemessen (ABNAHME-3) : der Bericht der Verwaltung schrieb « kosten 3.744,33 € · nichtPlanbar 3 · dokLaeuftAb 6 ». Gespeichert
//  bleibt der Schlüssel (alte Berichte bleiben lesbar) ; hier steht nur das Wort für den Schirm. « offen » meint in jeder Abteilung etwas anderes.
// ============================================================
const JE = Object.freeze({
  einsatzleiter: { schichten: "Schichten", unbestaetigt: "Schichten nicht bestätigt", stellungnahmen: "Stellungnahmen" },
  kraftstoff: { betrag: "Betrag der Tankanfragen", anfragen: "Tankanfragen", offen: "Offene Tankanfragen", belegeFehlen: "Belege fehlen" },
  fuhrpark: { kfzKosten: "Kosten der Fahrzeuge", fahrzeuge: "Fahrzeuge", tuevFaellig: "TÜV fällig" },
  verwaltung: { kosten: "Kosten", nichtPlanbar: "Personen nicht planbar", dokLaeuftAb: "Dokumente laufen ab oder sind abgelaufen" },
  lohn: { summe: "Lohnsumme", mitarbeiter: "Mitarbeiter", stunden: "Netto-Stunden" },
  lnb: { offen: "Leistungsnachweise offen", gesamt: "Baustellen-Tage mit LN-Pflicht", abgelehnt: "Leistungsnachweise abgelehnt", abgelehnt2x: "Leistungsnachweise zweimal abgelehnt" },
  material: { positionen: "Positionen", radar: "Plan: draußen aus Vorwochen", nachbestellen: "Nachbestellen" },
  statistiker: { gewinn: "Gewinn", plus: "Baustellen im Plus", minus: "Baustellen im Minus", ohneErloes: "Baustellen ohne Erlös" },
});

/** Das deutsche Wort einer Kennzahl. Ohne Abteilung nur, wenn alle dasselbe meinen ; ein unbekannter Schlüssel wird lesbar (« neueZahl » → « Neue Zahl »), ein freies Wort bleibt, wie es geschrieben wurde. */
export function kennzahlWort(schluessel, abteilung = "") {
  const k = String(schluessel ?? "").trim(), eigen = JE[String(abteilung || "").trim()];
  if (eigen && Object.hasOwn(eigen, k)) return eigen[k];
  const alle = [...new Set(Object.values(JE).filter((x) => Object.hasOwn(x, k)).map((x) => x[k]))];
  if (alle.length === 1) return alle[0];
  if (!/^[a-zäöüß][A-Za-zÄÖÜäöüß0-9_]*$/.test(k)) return k;
  const w = k.replace(/_/g, " ").replace(/([a-zäöüß0-9])([A-ZÄÖÜ])/g, "$1 $2");
  return w[0].toUpperCase() + w.slice(1);
}
