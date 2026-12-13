// Z1 · F5b (13.12.2026) — les données INVENTÉES des scènes, module par module (aucune personne réelle).
import { createElement as h } from "react";
import { erinnerungBefund } from "../../verhalten/erinnerungZeitpunkt.js";
import { ZeitbefundAbgleichPanel } from "../../verhalten/PlanIstAbgleich.jsx";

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

const ORT = { weekTag: "14.12-20.12.26", bi: 0, d: 1 };
const zl = (name, maId, x = {}) => ({ tag: "2026-12-15", ort: ORT, person: { name, maId }, baustelle: "Baustelle Nord", plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: null, ...x });
const ci = (maId, am) => ({ zuweisungRef: `14.12-20.12.26:0:1:${maId}`, mitarbeiterId: maId, am });
const ZEIT = [zl("Anna Beispiel", "m1"), zl("Bero Probe", "m2", { praesenz: { status: "abwesend" } }), zl("Carl Muster", "m3", { praesenz: { status: "offen" } }), zl("Dora Test", "m4"), zl("Emil Versuch", "m5", { ist: { von: "07:05", bis: "15:00", abgleich: "offen" } })];
const CHECKINS = [ci("m1", "2026-12-15T05:52:00Z"), ci("m2", "2026-12-15T05:58:00Z"), ci("m3", "2026-12-15T06:45:00Z"), ci("m5", "2026-12-15T06:01:00Z")];

export const SZENEN = {
  zeitbefund: [{ el: h(ZeitbefundAbgleichPanel, { an: true, zeilen: ZEIT, darf: true, onFreigeben: async () => {}, checkins: CHECKINS, ln: { "14.12-20.12.26|0|1": { st: "hochgeladen" } } }) }],
  wa: [{ rechne: erinnerungBefund, daten: WA, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" }],
  zustaende: [
    { rechne: erinnerungBefund, daten: { ...WA, zeilen: [] }, ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt" },
    { rechne: () => { throw new Error("kaputt"); }, daten: {}, ueber: "Zwilling · Fuhrpark" },
  ],
};
