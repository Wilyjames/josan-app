// Forme de server/schirm.js#schirmLesen("entscheidungen"), données inventées.
import { describe, it, expect } from "vitest";
import { dossiersAus, zusammen } from "../dossiers.js";
const D = (id, phase, x = {}) => ({ id, phase, objekt: "Objekt " + id, erstellt_am: "2026-12-20T08:00:00Z", optionen: [{ id: "a", name: "Weg A" }, { id: "b", name: "Weg B" }], ...x });
const lesung = (x = {}, nichtGelesen = []) => ({ teile: { dossiers: [D("1", "gespeichert", { rolle: "zweiter" }), D("2", "entschieden", { gewaehlt: "b", grund: "kürzer", entschieden_am: "2026-12-22T10:00:00Z" }), D("3", "verworfen")], zahlen: { offen: 4 }, messungen: [{ entscheidung_id: "2", ergebnis: "alt" }, { entscheidung_id: "2", ergebnis: "8 Std. weniger", referenzzeit: "KW 52" }], ...x }, nichtGelesen });
describe("les dossiers du bureau", () => {
  it("les ouverts à part, les décidés avec l'option choisie et la dernière mesure", () => {
    const r = dossiersAus(lesung()); expect(r.offen).toEqual([{ id: "1", titel: "Objekt 1", um: "2026-12-20T08:00:00Z", wer: "du bist die zweite Person", optionen: ["Weg A", "Weg B"] }]); expect(r.mehr).toBe(3);
    expect(r.gemacht.map((g) => [g.stand, g.ausgang])).toEqual([["entschieden: Weg B", "8 Std. weniger, KW 52"], ["verworfen", "noch nicht gemessen"]]);
    expect(zusammen([{ id: "p", ms: Date.parse("2026-12-21T00:00:00Z") }], r).map((x) => x.id)).toEqual(["dossier:2", "p", "dossier:3"]);
  });
  it("pas lu n'est pas « rien » ; éteint, sans droit ou pas encore posé : la partie n'est pas montrée", () => {
    expect(dossiersAus(lesung({ dossiers: null }, [{ teil: "dossiers", weil: "fehler" }]))).toBeNull(); expect(dossiersAus(lesung({ dossiers: null }, [{ teil: "dossiers", weil: "kein_recht" }]))).toBeUndefined();
    expect(dossiersAus({ fehler: true, code: "57014", weil: "fehler" })).toBeNull(); expect(dossiersAus({ fehler: true, code: "", weil: "fehler" })).toBeNull(); /* le réseau ou un 503 n’a pas de code : dit aussi */ for (const [code, weil] of [["PGRST202", "fehler"], ["55000", "aus"], ["42501", "kein_recht"]]) expect(dossiersAus({ fehler: true, code, weil })).toBeUndefined();
    expect(dossiersAus(lesung({ messungen: null }, [{ teil: "messungen", weil: "fehler" }])).gemacht[0].ausgang).toBe("nicht gelesen"); expect(zusammen(null, dossiersAus(lesung()))).toBeNull();
  });
});
