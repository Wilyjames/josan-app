// L9 · SCHICHT-KERN (21.12.2026) — données INVENTÉES du banc d'égalité ancien/nouveau (« (erfunden) », aucun nom réel, aucun montant).
//  Couvre : statuts (storniert, Ausfall bezahlt / unbezahlt / offen, casse et espaces), nuit qui passe minuit, nuit du changement
//  d'heure (25.10.2026), pause du plan « P45 », heure impossible, remplacement (abgerechnet), cellule sans nom, jour sans titre,
//  bloc vide, porte de confirmation (conf2) avant et après le Stichtag, constat « nicht durchgeführt », homonyme d'un autre maId.

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const leer = () => ({});

export const STATUS = ["", "storniert", "Storniert", " storniert ", "Ausfallschicht bezahlt", "ausfallschicht  unbezahlt",
  "Ausfallschicht nicht bezahlt", "Ausfallschicht", "geplant", null, undefined, "AUSFALLSCHICHT BEZAHLT",
  // inconnues ou vides (accord COORD3 21.12, condition 3)
  "   ", "\tstorniert\n", "Ausfall", "ausfallschicht  bezahlt ", "Ausfallschicht unbezahlt", "STORNIERT", "storniert.", 0, 42, true, false, "nicht bezahlt", "bezahlt"];

export const WOCHEN = [
  {
    tag: "KW43-2026", monday: "2026-10-19",
    blocks: [
      {
        titles: ["Baustelle A (erfunden)", "Baustelle A (erfunden)", "", "Baustelle B (erfunden)", "", "Baustelle C (erfunden)", "Baustelle C (erfunden)"],
        days: [
          { uhrzeit: "07:00-15:30", status: "" }, { uhrzeit: "06:00 - 14:00 P45", status: "storniert" }, { uhrzeit: "22:00-06:00", status: "Ausfallschicht bezahlt" },
          { uhrzeit: "07:00-07:00", status: "Ausfallschicht" }, { kunde: "Kunde (erfunden)" }, { uhrzeit: "25:99-26:10", status: "ausfallschicht nicht bezahlt" },
          { uhrzeit: "22:00-06:00", status: "", tp: "Treffpunkt (erfunden)", anr: " A-1 " },
        ],
        pers: [
          { perDay: tage((d) => ({ gemeldet: "Person A (erfunden)", maId: "ma-a", funktion: d % 2 ? "SiPo" : "BüP" })) },
          { perDay: tage((d) => (d === 2 ? { gemeldet: "Person B (erfunden)", abgerechnet: "Person C (erfunden)", maId: "ma-b", abMaId: "ma-c", funktion: "SiPo" } : { gemeldet: "Person B (erfunden)", maId: "ma-b", zweitfunktion: "HFE", auto: "x" })) },
          { perDay: tage((d) => (d === 4 ? { funktion: "SiPo" } : { gemeldet: "Person A (erfunden)", maId: "ma-z" })) },
        ],
      },
      null,
      { titles: [], days: tage(leer), pers: [] },
    ],
  },
  {
    tag: "KW32-2026", monday: "2026-08-03",
    blocks: [{
      titles: tage(() => "Baustelle D (erfunden)"),
      days: tage((d) => ({ uhrzeit: d < 6 ? "06:00-14:00" : "", status: d === 3 ? "Ausfallschicht unbezahlt" : "", ln: d === 1 ? "x" : "", pnr: " P-9 " })),
      pers: [{ perDay: tage(() => ({ gemeldet: "Person D (erfunden)", maId: "ma-d", funktion: "SiPo" })) },
        { perDay: tage(() => ({ gemeldet: "Person E (erfunden)" })) }],
    }],
  },
  { tag: "KW01-2027", monday: "2027-01-04", blocks: undefined },
];

/** La porte de confirmation (conf2) : une Schicht confirmée, une refusée ; Stichtag au 05.08.2026. */
export const TOR = {
  ab: "2026-08-05",
  conf: {},
  conf2: {
    "KW32-2026_person d (erfunden)": { schichten: { "b0:t3:p0": { st: "bestaetigt", ts: "2026-08-01T10:00:00Z", v: null, snap: null }, "b0:t4:p0": { st: "abgelehnt", ts: "2026-08-01T10:00:00Z" } } },
    "KW43-2026_person a (erfunden)": { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-01T10:00:00Z" } } },
  },
};
/** Le constat de Durchführung : une Schicht « nicht durchgeführt », une « durchgeführt ». */
export const DURCHFUEHRUNG = {
  "KW43-2026_person a (erfunden)": { schichten: { "b0:t1:p0": { st: "nicht_durchgefuehrt" }, "b0:t0:p0": { st: "durchgefuehrt" } } },
};
export const NAMEN = ["Person A (erfunden)", "Person B (erfunden)", "Person C (erfunden)", "Person D (erfunden)", "Person E (erfunden)", "", null];
export const WER = [...NAMEN, { name: "Person A (erfunden)", maId: "ma-a" }, { name: "Person A (erfunden)", maId: "ma-z" }];
