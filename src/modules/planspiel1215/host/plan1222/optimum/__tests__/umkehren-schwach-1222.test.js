// OPTIMUM M.1 et M.5 — vom Ziel her, et où cela casse : des cas dont la réponse est connue.
import { describe, it, expect } from "vitest";
import { wasMuessteSein } from "../umkehren.js";
import { schwachstellen, schwachstellenLauf } from "../schwach.js";
import { MO, min, person, schicht, auto, welt, zugeordnet, wegliste } from "./_welt.js";
import { grosseWoche } from "./_grosseWoche.js";

const DI = "2026-12-22", MI = "2026-12-23";
const A = () => schicht("A", DI, "06:00", "14:00", { SI: 1, SA: 1 }), B = () => schicht("B", DI, "06:00", "14:00", { SI: 1 });
const jetzt = min(MO, "12:00"), bis = min("2026-12-28", "00:00");

describe("vom Ziel her", () => {
  it("le but tient déjà", () => {
    const r = wasMuessteSein(welt([B()], [person("p", ["SI"])], { B: [["p", "SI"]] }), {}, { ziel: ["B"], jetzt });
    expect(r).toMatchObject({ haelt: true, erreichbar: "schon", schritte: [], fehlt: [], minuten: { ziel: 450, offen: 0 } });
  });
  it("atteignable avec les nôtres : le geste et l'heure au plus tard (début moins le trajet)", () => {
    const w = welt([B()], [person("p", ["SI"]), person("q", ["SI"])], { B: [["p", "SI"]] });
    const r = wasMuessteSein(w, { ohnePersonen: ["p"] }, { ziel: ["B"], jetzt, wege: wegliste({ "Bau B": { q: 45 } }) });
    expect(r).toMatchObject({ erreichbar: "mit_uns", minuten: { offen: 450, mitUns: 450, mitZusatz: 0 }, fehlt: [] });
    expect(r.schritte).toEqual([expect.objectContaining({ engagementId: "B", bis: min(DI, "05:15"), sicher: true, text: "Ersatz einteilen (SI)" })]);
  });
  it("il manque quelqu'un : la plus petite chose qui suffit, et rien de plus", () => {
    const w = welt([A()], [person("p", ["SI"]), person("s", ["SA"])], { A: [["p", "SI"], ["s", "SA"]] });
    const r = wasMuessteSein(w, { ohnePersonen: ["p"] }, { ziel: ["A"], jetzt });
    expect(r.erreichbar).toBe("mit_zusatz");
    expect(r.fehlt).toEqual([expect.objectContaining({ code: "PERSON", funktion: "SI", anzahl: 1, engagementIds: ["A"] })]);
    expect(r.minuten).toMatchObject({ mitUns: 0, mitZusatz: 900 });
  });
  it("deux Schichten, un seul remplaçant : UNE personne manque, pas deux", () => {
    const w = welt([schicht("A", DI, "06:00", "14:00", { SI: 1 }), B()], [person("p", ["SI"]), person("p2", ["SI"]), person("q", ["SI"])], { A: [["p", "SI"]], B: [["p2", "SI"]] });
    const r = wasMuessteSein(w, { ohnePersonen: ["p", "p2"] }, { ziel: ["A", "B"], jetzt });
    expect(r.fehlt.reduce((n, x) => n + x.anzahl, 0)).toBe(1);
    expect(r.minuten).toMatchObject({ offen: 900, mitUns: 450, mitZusatz: 450 });
  });
  it("le véhicule en panne, aucun autre : c'est un véhicule qu'il faut, pas une personne", () => {
    const b = schicht("B", DI, "06:00", "14:00", { SI: 1 }, { fahrzeug: {} });
    const w = welt([b], [person("p", ["SI"])], { B: [["p", "SI"]] }, { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "p")], quellen: {} } });
    expect(wasMuessteSein(w, { ohneFahrzeuge: ["F1"] }, { ziel: ["B"], jetzt, fuehrerscheine: { p: "gueltig" } }).fehlt.map((x) => x.code)).toEqual(["FAHRZEUG"]);
  });
  it("une Schicht passée : rien ne la ramène, et c'est dit", () => {
    const w = welt([schicht("A", MO, "00:00", "06:00", { SI: 1 })], [], { A: [] });
    const r = wasMuessteSein(w, {}, { ziel: ["A"], jetzt });
    expect(r.erreichbar).toBe("nicht"); expect(r.nicht[0].gruende[0].code).toBe("VORBEI"); expect(r.fehlt).toEqual([]);
  });
  it("aucun id inventé ne sort, et le monde reçu n'est pas touché", () => {
    const w = welt([A()], [person("s", ["SA"])], { A: [["s", "SA"]] }), vorher = JSON.stringify(w);
    expect(JSON.stringify(wasMuessteSein(w, {}, { ziel: ["A"], jetzt }))).not.toMatch(/zusatz:/);
    expect(JSON.stringify(w)).toBe(vorher);
  });
});

