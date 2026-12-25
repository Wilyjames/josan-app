// S1-FRAGEN · erfundene Welt der Fragen, die ohne Antwort blieben (Formen von fragen-quellen/rest.js).
export const quellen = () => ({
  checkin: [{ ref: "KW51:0:2:m1", unterwegs: "2026-12-16T04:20:00Z", vorOrt: "2026-12-16T05:12:00Z", feierabend: "" }],
  maFotos: { da: ["m1"] },
  qualis: [{ id: "q1", maId: "m1", name: "Sipo-Schein", ablauf: "2026-12-20" }, { id: "q2", maId: "m3", name: "Kettensägen-Schein", ablauf: "2026-12-28" }, { id: "q3", maId: "m2", name: "Bahnarzt GEHEIM", ablauf: "2026-12-18" }],
  psaAusgaben: { an: true, voll: true, liste: [{ maId: "m1", was: "2 × Warnweste", tag: "2026-12-02", offen: false }, { maId: "m1", was: "1 × Helm", tag: "2026-12-10", offen: true }, { maId: "m3", was: "1 × Helm", tag: "2026-11-05", offen: false }] },
  lnVersand: { an: true, liste: [{ status: "gesendet", am: "2026-12-15T09:00:00Z", von: "2026-12-07", bis: "2026-12-13", nummern: ["LN-90001", "LN-90002"], ln: 2 }, { status: "fehler", am: "2026-12-16T08:00:00Z", von: "", bis: "", nummern: ["LN-90003"], ln: 1 }, { status: "gesendet", am: "2026-11-20T09:00:00Z", von: "2026-11-09", bis: "2026-11-15", nummern: [], ln: 3 }] },
  lohnAbgelegt: [{ maId: "m1", name: "Max Muster", monat: "2026-11", ts: "2026-12-05T08:00:00Z" }, { maId: "m2", name: "Beispiel Ben", monat: "2026-10", ts: "2026-11-05T08:00:00Z" }],
  rechnungen: [{ nr: "R-1", name: "Rechnung R-1 – Bahnhof Muster", stufe: "ueberfaellig", kunde: "Muster AG", baustelle: "Bahnhof Muster", faellig: "2026-12-06", unklar: false }, { nr: "R-2", name: "Rechnung R-2 – Gleis Beispiel", stufe: "offen", kunde: "Muster AG", baustelle: "Gleis Beispiel", faellig: "2026-12-30", unklar: false }, { nr: "R-3", name: "Rechnung R-3 – Gleis Beispiel", stufe: "bezahlt", kunde: "Muster AG", baustelle: "Gleis Beispiel", faellig: "", unklar: false }],
  maMaterial: [{ name: "Funkgerät", menge: 1, einheit: "Stück", baustelle: "Bahnhof Muster", frist: "2026-12-14" }, { name: "Warnbake", menge: 4, einheit: "Stück", baustelle: "", frist: "" }],
  maNummern: { chef: "", sakraTel: () => "" },
  maPsa: { an: true, liste: [{ maId: "m1", was: "1 × Helm", tag: "2026-12-10", offen: true }, { maId: "m1", was: "2 × Warnweste", tag: "2026-12-02", offen: false }] },
});
