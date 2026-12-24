// S1-FRAGEN · erfundene Welt PROJEKTE, in den Formen von projekte/repository.js und lib/ketten/repository.js.
const dok = (ma, typId) => ({ id: `${ma}-${typId}`, mitarbeiterId: ma, typId, ablaufAm: "2028-01-01", createdAt: "2026-01-01", pruefung: { status: "geprueft" } });
export const quellen = () => ({
  projekteListe: {
    projekte: [
      { id: "p1", titel: "Muster-Projekt", kunde: "Muster AG", pnr: "P-1", anrs: ["A-9001"], baustellen: [], zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, budget: { gesamt: 0 }, preise: {}, sollStunden: { SAKRA: 60, SIPO: 100 }, sollMaterial: [{ name: "Muster-Signal", menge: 2 }] },
      { id: "p2", titel: "Beispiel-Projekt", kunde: "Probe GmbH", pnr: "P-2", anrs: ["A-9002"], baustellen: ["Halle Probe"], zeitraum: { von: "2027-01-04", bis: "2027-01-08" }, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, sollMaterial: [] },
      { id: "p3", titel: "Klein-Projekt", kunde: "Klein GmbH", pnr: "P-3", anrs: ["A-9003"], baustellen: [], zeitraum: { von: "2027-01-11", bis: "2027-01-12" }, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, sollMaterial: [],
        varianten: [{ id: "v1", status: "erfasst", erfasstAm: "2026-12-10T08:00:00Z", anfrage: { baustelle: "Halle Klein", naechte: ["2027-01-11", "2027-01-12"], unlesbar: [], uhrzeit: "06:00-14:00", funktionen: [{ code: "SIPO", anzahl: 1 }], material: [], fremdPreise: {}, wirtschaft: null } }] },
    ],
    nachtraege: [
      { id: "n1", projektId: "p1", nr: "NT-1", betreff: "Mehr Stunden", typ: "stunden", betrag: 500, status: "erfasst", ts: "2026-11-20T08:00:00Z" },
      { id: "n2", projektId: "p1", nr: "NT-2", betreff: "Mehr Material", typ: "material", betrag: 200, status: "genehmigt", ts: "2026-12-01T08:00:00Z" },
      { id: "n3", projektId: "p2", nr: "NT-3", betreff: "Neuer Zeitraum", typ: "zeitraum", betrag: 100, status: "eingereicht", ts: "2026-12-15T08:00:00Z" },
      { id: "n4", projektId: "p2", nr: "NT-4", betreff: "Erledigt", typ: "frei", betrag: 100, status: "abgerechnet", ts: "2026-10-15T08:00:00Z" },
    ],
  },
  projekteLv: { lv: { reg: [], zuordnung: {}, nachtraege: [] }, darf: true },
  projekteMachbarkeit: {
    verf: {}, dokumente: { maDokumente: [dok("m1", "t1"), dok("m2", "t1"), dok("m3", "t1")], dokumentTypen: [{ id: "t1", name: "Sipo-Schein", kategorie: "zertifikat" }], schulungen: [], qualis: ["m1", "m2", "m3"].flatMap((m) => ["SiPo-Schein", "Sakra-Schein"].filter((n) => m === "m1" || n === "SiPo-Schein").map((n) => ({ id: `${m}-${n}`, maId: m, name: n, ablauf: "2028-01-01" }))) },
    material: { inventar: [{ id: "a1", name: "Muster-Signal", bestand: 1, einheit: "Stk" }], bewegungen: [] }, unterkuenfte: { entscheidungen: [], regeln: null },
  },
  projekteKetten: [
    { id: "k1", kette: "baustellenende", stand: "laeuft", eroeffnetRolle: "teamleiter", eroeffnetAm: "2026-12-14T08:00:00Z", kontext: { baustelle: "Gleis Beispiel", anr: "A-9001" }, schritte: [] },
    { id: "k2", kette: "neuer_auftrag", stand: "laeuft", eroeffnetRolle: "chefin", eroeffnetAm: "2026-12-15T08:00:00Z", kontext: { baustelle: "Halle Probe", anr: "A-9002" }, schritte: [] },
    { id: "k3", kette: "baustellenende", stand: "erledigt", eroeffnetRolle: "teamleiter", kontext: { baustelle: "Gleis Beispiel" }, schritte: [] },
  ],
});
