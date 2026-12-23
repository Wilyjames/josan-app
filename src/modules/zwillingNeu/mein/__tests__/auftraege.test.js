import { describe, it, expect, vi } from "vitest";
import { auftraegeGruppieren, getanHeute, gruppeAusfuehren, LESE_GRENZE } from "../auftraege.js";
const f = () => {}, G = { rueck: { text: "Aufgabe anlegen", ausfuehren: f, rueckgaengig: f }, fest: { text: "Unterlage anfordern", ausfuehren: f } }, von = (id) => G[id] || null;
const A = (id, geste, status, mehr = {}) => ({ id, geste, status, ...mehr });

describe("Aufträge des Zwillings, nach Thema (Z1)", () => {
  it("331 ouverts, 200 lus : le nombre est un minimum, jamais un total", () => {
    const l = Array.from({ length: LESE_GRENZE }, (_, i) => A(`a${i}`, "rueck", "vorschlag"));
    expect(auftraegeGruppieren(l, von)).toMatchObject({ mindestens: true, gruppen: [{ anzahl: 200 }] });
    expect(auftraegeGruppieren(l.slice(1), von).mindestens).toBe(false);
  });
  it("nicht gelesen reste null, vide reste vide", () => {
    expect(auftraegeGruppieren({ fehler: true }, von)).toBeNull(); expect(getanHeute(null, "2026-12-23", von)).toBeNull();
    expect(auftraegeGruppieren([], von)).toEqual({ gruppen: [], mindestens: false });
  });
  it("le même sujet dans deux états fait deux groupes ; ce qui part seul vient d'abord", () => {
    const { gruppen } = auftraegeGruppieren([A("1", "rueck", "vorschlag"), A("2", "rueck", "wartet_ja"), A("3", "rueck", "einspruch_frist", { einspruch_bis: "2026-12-24T08:00:00Z" }), A("4", "rueck", "ausgefuehrt")], von);
    expect(gruppen.map((g) => g.status)).toEqual(["einspruch_frist", "wartet_ja", "vorschlag"]);
  });
  it("geste commun : seulement après Ja et seulement si cela se défait", () => {
    const s = Object.fromEntries(auftraegeGruppieren([A("1", "rueck", "wartet_ja"), A("2", "fest", "wartet_ja"), A("3", "rueck", "vorschlag"), A("4", "fremd", "wartet_ja")], von).gruppen.map((g) => [g.id, g.sammel]));
    expect(s).toEqual({ "wartet_ja:rueck": true, "wartet_ja:fest": false, "vorschlag:rueck": false, "wartet_ja:fremd": false });
  });
  it("aujourd'hui = le jour de Berlin, pas celui d'UTC", () => {
    const l = [A("gestern", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-22T22:30:00Z" }), A("nacht", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-22T23:30:00Z" }), A("frueh", "fest", "ausgefuehrt", { ausgefuehrt_am: "2026-12-23T07:10:00Z" })];
    expect(getanHeute(l, "2026-12-23", von).map((x) => [x.id, x.um, x.rueck])).toEqual([["frueh", "08:10", false], ["nacht", "00:30", true]]);
  });
  it("le geste commun s'arrête au premier échec et le dit", async () => {
    const g = { sammel: true, auftraege: [A("1"), A("2"), A("3")] }, ja = vi.fn(async (a) => ({ lief: a.id !== "2" }));
    expect(await gruppeAusfuehren(g, ja)).toEqual({ fertig: 1, offen: 2, gestoppt: true }); expect(ja).toHaveBeenCalledTimes(2);
    const nie = vi.fn(); await gruppeAusfuehren({ ...g, sammel: false }, nie); expect(nie).not.toHaveBeenCalled();
  });
});
