// S1-FRAGEN · Fahrgemeinschaft : données inventées, aux formes de modules/fahrgemeinschaft/repository.js.
export const quellen = () => ({
  fahrtListe: {
    gemeinschaften: [
      { id: "g1", status: "Bestätigt", datum: "2026-12-17", baustelle: "Bahnhof Muster", fahrer: { maId: "m1", name: "Max Muster" }, mitfahrer: [{ maId: "m3", name: "Anna Musterfrau" }], plaetze: 3, treffpunkt: "Tor Nord", abfahrtZeit: "05:15", kmErsparnis: 42, durchgefuehrt: false, fahrzeugId: "privat" },
      { id: "g2", status: "Bestätigt", datum: "2026-12-14", baustelle: "Gleis Beispiel", fahrer: { maId: "m2", name: "Beispiel Ben" }, mitfahrer: [{ maId: "m1", name: "Max Muster" }], plaetze: 3, treffpunkt: "", abfahrtZeit: "", kmErsparnis: 30, durchgefuehrt: true, fahrzeugId: "privat" },
      { id: "g3", status: "Bestätigt", datum: "2026-12-08", baustelle: "Bahnhof Muster", fahrer: { maId: "m1", name: "Max Muster" }, mitfahrer: [], plaetze: 3, kmErsparnis: null },
    ],
    hand: [], regeln: { verbrauchL100: 8, kraftstoffPreis: 1.8 },
  },
});
