import { describe, it, expect } from "vitest";
import { modell } from "../qm.js";
import { vertrag, von, gesten, bed, leer, ein } from "./_w3Pruefen.js";

const alles = { abweichungen: [], einweisungen: [], schulungen: [], unfaelle: [], auditmappen: [] };
const NK = (id, status, fehlt, mehr = {}) => ({ id, titel: "Absperrung fehlt", baustelle: "Probebaustelle Nord", status, fehlt, schwere: "hoch", erfasstAm: "2026-12-15", massnahmen: [], alleGemeldet: false, ...mehr });
const E = (id, datum, status, mehr = {}) => ({ id, baustelle: "Probebaustelle Nord", datum, von: "07:00", bis: "15:00", leute: 3, status, montag: "2026-12-21", kasten: 0, ...mehr });
describe("QM : wird richtig gearbeitet, und ist jede Abweichung behoben?", () => {
  it("sources absentes", () => leer(modell, ["Abweichungen", "Einweisungen", "Schulungen", "Unfälle", "Audit-Mappen", "Eingegangene Dateien"]));
  it("Einweisungen de la semaine : passée ou du jour sans Einweisung = bloqué, signature à part", () => {
    const m = vertrag(modell(ein({ ...alles, einweisungen: [E("e1", "2026-12-21", "zu_tun"), E("e2", "2026-12-23", "geplant"), E("e3", "2026-12-23", "unterschrift_ausstehend"), E("e4", "2026-12-24", "nachweis_erhalten"), E("e5", "2026-12-30", "zu_tun")] })));
    expect(m.objekte.map((o) => [o.id, o.zustand])).toEqual([["einweisung:e1", "blockiert"], ["einweisung:e2", "offen"], ["einweisung:e3", "offen"], ["einweisung:e4", "ok"]]);
    expect(von(m, "einweisung:e2")).toMatchObject({ frist: "23.12.2026", stunden: 8, verantwortlich: "Einsatzleitung", links: ["baustelle:b1"] });
    expect(decodeURIComponent(von(m, "einweisung:e2").gesten[0].ziel)).toMatch(/plan\/kw52-2026\/kasten-0/);
    expect(gesten(von(m, "einweisung:e3"))).toEqual(["Unterschrift der Einweisung eintragen"]);
    expect(von(m, "einweisung:e4").gesten).toEqual([]);
  });
  it("Abweichung : seulement le geste possible à son étape", () => {
    const ges = ["bewertung", "sofortmassnahme", "ursache", "massnahmen", "wirksamkeit", "abschluss"];
    const m = vertrag(modell(ein({ ...alles, abweichungen: [NK("1", "erfasst", ges), NK("2", "bewertet", ["massnahmen", "wirksamkeit", "abschluss"]), NK("3", "massnahmen", ["korrektur", "wirksamkeit", "abschluss"], { massnahmen: [{ id: "x", wer: "Bernd Beispiel", frist: "2026-12-18" }] }),
      NK("4", "korrektur_gemeldet", ["wirksamkeit", "abschluss"], { alleGemeldet: true, massnahmen: [{ id: "x", gemeldetAm: "2026-12-20" }] }), NK("5", "wirksamkeit_geprueft", ["abschluss"]), NK("6", "geschlossen", [], { geschlossenAm: "2026-12-21" }), NK("7", "geschlossen", [], { geschlossenAm: "2026-10-21" })] })));
    expect(m.objekte.map((o) => o.stufe)).toEqual(["festgestellt", "bewertet", "massnahme", "wirksamkeit", "wirksamkeit", "geschlossen"]);
    expect(gesten(von(m, "abweichung:1"))).toEqual(["Abweichung bewerten"]);
    expect(gesten(von(m, "abweichung:2"))).toEqual(["Maßnahme hinzufügen"]);
    expect(von(m, "abweichung:3")).toMatchObject({ zustand: "blockiert", verantwortlich: "Bernd Beispiel", frist: "18.12.2026" });
    expect(von(m, "abweichung:3").grund).toMatch(/^Maßnahme 4 Tage überfällig/);
    expect(gesten(von(m, "abweichung:3"))).toEqual(["Maßnahme als erledigt melden"]);
    expect(gesten(von(m, "abweichung:4"))).toEqual(["Wirksamkeit prüfen"]);
    expect(gesten(von(m, "abweichung:5"))).toEqual(["Abweichung schließen"]);
    expect(bed(von(m, "abweichung:4"))).toMatchObject({ korrektur: "ok", wirksamkeit: "offen" });
  });
  it("sans le droit de fermer : pas de « schließen »", () => {
    const m = modell(ein({ ...alles, darf: { nichtkonformitaet_abschluss: false }, abweichungen: [NK("5", "wirksamkeit_geprueft", ["abschluss"])] }));
    expect(m.objekte[0].gesten).toEqual([]);
  });
  it("Schulung, Unfall (jamais la personne), Audit-Mappe", () => {
    const m = vertrag(modell(ein({ ...alles, schulungen: [{ id: "s1", mitarbeiterId: "m1", datum: "2024-12-20", ablaufAm: "2026-12-20" }, { id: "s2", mitarbeiterId: "m2", datum: "2020-01-01", ablaufAm: "2022-01-01" }, { id: "s3", mitarbeiterId: "m2", datum: "2026-01-01", ablaufAm: "2028-01-01" }],
      unfaelle: [{ id: "u1", datum: "2026-12-10", baustelle: "Probebaustelle Süd", status: "offen", ma_name: "GEHEIM" }], auditmappen: [{ id: "a1", von: "2026-01-01", bis: "2026-12-31" }] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["schulung:s1", "audit:a1", "unfall:u1"]);
    expect(von(m, "schulung:s1")).toMatchObject({ zustand: "offen", stunden: 15 });   // 23.12. : aucune Sperre de l'app ne ferme pour une Schulung échue
    expect(JSON.stringify(m)).not.toContain("GEHEIM");
  });
});
