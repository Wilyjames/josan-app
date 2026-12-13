// Z1 · F5b (13.12.2026) — les données INVENTÉES des scènes, module par module (aucune personne réelle).
import { erinnerungBefund } from "../../verhalten/erinnerungZeitpunkt.js";

const JETZT = new Date("2026-12-13T16:30:00Z");   // dimanche 17:30 à Berlin ; la semaine regardée commence lundi 14.12
const MONDAY = "2026-12-14";
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord", ...x });
const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
const antw = (name, wochen) => Object.fromEntries(wochen.map(([tag, ts]) => [`${tag}_${name.toLowerCase()}`, { schichten: { a: { st: "bestaetigt", ts } } }]));

const WA = {
  zeilen: [
    z("Anna Beispiel", { offen: [e("a1", 2)] }),
    z("Bero Probe", { offen: [e("b1", 0, { von: "06:00", uhrzeit: "06:00-14:00" })] }),
    z("Carl Muster", { pendeln: [e("c1", 3, { baustelle: "Baustelle West an der Autobahnausfahrt mit langem Namen" })] }),
    z("Dora Test", { offen: [e("d1", 4)], erinnerungen: ["2026-12-13T12:00:00Z"] }),
    z("Emil Versuch", { offen: [e("e1", 1)] }),
  ],
  conf2: {
    ...antw("Anna Beispiel", [["30.11-06.12.26", "2026-11-29T17:20:00Z"], ["23.11-29.11.26", "2026-11-22T17:05:00Z"], ["16.11-22.11.26", "2026-11-15T16:40:00Z"]]),
    ...antw("Carl Muster", [["30.11-06.12.26", "2026-11-30T05:10:00Z"], ["23.11-29.11.26", "2026-11-23T05:30:00Z"], ["16.11-22.11.26", "2026-11-16T05:00:00Z"], ["09.11-15.11.26", "2026-11-09T05:20:00Z"]]),
    ...antw("Dora Test", [["30.11-06.12.26", "2026-11-28T09:00:00Z"], ["23.11-29.11.26", "2026-11-21T09:30:00Z"], ["16.11-22.11.26", "2026-11-14T10:00:00Z"]]),
  },
  monday: MONDAY, jetzt: JETZT, waehlen: () => {},
};

export const SZENEN = {
  wa: [{ rechne: erinnerungBefund, daten: WA, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" }],
  zustaende: [
    { rechne: erinnerungBefund, daten: { ...WA, zeilen: [] }, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" },
    { rechne: () => { throw new Error("kaputt"); }, daten: {}, ueber: "Zwilling · Fuhrpark" },
  ],
};
