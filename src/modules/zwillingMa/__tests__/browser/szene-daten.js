// M3 · 08.12.2026 — données FICTIVES de la scène du jumeau étendu (aucun nom de personne, aucune donnée de paie).
const ok = (daten) => ({ ok: true, daten });
export function QUELLEN_SZENE(sicht) {
  const q = {
    schichten: ok({ faellige: [{ id: "s1", datum: "2026-12-09", baustelle: "Baustelle Nord-Ost Gleisbereich 4" }], geaenderte: [], abgelehnte: [{ id: "s2", datum: "2026-12-11", baustelle: "Baustelle Süd" }], bestaetigt: 3 }),
    antraege: ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-11-28", bis: "2026-12-02", erstellt: "2026-11-10" },
      { id: "k", typ: "krank", status: "beantragt", von: "2026-12-07", auFehlt: true, erstellt: "2026-12-07" }],
      sonstige: [{ id: "t2", typ: "tausch", status: "kollege", mitarbeiterId: "ma-2", zielMitarbeiterId: "ma-1", createdAt: "2026-12-05", baustelle: "Baustelle West" },
        { id: "v", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-1", betrag: 150, createdAt: "2026-12-01" }] }),
    zeiten: ok({ ohneIst: [{ id: "e1", datum: "2026-12-04", baustelle: "Baustelle Nord-Ost" }], meldungen: [{ id: "n1", typ: "nachmeldung", status: "rueckfrage", von: "2026-12-02", grund: "Welche Baustelle genau?" }] }),
    ln: ok({ eintraege: [{ key: "a", status: "angefordert", datum: "2026-12-03", baustelle: "Baustelle Nord-Ost" }, { key: "b", status: "eingereicht", datum: "2026-12-04", baustelle: "Baustelle Süd", dateien: [{ fileId: "f" }] },
      { key: "c", status: "akzeptiert", datum: "2026-11-25", baustelle: "Baustelle Süd", rec: { st: "geprueft" }, dateien: [] }], anfragen: [] }),
    kraftstoff: ok({ anfragen: [{ id: "a", status: "angenommen", belegFehlt: true, nummer: "KA-12", createdAt: "2026-11-30" }], lohnabzuege: [{ id: "l", status: "vorgeschlagen", betrag: 18.4, monat: "2026-11", createdAt: "2026-11-02" }] }),
    fuhrpark: ok({ fahrzeug: { kennzeichen: "XX-AB 12" }, pannen: [{ id: "p", status: "gemeldet", kennzeichen: "XX-AB 12", createdAt: "2026-12-06" }], anfragen: [],
      ...(sicht === "buero" ? { bussgelder: [{ id: "b", typ: "bussgeld", datum: "2026-11-20", abzug: { status: "vorgeschlagen", betrag: 35 } }] } : {}) }),
    material: ok({ uebergaben: 1, halte: [{ artikelId: "x" }, { artikelId: "y" }], verluste: [] }),
    unterkunft: ok({ zuweisung: { name: "Unterkunft A", von: "2026-12-01", bis: "2026-12-20" }, ...(sicht === "buero" ? { kaution: { haus: "Unterkunft A", status: null } } : {}) }),
    netz: sicht === "buero" ? ok({ schritte: [{ aufgabe: { id: "a1" }, nr: 2, anzahl: 4, name: "Urlaubsantrag", schritt: { titel: "Resturlaub prüfen", profil: "verwaltung" } }] }) : { ok: false, grund: "Ablauf-Schritte für Mitarbeiter-Konten nicht freigegeben (42501)" },
    glocken: sicht === "buero" ? { ok: false, grund: "Benachrichtigungen eines anderen Kontos sind nicht lesbar" } : ok([{ id: 1, seit: "2026-12-05" }, { id: 2, seit: "2026-12-06" }]),
    dokumente: sicht === "buero" ? { ok: false, grund: "Die Dokumente eines Mitarbeiters liest nur seine App" } : ok({ zuUnterschreiben: [{ id: "d1", wort: "Leistungsnachweis", baustelle: "Baustelle Süd", von: "2026-12-04" }], wartet: [] }),
  };
  if (sicht === "buero") Object.assign(q, {
    konten: ok([]), stammdaten: ok([{ id: "ma-1", name: "MA Eins" }, { id: "ma-7", name: "MA Eins" }]),
    ablaeufe: ok([{ id: "urlaub_antrag", name: "Urlaubsantrag", schritte: [{ nr: 1, titel: "Antrag erfassen", funktion_id: "verwaltung" }, { nr: 2, titel: "Prüfen", profil: "verwaltung" }] }]),
    monate: ok({ geschlossen: ["2026-11"] }),
  });
  return q;
}
