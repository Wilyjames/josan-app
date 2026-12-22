// PLAN 1222 · ABLÄUFE — banc du catalogue d'aujourd'hui et de la propagation. DONNÉES INVENTÉES ; aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { katalog1217Angereichert } from "../../../../lesen/katalog1217.js";
import { EREIGNISSE } from "../../../../../v2/propagation/ereignisse.js";
import { dossiersBilden } from "../../../../../v2/propagation/dossier.js";
import { BEREICHE, heuteVon, katalogHeute, suchen } from "../katalog700.js";
import { ORT_VON, PRUEFEN_TEXT, folgenAus, neueFolgen, trajekte } from "../folgen.js";
import { folgenRoh } from "../folgenLesen.js";
import { FolgenBand, FolgeWeg } from "../ansicht/Folgen.jsx";
import Heute from "../ansicht/Heute.jsx";

const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const seg = (von, std) => ({ von, bis: von + std * 60 });
const T0 = 29700000;   // une minute de 2026, inventée
const roh = () => dossiersBilden({
  ereignisse: [{ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "schicht|e1", engagementIds: ["e1"], segmente: [seg(T0, 8)], frist: T0, kanal: "v2" },
    { typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "schicht|e2", engagementIds: ["e2"], segmente: [seg(T0 + 1440, 4)], frist: T0 + 1440, kanal: "chat" },
    { typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "schicht|e2", engagementIds: ["e2"], segmente: [seg(T0 + 1440, 4)], kanal: "v2" },
    { typ: "panne", objektArt: "fahrzeug", objektRef: "bus1", engagementIds: ["e1", "e3"], kanal: "app" },
    { typ: "rechnung", objektArt: "projekt", objektRef: "p1", kanal: "v2" }],
  segmenteJeEngagement: { e1: [seg(T0, 8)], e2: [seg(T0 + 1440, 4)], e3: [seg(T0, 8)] } });
const mit = (extra) => ({ ...roh(), minutenJe: { e1: 480, e2: 240, e3: 480 }, baustelle: { e1: { baustelle: "Musterbaustelle 1" }, e2: { baustelle: "Musterbaustelle 2" } }, ...extra });

describe("die Abläufe von heute", () => {
  it("alle aus dem Katalog, jeder in genau einem Bereich; Lohn nur mit Namen", () => {
    const K = katalogHeute();
    expect(K.ablaeufe).toHaveLength(katalog1217Angereichert().ablaeufe.length); expect(K.ablaeufe.length).toBeGreaterThanOrEqual(700);
    expect(K.bereiche.map((b) => b.id)).toEqual([...BEREICHE]); expect(K.bereiche.reduce((n, b) => n + b.ablaeufe.length, 0)).toBe(K.ablaeufe.length);
    for (const a of K.ablaeufe) { expect(a.name).toBeTruthy(); expect(a.bereichName).toBeTruthy(); if (a.lohn) expect(a.schritte).toEqual([]); for (const s of a.schritte) { expect(s.funktion).not.toBe("lohn"); expect(s.funktionName).toBeTruthy(); } for (const x of a.folgt) expect(K.je.has(x), x).toBe(true); }
  });
  it("ein Vorgang findet seinen Ablauf von heute über den Titel, sonst ohne Schritt; nie geraten", () => {
    const a = katalogHeute().ablaeufe.find((x) => x.schritte.length > 1 && !x.lohn);
    expect(heuteVon(a.id, { titel: a.schritte[1].titel })).toEqual({ id: a.id, nr: a.schritte[1].nr });
    expect(heuteVon(a.id, { titel: "gibt es nicht" })).toEqual({ id: a.id, nr: null }); expect(heuteVon("unbekannt_xy", { nr: 1 })).toBe(null);
  });
  it("suchen und zeigen", () => {
    expect(suchen("a")).toBe(null); expect(suchen("krankmeldung").anzahl).toBeGreaterThan(0); expect(suchen("zzqqzz").anzahl).toBe(0);
    const t = text(<Heute m={{ punkte: [], modelle: [] }} k={{ waehlen() {} }} wahlVon={() => {}} />);
    for (const b of katalogHeute().bereiche) expect(t).toContain(b.name);
  });
});

