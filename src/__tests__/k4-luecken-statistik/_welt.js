// K4-Lücken Statistik — une semaine de plan synthétique (aucune donnée réelle).
export const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
/** Une semaine : un Kasten, une Schicht lundi 07:00-15:00 (7,5 h net), code 100. */
export function woche({ tag, monday, pnr = "P-1", status = "", personen = ["Lili"], kaesten = 1 } = {}) {
  const blocks = [];
  for (let k = 0; k < kaesten; k++) blocks.push({
    addr: "", rechnr: "", titles: ["Hbf Speyer " + k, "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-" + k, status, pnr, ...tagFelder }, ...Array(6).fill(leerTag)],
    pers: personen.map((n) => ({ perDay: [{ funktion: "100 SI", gemeldet: n, abgerechnet: "", auto: "" }, ...Array(6).fill(leerPers)] })),
    mat: [{ tag: 0, name: "ATWS", menge: 2, status: "", standort: "" }],
  });
  return { tag, monday: new Date(monday + "T00:00:00.000Z").toISOString(), blocks };
}
export const projekt = { id: "pj1", titel: "Maßnahme Speyer", kunde: "DB InfraGO", pnr: "P-1",
  zeitraum: { von: "2026-01-01", bis: "2027-12-31" }, budget: { gesamt: 1000 }, preise: { 100: 60 } };
