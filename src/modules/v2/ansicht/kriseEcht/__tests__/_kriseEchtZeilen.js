// K-KRISE-ECHT — deux dossiers INVENTÉS au format exact de public.v2_dossier_zeile (migration 20261218490000), pour le banc Chromium.
const WER = "5b0e7c1e-9a1f-4c2e-8d3b-1a2b3c4d5e6f";
const OPT = [
  { id: "p0-ab", name: "A und B halten", hypothesen: [], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: null, ablauf: null, schritt: null },
  { id: "p1-abc", name: "C annehmen mit Verstärkung", hypothesen: ["Verstärkung sagt zu", "Bett für C bestätigt"], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: "plan_vorschlag", ablauf: null, schritt: null },
  { id: "p2-x", name: "v2·512c", hypothesen: ["Mietwagen verfügbar"], abgelehnt: [], ergebnis: {}, kosten: { wert: null, text: "nicht gemessen" }, geste: null, ablauf: null, schritt: null },
];
const diagnose = { stichtag: "2026-12-19", versionen: {}, quellen: {}, fehlendeLesung: ["fahrzeuge"], einheiten: [] };
const mandat = { objekt: "v2·verdikt-77a1", verantwortlich: WER, ziel: "", geschuetzt: ["A", "B"], umfang: "", gueltigBis: null, kostenGrenze: 470 };
export const ZEILEN = Object.freeze([
  { id: "ent-0123456789abcdef", objekt: "v2·verdikt-77a1", diagnose, mandat, optionen: OPT, phase: "entschieden", gewaehlt: "p1-abc", effekt: "wartet_ja",
    auftrag_schluessel: "v2dossier:ent-0123456789abcdef:p1-abc", grund: null, erstellt_von: WER, erstellt_am: "2026-12-19T15:00:00+00:00",
    entschieden_von: WER, entschieden_am: "2026-12-19T15:12:00+00:00",
    verlauf: [{ nach: "entschieden", option: "p1-abc", wirkung: "wartet_ja", wer: WER, zeit: "2026-12-19T15:12:00+00:00" }],
    auftrag: { id: "9f8e7d6c-1111-2222-3333-444455556666", geste: "plan_vorschlag", ablauf: null, schritt: null, stufe: 3, status: "einspruch_frist",
      einspruch_bis: "2026-12-19T17:00:00+00:00", entschieden_am: "2026-12-19T15:20:00+00:00", ausgefuehrt_am: null, rueckgaengig_am: null } },
  { id: "ent-fedcba9876543210", objekt: "v2·verdikt-12b0", diagnose, mandat, optionen: OPT.slice(0, 2), phase: "gespeichert", gewaehlt: null, effekt: null,
    auftrag_schluessel: null, grund: null, erstellt_von: WER, erstellt_am: "2026-12-18T09:05:00+00:00", entschieden_von: null, entschieden_am: null, verlauf: [], auftrag: null },
]);