describe("was daraus folgt", () => {
  it("jedes Ereignis des Katalogs hat einen Ort, jede Prüfung ein Wort", () => {
    for (const e of EREIGNISSE) { expect(ORT_VON[e.id], e.id).toBeTruthy(); for (const p of e.pruefen) expect(PRUEFEN_TEXT[p], p).toBeTruthy(); }
  });
  it("ein Fall je Ursache, zwei Meldungen zählen einmal; Stunden nie doppelt; Lohn nie", () => {
    const f = folgenAus(mit(), { profil: "chefin", mitBaustelle: true }), g = f.gruppen.find((x) => x.typ === "nicht_verfuegbar"), p = f.gruppen.find((x) => x.typ === "panne");
    expect(g).toMatchObject({ anzahl: 2, schichten: 2, stunden: 12, ort: "g2" }); expect(p).toMatchObject({ anzahl: 1, schichten: 2, stunden: 16, ort: "bed.fahrzeug" });
    expect(f.schichten).toBe(3); expect(g.dossiers.map((d) => d.name)).toEqual(["Musterbaustelle 1", "Musterbaustelle 2"]);
    expect(f.gruppen.flatMap((x) => x.profile.map((y) => y.id))).not.toContain("lohn");
    const doppelt = mit(); doppelt.dossiers.push({ ...doppelt.dossiers[0], id: "x2" }); expect(folgenAus(doppelt, { profil: "chefin" }).gruppen.find((x) => x.typ === "nicht_verfuegbar").stunden).toBe(12);
    const einzeln = (minutenJe) => folgenAus(mit({ minutenJe }), { profil: "chefin" }).gruppen.map((x) => [x.typ, x.stunden]).sort();   // zwei Schichten zur selben Zeit: ohne ihre Dauer keine Zahl
    expect(einzeln(undefined)).toEqual([["nicht_verfuegbar", 12], ["panne", null], ["rechnung", null]]); expect(einzeln({ e1: 480, e2: 240 })).toEqual([["nicht_verfuegbar", 12], ["panne", 8], ["rechnung", null]]);   // e3 liegt nicht in der gelesenen Woche
    expect(folgenAus(mit({ minutenJe: { e1: 480, e2: 240 } }), { profil: "chefin" }).gruppen.find((x) => x.typ === "panne").schichten).toBe(1);
    expect(einzeln({ e2: 240 }).find((x) => x[0] === "nicht_verfuegbar")[1]).toBe(4);   // e1 liegt nicht in der gelesenen Woche: zählt nicht
  });
  it("jeder sieht nur, was ihm gilt; Geld nur die Leitung; ohne Recht keine Baustelle", () => {
    expect(folgenAus(mit(), { profil: "fuhrpark" }).gruppen.map((g) => g.typ)).toEqual(["panne"]);
    expect(folgenAus(mit(), { profil: "projektmanager" }).gruppen).toEqual([]); expect(folgenAus(mit(), { profil: "chefin" }).gruppen.map((g) => g.typ)).toContain("rechnung");
    expect(JSON.stringify(folgenAus(mit(), { profil: "einsatzleiter" }))).not.toContain("Musterbaustelle");
  });
  it("die Linien gehen vom Ort des Falls zu jedem Haus, das es gibt", () => {
    const g = folgenAus(mit(), { profil: "chefin", hatOrt: (o) => o !== "prof.fahrgemeinschaft" }).gruppen.find((x) => x.typ === "panne");
    expect(trajekte(g)).toEqual([{ von: "bed.fahrzeug", nach: "prof.fuhrpark", art: "stoerung", text: "16 Std." }, { von: "bed.fahrzeug", nach: "prof.einsatzleiter", art: "stoerung", text: "" }]);
    expect(trajekte(null)).toEqual([]);
  });
  it("neu ist nur, was zwischen zwei Lesungen kam; eine Probe nie", () => {
    const o = { profil: "chefin" }, alt = folgenAus({ ...mit(), dossiers: mit().dossiers.slice(0, 1) }, o), neu = folgenAus(mit(), o);
    expect(neueFolgen(null, neu)).toEqual([]); expect(neueFolgen(neu, neu)).toEqual([]); expect(neueFolgen(alt, neu).map((g) => g.typ)).toContain("panne");
    expect(neueFolgen(alt, folgenAus(mit({ simuliert: true }), o))).toEqual([]);
  });
  it("nicht gelesen, leer, gerechnet: drei verschiedene Sätze", () => {
    const b = (folgen) => text(<FolgenBand k={{ folgen, waehlen() {} }} />);
    expect(b(undefined)).toContain("Wird gerechnet"); expect(b(null)).toContain("Nicht gelesen"); expect(b(folgenAus({ dossiers: [] }))).toContain("Kein Ausfall");
    const f = folgenAus(mit(), { profil: "chefin", mitBaustelle: true }), t = text(<FolgeWeg k={{ folgen: f }} typ="nicht_verfuegbar" />);
    for (const w of ["2 Fälle", "12 Std.", "Musterbaustelle 1", "Einsatzleiter", "Fertig, wenn", "Zu prüfen"]) expect(t).toContain(w);
    expect(text(<FolgeWeg k={{ folgen: f }} typ="weg" />)).toContain("nicht mehr offen");
  });
  it("der Motor geht vor; ohne Stand der App: nicht gelesen", async () => {
    const eigen = { gelesen: true, dossiers: [], simuliert: true }; expect(await folgenRoh({ folgen: eigen })).toBe(eigen); expect(await folgenRoh({ folgen: null })).toBe(null); expect(await folgenRoh({ folgen: { gelesen: false } })).toBe(null);
    expect(await folgenRoh({})).toBe(null);
  });
});