describe("wo es reißt", () => {
  const w = () => welt([A(), B()], [person("p", ["SI"]), person("s", ["SA"]), person("q", ["SI"]), person("r", ["SI"])], { A: [["p", "SI"], ["s", "SA"]], B: [["q", "SI"]] });
  it("un seul SA : point unique ; les SI ont une réserve", () => {
    const r = schwachstellen(w(), { jetzt, bis });
    expect(r.geprueft).toBe(3);
    expect(r.punkte.map((p) => [p.art, p.id, p.minutenVerloren, p.einzelpunkt])).toEqual([["person", "s", 900, true]]);
    expect(r.baustellen).toEqual([{ baustelle: "Bau A", punkte: 1, minuten: 900 }]);
    expect(r.punkte[0].text).toBe("Fällt diese Person aus, gehen 15 Std. in 1 Schicht verloren.");
  });
  it("une Schicht déjà ouverte n'est mise au compte de personne", () => {
    const x = welt([A(), schicht("C", MI, "06:00", "14:00", { SA: 1 })], [person("p", ["SI"]), person("r", ["SI"])], { A: [["p", "SI"]], C: [] });
    expect(schwachstellen(x, { jetzt, bis }).punkte).toEqual([]);
  });
  it("réserve encore à confirmer : « knapp », jamais « perdu »", () => {
    const x = welt([B()], [person("p", ["SI"]), person("q", ["SI"], { unsicher: [{ von: 0, bis: 9e10 }] })], { B: [["p", "SI"]] });
    expect(schwachstellen(x, { jetzt, bis }).punkte).toEqual([expect.objectContaining({ id: "p", minutenVerloren: 0, einzelpunkt: false, knapp: true })]);
  });
  it("le seul véhicule est un point unique", () => {
    const b = schicht("B", DI, "06:00", "14:00", { SI: 1 }, { fahrzeug: {} });
    const x = welt([b], [person("p", ["SI"], { fuehrerschein: "gueltig" }), person("q", ["SI"], { fuehrerschein: "gueltig" })], { B: [["p", "SI"]] }, { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "p")], quellen: {} } });
    expect(schwachstellen(x, { jetzt, bis }).punkte.filter((p) => p.einzelpunkt).map((p) => p.id)).toEqual(["F1"]);
  });
  it("vide, borné, interrompu : toujours dit", () => {
    expect(schwachstellen(welt([], [], {}), { jetzt, bis }).satz).toMatch(/nichts zu prüfen/);
    expect(schwachstellen(w(), { jetzt, bis, max: 1 })).toMatchObject({ geprueft: 1, vollstaendig: false });
    expect(() => schwachstellen(w(), {})).toThrow(/fehlen/);
    expect(schwachstellenLauf(w(), { jetzt, bis }).next().value).toEqual({ fertig: 1, von: 3, punkte: expect.any(Array) });
  });
  it("grande semaine : une étape ne bloque pas l'écran", () => {
    const g = grosseWoche(), l = schwachstellenLauf(g.w || g.welt || g, { jetzt: min(MO, "00:00"), bis, max: 25, wege: g.wege }); let schlimm = 0, t = performance.now(), n = 0;
    for (let r = l.next(); !r.done; r = l.next()) { const u = performance.now(); if (n) schlimm = Math.max(schlimm, u - t); t = u; n += 1; }
    expect(n).toBe(25); expect(schlimm).toBeLessThan(1500);
    console.info(`schwach: Schritt höchstens ${Math.round(schlimm)} ms`);
  }, 60000);
});
