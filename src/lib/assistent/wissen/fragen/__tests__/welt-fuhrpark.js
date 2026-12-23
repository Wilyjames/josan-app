// S1-FRAGEN · monde inventé du FUHRPARK (forme de fuhrparkRepository.uebersicht, permis réduits comme la source).
export const quellen = () => ({
  fuhrpark: {
    fahrzeuge: [
      { id: "v1", kennzeichen: "MU-ST 1", name: "Sprinter", typ: "bus", status: "unterwegs", tuevBis: "2027-01-10", mitarbeiterId: "m1", createdAt: "2026-01-01T08:00:00Z" },
      { id: "v2", kennzeichen: "MU-ST 2", name: "Caddy", typ: "auto", status: "verfuegbar", tuevBis: "2028-01-10", mitarbeiterId: null, createdAt: "2026-01-01T08:00:00Z" },
      { id: "v3", kennzeichen: "MU-ST 3", name: "Vito", typ: "bus", status: "werkstatt", tuevBis: "2026-12-01", mitarbeiterId: null, createdAt: "2026-01-01T08:00:00Z" },
      { id: "v4", kennzeichen: "MU-ST 4", name: "Combo", typ: "auto", status: "verfuegbar", tuevBis: null, mitarbeiterId: "m2", createdAt: "2026-01-01T08:00:00Z" },
    ],
    zuordnungen: [{ id: "z1", fahrzeugId: "v1", mitarbeiterId: "m1", von: "2026-12-01", bis: "2026-12-17" }, { id: "z2", fahrzeugId: "v1", mitarbeiterId: "m3", von: "2026-12-18", bis: null }, { id: "z3", fahrzeugId: "v4", mitarbeiterId: "m2", von: "2026-12-14", bis: null }],
    ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "v3", panneStatus: "geschaetzt", datum: "2026-12-10", kosten: 0 }, { id: "e2", typ: "panne", fahrzeugId: "v1", panneStatus: "erledigt", datum: "2026-11-10", kosten: 80 }, { id: "e3", typ: "wartung", fahrzeugId: "v1", datum: "2026-12-02", kosten: 120 }],
    kfzKosten: [{ id: "k1", fahrzeugId: "v1", art: "leasing", betrag: 300, datum: "2026-12-01" }, { id: "k2", fahrzeugId: "v2", art: "steuer", betrag: 50, datum: "2026-12-05" }],
    protokolle: [{ id: "p1", fahrzeugId: "v1", art: "uebernahme", maId: "m1", maName: "Max Muster", ts: "2026-12-01T07:00:00Z", zeitpunkt: "2026-12-01T07:00:00Z" }],
    fahrzeugAnfragen: [{ id: "a1", maId: "m3", maName: "Anna Musterfrau", grund: "GEHEIMER-GRUND", fahrzeugId: null, kennzeichen: null, status: "offen", createdAt: "2026-12-15T08:00:00Z" }],
    versicherungen: [{ fahrzeugId: "v1" }],
    fuehrerscheine: { m1: { nummer: "vorhanden", gueltigBis: "2027-01-20" }, m2: { nummer: "vorhanden", gueltigBis: "2026-12-01" }, m3: { nummer: "", gueltigBis: null } },
  },
});
