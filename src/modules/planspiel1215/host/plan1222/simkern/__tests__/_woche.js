// Banc SIMKERN : une semaine INVENTÉE à la forme de l'app (KW 52/2026, lundi 21.12.), assez petite pour être calculée à la main.
// Baustellen : Nord Mo+Di 22–06 (SIPO p1, SAKRA p2) · Süd Mi 06–14 (SIPO p3, SAKRA p4) · West Do 06–14 (SIPO p1, SAKRA p2).
// Réserve : p5 SIPO, p6 SAKRA, p7 SIPO + SAKRA. Chaque Schicht : 2 personnes × 8 Std., sans 30 min de Pause = 15 Std. = 900 min ; la semaine : 60 Std.
export const MO = "2026-12-21", DI = "2026-12-22", MI = "2026-12-23", DO = "2026-12-24", FR = "2026-12-25", SO = "2026-12-27";
export const TAG = "KW52-2026", NORD_MO = `${TAG}|0|0`, NORD_DI = `${TAG}|0|1`, SUED = `${TAG}|1|2`, WEST = `${TAG}|2|3`;
export const IDS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];
const SIPO = ["p1", "p3", "p5", "p7"], SAKRA = ["p2", "p4", "p6", "p7"];
export const kasten = (titel, tage, leute, soll = [{ funktion: "SIPO", anzahl: 1 }, { funktion: "SAKRA", anzahl: 1 }]) => {
  const uhr = new Map(tage);
  return { titles: Array.from({ length: 7 }, (_, i) => (uhr.has(i) ? titel : "")), days: Array.from({ length: 7 }, (_, i) => (uhr.has(i) ? { uhrzeit: uhr.get(i) } : {})), soll,
    pers: leute.map(([funktion, id, zweitfunktion]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (!uhr.has(i) ? {} : id ? { gemeldet: `Person ${id}`, maId: id, funktion, ...(zweitfunktion ? { zweitfunktion } : {}) } : { funktion })) })) };
};
export const bloecke = () => [
  kasten("Nord", [[0, "22:00-06:00"], [1, "22:00-06:00"]], [["SIPO", "p1"], ["SAKRA", "p2"]]),
  kasten("Süd", [[2, "06:00-14:00"]], [["SIPO", "p3"], ["SAKRA", "p4"]]),
  kasten("West", [[3, "06:00-14:00"]], [["SIPO", "p1"], ["SAKRA", "p2"]]),
];
const TAGE = ["2026-12-20", MO, DI, MI, DO, FR, "2026-12-26", SO, "2026-12-28"];
export function stand({ blocks = bloecke(), verf = {}, sperre = true, ...extra } = {}) {
  return { weeks: [{ tag: TAG, monday: "2026-12-21T11:00:00.000Z", blocks }], week: null,
    sd: { mitarbeiter: IDS.map((id) => ({ id, name: `Person ${id}`, kuerzel: id.toUpperCase(), ...(sperre ? { gesperrteFunktionen: [...(SIPO.includes(id) ? [] : ["100"]), ...(SAKRA.includes(id) ? [] : ["150"])] } : {}) })) },
    verf: Object.fromEntries(IDS.map((id) => [id, { ...Object.fromEntries(TAGE.map((t) => [t, "ja"])), ...(verf[id] || {}) }])),
    antraege: [], qualis: [...SIPO.map((maId) => ({ maId, name: "Prüfungsschein SIPO", ablauf: "2027-12-31" })), ...SAKRA.map((maId) => ({ maId, name: "Prüfungsschein SAKRA", ablauf: "2027-12-31" }))], ...extra };
}
export const KARTE = { "plan.sperre_serveur": "ein" };   // sans titre = gesperrt par le serveur : la seule exclusion de la maison
// ---- les ressources : Süd a un véhicule (F1, conducteur p3), une maison (H1, 2 lits pris) et 2 Funkgeräte ; F2 est libre ; p3 et p5 ont un permis valable, les autres un permis périmé.
export const FUHRPARK = { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5, tuevBis: "2027-12-31" }, { id: "F2", kennzeichen: "XX-2", status: "verfuegbar", sitze: 5, tuevBis: "2027-12-31" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "p3", von: MI, bis: MI }] };
export const HAEUSER = [{ id: "H1", name: "Haus Süd", baustelle: "Süd", plaetze: 2, status: "Aktiv", belegungen: ["p3", "p4"].map((maId) => ({ maId, name: `Person ${maId}`, von: DI, bis: DO })) }];
const schein = { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" };
export const voll = (mehr = {}) => stand({ maDokumente: [], dokumentTypen: [], schulungen: [], fuhrpark: FUHRPARK, unterkuenfte: HAEUSER, material: { inventar: [{ id: "A1", name: "Funkgerät", bestand: 3 }], bewegungen: [] }, fuehrerscheine: { p3: schein, p5: schein, ...Object.fromEntries(["p1", "p2", "p4", "p6", "p7"].map((id) => [id, { ...schein, gueltigBis: "2020-01-01" }])) }, ...mehr });
/** Material : la ligne du plan et le stock (doublure des deux outils du métier ; les autres outils sont les vrais). */
export const materialWerkzeuge = { materialVerlauf: () => [{ wi: 0, bi: 1, mi: 0, tag: TAG, dtag: 2, dateIso: MI, name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Süd" }], artikelStand: () => ({ imLager: 3, jeBaustelle: {}, defekt: 0, bestand: 3 }) };
