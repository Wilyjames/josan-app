// Banc S6-PLANEN : une semaine INVENTÉE (KW 52/2026, lundi 21.12.) à la forme de l'app. Aucune personne, adresse ou plaque réelle.
//  Nord (Di)  : deux places, des gens à moins de 60 km.
//  Süd (Mi)   : à 430 km et plus ; une maison, Malik y a son lit et conduit, Paula y a son lit, `betten` lits en tout.
//  Ost (Do)   : le véhicule du team est à l'atelier et l'autre n'a que deux places.
import { distanzSchluessel, MATRIX_ART, planungsKontext } from "../../../einsatzsteuerung/logic.js";
export const TAG = "KW52-2026", JETZT = "2026-12-20T12:00:00+01:00";
const LEUTE = [["ma1", "Adel Muster", 38, 470], ["ma2", "Stefan Beispiel", 52, 455], ["ma3", "Ion Muster", 24, 480], ["ma4", "Malik Beispiel", 61, 430], ["ma5", "Gerda Beispiel", 47, 510], ["ma6", "Paula Muster", 33, 495], ["ma7", "Tarek Beispiel", 58, null]];
const ADR = { Nord: "Nordstraße 1, 76870 Musterstadt", Sued: "Südweg 9, 24100 Beispielhausen", Ost: "Ostring 4, 76871 Musterdorf" };
const heim = (id) => `Heimweg ${id.slice(2)}, 76870 Musterstadt`;
const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, addr, d, uhrzeit, leute) {
  const titles = Array(7).fill(""), days = leer7(); titles[d] = titel; days[d] = { uhrzeit, kunde: "Musterbahn", anr: "A-1" };
  return { addr, titles, days, pers: leute.map(([funktion, id]) => { const perDay = leer7(); perDay[d] = { funktion, gemeldet: id ? LEUTE.find((x) => x[0] === id)[1] : "", maId: id || "", abgerechnet: "" }; return { perDay }; }) };
}
export function planWelt({ betten = 3 } = {}) {
  const T = Array.from({ length: 9 }, (_, i) => `2026-12-${20 + i}`);
  const sd = { mitarbeiter: LEUTE.map(([id, name]) => ({ id, name, start: heim(id) })) };
  const week = { tag: TAG, monday: new Date(2026, 11, 21), blocks: [
    kasten("Musterstadt Nord", ADR.Nord, 1, "08:00-16:00", [["100 SI", null], ["150 SA", null]]),
    kasten("Beispielhausen Süd", ADR.Sued, 2, "08:00-16:00", [["100 SI", "ma4"], ["150 SA", null], ["100 SI", null]]),
    kasten("Musterdorf Ost", ADR.Ost, 3, "22:00-06:00", [["100 SI", "ma6"], ["150 SA", "ma5"], ["100 SI", null]]),
  ] };
  const qualis = LEUTE.flatMap(([maId]) => ["SIPO", "SAKRA"].map((f) => ({ maId, name: `Prüfungsschein ${f}`, ablauf: "2027-12-31" })));
  const verf = Object.fromEntries(LEUTE.map(([id]) => [id, Object.fromEntries(T.map((t) => [t, "ja"]))]));
  const matrix = {};
  for (const [id, , nah, fern] of LEUTE) for (const [ort, km] of [["Nord", nah], ["Sued", fern], ["Ost", nah + 6]]) if (km != null) matrix[distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: heim(id), nach: ADR[ort] })] = { km, lage: "berechnet", quelle: "Straßenroute" };
  const schein = { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" };
  const stand = { weeks: [week], week: null, sd, verf, antraege: [], qualis, maDokumente: [], dokumentTypen: [], schulungen: [],
    fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-S 1", status: "verfuegbar", sitze: 5, tuevBis: "2027-12-31" }, { id: "f2", kennzeichen: "XX-O 2", status: "werkstatt", sitze: 5, tuevBis: "2027-12-31" }, { id: "f3", kennzeichen: "XX-K 3", status: "verfuegbar", sitze: 2, tuevBis: "2027-12-31" }],
      zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma4", von: "2026-12-23", bis: "2026-12-24" }, { id: "z2", fahrzeugId: "f2", mitarbeiterId: "ma6", von: "2026-12-24", bis: "2026-12-25" }] },
    unterkuenfte: [{ id: "u1", name: "Haus Beispielhausen", baustelle: "Beispielhausen Süd", plaetze: betten, status: "Aktiv", belegungen: [{ maId: "ma4", name: "Malik Beispiel", von: "2026-12-22", bis: "2026-12-24" }, { maId: "ma6", name: "Paula Muster", von: "2026-12-22", bis: "2026-12-23" }] }],
    material: { inventar: [], bewegungen: [] }, fuehrerscheine: Object.fromEntries(LEUTE.map(([id]) => [id, schein])) };
  const tuerKontext = planungsKontext({ stammdaten: sd, antraege: [], verfuegbarkeit: verf, qualis });
  const ctxFuer = () => ({ stammdaten: sd, sd, qualis, monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "plus", tuerKontext });
  return { stand, week, matrix, ctxFuer, tuerKontext, sd, namen: LEUTE.map((x) => x[1]) };
}
