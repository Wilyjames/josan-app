// PLANSPIEL-2 · E5 — données de DÉMO des quartiers V2 réels (inventées, KW 51/2026), passées par les VRAIS moteurs V2
// (anschlussLesen, gesamtRechnen, bueroVerdikte) puis par lesen/quartiere.js. Base : le monde fictif de V2-RACCORD
// (v2/anschluss/__tests__/_welt.js), étendu à quatre Schichten : une « bereit », deux « zu bestätigen », une « nicht möglich ».
import { anschlussLesen } from "../../../../../v2/anschluss/lesen.js";
import { gesamtRechnen, bueroVerdikte } from "../../../../../v2/anschluss/gesamtEcht.js";
import { app, OPT, werkzeuge } from "../../../../../v2/anschluss/__tests__/_welt.js";
import { lesenQuartiere } from "../../../quartiere.js";

export const HEUTE = "2026-12-14";
function woche() {
  const kasten = (titel, leute, soll, tag = 0, uhr = "07:00-15:30") => {
    const days = Array.from({ length: 7 }, () => ({})); days[tag] = { uhrzeit: uhr };
    const titles = Array(7).fill(""); titles[tag] = titel;
    return { titles, days, soll, pers: leute.map(([g, f, id]) => { const perDay = [{}, {}, {}, {}, {}, {}, {}]; perDay[tag] = { gemeldet: g, funktion: f, maId: id }; return { perDay }; }) };
  };
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten("Gleis Nord", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }], 0, "22:00-06:00"),
    kasten("Brücke West", [["P2", "100 SI", "m2"]], [{ funktion: "100 SI", anzahl: 1 }], 0),
    kasten("Bahnhof Süd", [["P3", "100 SI", "m3"]], [{ funktion: "100 SI", anzahl: 2 }], 1),
    kasten("Depot Ost", [["P1", "100 SI", "m1"]], [{ funktion: "100 SI", anzahl: 1 }], 1, "06:00-14:00"),
  ] };
}
export const MITARBEITER = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Cem Celik" }];
export const BAUSTELLEN = [{ id: "bs-nord", name: "Gleis Nord" }, { id: "bs-west", name: "Brücke West" }, { id: "bs-sued", name: "Bahnhof Süd" }, { id: "bs-ost", name: "Depot Ost" }];
export function demoLauf() {
  const s = app({
    weeks: [woche()], sd: { mitarbeiter: ["m1", "m2", "m3"].map((id, i) => ({ id, name: `P${i + 1}`, kuerzel: `P${i + 1}` })) },
    verf: { m1: { "2026-12-14": "ja", "2026-12-15": "ja" }, m2: { "2026-12-14": "nein" }, m3: { "2026-12-15": "ja" } },
    fuhrpark: { fahrzeuge: [{ id: "V1", kennzeichen: "KS-JS 1", status: "verfuegbar" }, { id: "V2", kennzeichen: "KS-JS 2", status: "werkstatt" }], zuordnungen: [] },
    unterkuenfte: [{ id: "H1", name: "Pension am Gleis", baustelle: "Gleis Nord", plaetze: 2, status: "Aktiv", belegungen: [{ maId: "m1", von: "2026-12-14", bis: "2026-12-15" }] },
      { id: "H2", name: "Haus Linde", baustelle: "Depot Ost", plaetze: 4, status: "Inaktiv", belegungen: [] }],
    material: { inventar: [{ id: "a1", name: "Warnkegel", bestand: 40 }, { id: "a2", name: "Absperrschranke", bestand: 0 }], bewegungen: [] },
    vertretungsplan: { von: "2026-12-14", bis: "2026-12-20", funktionen: [{ funktion_id: "f1", name: "Disposition" }, { funktion_id: "f2", name: "Fuhrpark-Büro" }], tage: [] },
    katalog: { zeilen: [{ id: "plan.woche_veroeffentlichen", stufe: 2 }, { id: "fuhrpark.zuordnen", stufe: 1 }] },
  });
  const opt = { ...OPT, von: "2026-12-14", bis: "2026-12-15" };
  const a = anschlussLesen(s, opt);
  const { g, pruef } = gesamtRechnen(a, s, { werkzeuge });
  return { a, g, pruef, buero: bueroVerdikte(s, "2026-12-14", "2026-12-15"), von: "2026-12-14", bis: "2026-12-15" };
}
export const LEITUNG_RECHTE = ["plan", "fzliste", "unterkunft", "material", "dokumente"];
export const demoQuartiere = (o = {}) => lesenQuartiere({ lauf: demoLauf(), mitarbeiter: MITARBEITER, baustellen: BAUSTELLEN },
  { profil: "chefin", heute: HEUTE, rechte: LEITUNG_RECHTE, ...o });
