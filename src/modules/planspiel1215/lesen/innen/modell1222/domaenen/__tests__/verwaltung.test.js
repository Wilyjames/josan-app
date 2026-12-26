import { describe, it, expect } from "vitest";
import { modell } from "../verwaltung.js";
import { vertrag, von, gesten, bed, leer, ein } from "./_w3Pruefen.js";

const typen = [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t2", name: "Ersthelfer", pflicht: false }, { id: "t3", name: "Medizinische Untersuchung", pflicht: true }];
const D = (id, ma, typId, ablaufAm, status = "geprueft") => ({ id, mitarbeiterId: ma, typId, ablaufAm, ausgestelltAm: "2024-01-10", status });
// la porte de planification refuse d1 pour ses deux Schichten à venir (23.12., ohne Sperre kein Blockieren)
const ZU = [["2026-12-23", 0], ["2026-12-24", 1]].map(([datum, kasten]) => ({ dok: "d1", ma: "m1", datum, kasten }));
describe("Verwaltung : sind die Nachweise für die Woche gültig?", () => {
  it("sources absentes", () => leer(modell, ["Dokumente der Mitarbeiter", "Eintritt und Austritt", "Wochenplan", "Eingegangene Dateien"]));
  it("le temps qui reste, et les heures planifiées qu'il touche", () => {
    const m = vertrag(modell(ein({ personen: [], verwaltung: { typen, gesperrt: [...ZU, { dok: "d2", ma: "m1", datum: "2026-12-24", kasten: 1 }], dokumente: [D("d1", "m1", "t1", "2026-12-15"), D("d2", "m1", "t2", "2026-12-23"), D("d3", "m2", "t1", "2027-01-10"), D("d4", "m3", "t1", null, null), D("d5", "m3", "t2", "2028-01-01"), D("d6", "m1", "t3", "2026-01-01"), D("d0", "m1", "t1", "2025-01-01")] } })));
    expect(m.objekte.map((o) => [o.id, o.stufe])).toEqual([["dokument:d4", "ungeprueft"], ["dokument:d5", "gueltig"], ["dokument:d3", "bald"], ["dokument:d2", "woche"], ["dokument:d1", "abgelaufen"]]);
    const d1 = von(m, "dokument:d1");
    // abgelaufen am 15.12 : les Schichten à venir de la semaine (23. et 24.), 15 heures sans la pause ; la première est l'échéance réelle
    expect(d1).toMatchObject({ zustand: "blockiert", stunden: 15, frist: "23.12.2026", grund: "Abgelaufen, seit 7 Tagen vorbei · 2 Schichten dieser Woche betroffen" });
    expect(bed(d1)).toEqual({ geprueft: "ok", gueltig: "blockiert", woche: "blockiert" });
    expect(gesten(d1)).toEqual(["Neuen Nachweis hinterlegen"]);
    expect(von(m, "dokument:d2")).toMatchObject({ stunden: 7.5, zustand: "offen" });
    expect(gesten(von(m, "dokument:d4"))).toEqual(["Dokument prüfen"]);
    expect(JSON.stringify(m)).not.toMatch(/Medizin/);
  });
  it("sans Sperre activée, un document échu est un rappel : ni bloqué, ni heure perdue ; porte pas lue : dit, jamais bloqué", () => {
    const frei = [{ id: "t2", name: "Ersthelfer", pflicht: false }], M = (mehr) => von(vertrag(modell(ein({ personen: [], verwaltung: { typen: frei, dokumente: [D("d1", "m1", "t2", "2026-12-15")], ...mehr } }))), "dokument:d1");
    expect(M({ gesperrt: ZU })).toMatchObject({ zustand: "blockiert", stunden: 15 });
    expect(M({ gesperrt: [] })).toMatchObject({ zustand: "offen", stunden: null }); expect(M({ gesperrt: [] }).grund).toContain("kein Sperrgrund"); expect(bed(M({ gesperrt: [] })).woche).toBe("ok");
    expect(M({})).toMatchObject({ zustand: "offen", stunden: null }); expect(M({}).grund).toContain("nicht gelesen"); expect(bed(M({})).woche).toBe("ohne");
  });
  it("un Pflichtdokument échu bloque seulement si la porte ferme une Schicht (ordre du Chef 23.12.), jamais si l'interrupteur général est éteint", () => {
    const M = (mehr) => von(modell(ein({ personen: [], verwaltung: { typen, dokumente: [D("d1", "m1", "t1", "2026-12-15")], ...mehr } })), "dokument:d1").zustand;
    expect([M({ gesperrt: ZU }), M({ gesperrt: [] }), M({ gesperrt: ZU, sperreAus: true })]).toEqual(["blockiert", "offen", "offen"]);
  });
  it("26.12. : ce que la Sperre fait à la PERSONNE, avec et sans, aussi quand aucune Schicht de la semaine n'est touchée", () => {
    const M = (typ, mehr = {}, doc = {}) => von(vertrag(modell(ein({ personen: [], verwaltung: { typen: [{ id: "t9", name: "Schein", pflicht: false, ...typ }], dokumente: [{ ...D("d1", "m9", "t9", "2026-12-15"), ...doc }], gesperrt: [], ...mehr } }))), "dokument:d1").sperre;
    expect(M({})).toEqual({ ja: false, fuer: [] }); expect(M({ hinweisFuer: ["100 SI"] })).toEqual({ ja: false, fuer: [] });
    expect(M({ verlangtFuer: ["100 SI"] })).toEqual({ ja: true, fuer: ["Sicherungsposten"] }); expect(M({ pflicht: true })).toEqual({ ja: true, fuer: [] }); expect(M({}, {}, { sperrt: true })).toEqual({ ja: true, fuer: [] });
    expect(M({ verlangtFuer: ["100 SI"], pflicht: true }, { sperreAus: true })).toEqual({ ja: false, fuer: [] }); expect(M({}, { gesperrt: undefined })).toEqual({ ja: null, fuer: [] });
    // SMART-4 : la porte a tourné et ne ferme pas (Ausnahme) ; un papier pour Sakra seulement, la personne placée comme Sipo cette semaine : fermée comme Sakra quand même
    expect(M({ pflicht: true }, {}, { sperrt: false })).toEqual({ ja: false, fuer: [] }); { const V = { typen: [{ id: "t9", name: "Schein", pflicht: false, verlangtFuer: ["150 SA"] }], dokumente: [D("d1", "m1", "t9", "2026-12-15")], gesperrt: [] }, als = (f) => { const e = ein({ personen: [], verwaltung: V }); return von(modell({ ...e, gelesen: { ...e.gelesen, schichten: e.gelesen.schichten.map((s) => ({ ...s, funktionen: [f] })) } }), "dokument:d1").sperre.ja; }; expect([als("100 SI"), als("150 SA")]).toEqual([true, false]); }
    expect(M({ pflicht: true }, {}, { ablaufAm: "2028-01-01", status: "geprueft" })).toBeUndefined();
  });
  it("Austritt dans la semaine avec une Schicht après : bloqué", () => {
    const m = vertrag(modell(ein({ verwaltung: { typen, dokumente: [] }, personen: [{ id: "m1", eintritt: "2020-01-01", austritt: "2026-12-23" }, { id: "m2", eintritt: "2026-12-21", austritt: null }] })));
    expect(von(m, "austritt:m1")).toMatchObject({ zustand: "blockiert", stunden: 7.5, links: ["mitarbeiter:m1", "baustelle:b2"] });
    expect(von(m, "eintritt:m2")).toMatchObject({ zustand: "ok", gesten: [] });
  });
  it("plan non lu : la condition de la semaine est « ohne », jamais « ok »", () => {
    const m = modell(ein({ schichten: null, personen: [], verwaltung: { typen, dokumente: [D("d1", "m1", "t1", "2026-12-15")] } }));
    expect(bed(von(m, "dokument:d1")).woche).toBe("ohne");
    expect(m.nichtGelesen).toContain("Wochenplan");
  });
});
