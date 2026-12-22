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
    expect(schwachstellenLauf(w(), { jetzt, bis }).next().value).toEqual({ fertig: 0, von: 3 })   /* le remplaçant est trouvé ; son propre Ausfall reste à essayer */;
  });
  it("grande semaine : une étape ne bloque pas l'écran", () => {
    const g = grosseWoche(), l = schwachstellenLauf(g.w || g.welt || g, { jetzt: min(MO, "00:00"), bis, max: 25, wege: g.wege }); let schlimm = 0, t = performance.now(), n = 0;
    for (let r = l.next(); !r.done; r = l.next()) { const u = performance.now(); if (n) schlimm = Math.max(schlimm, u - t); t = u; n = r.value.fertig; }
    expect(n).toBeGreaterThanOrEqual(24); expect(schlimm).toBeLessThan(1500);
    console.info(`schwach: Schritt höchstens ${Math.round(schlimm)} ms`);
  }, 60000);
});

// Les épreuves de l'audit du Chef (22.12, §6) : AU-6.1 et AU-6.5.
describe("épreuve AU-6.1 : trois nuits, sans déplacer un poste confirmé, avec un plafond ; puis un conducteur en moins", () => {
  const N = ["2026-12-22", "2026-12-23", "2026-12-24"], wo = (i) => `N${i}`;
  const nacht = (i) => schicht(wo(i), N[i], "22:00", "06:00", { SI: 1 }, { fahrzeug: {}, baustelle: "Strecke" });
  // f fährt und hält N0 bis N2 ; g ist frei, ohne Führerschein ; k fährt auch, steht aber auf K (bestätigt, dieselben Nächte)
  const K = [0, 1, 2].map((i) => schicht(`K${i}`, N[i], "22:00", "06:00", { SI: 1 }, { baustelle: "Bahnhof" }));
  const w = () => welt([0, 1, 2].map(nacht).concat(K), [person("f", ["SI"]), person("g", ["SI"]), person("k", ["SI"])],
    Object.fromEntries([0, 1, 2].flatMap((i) => [[wo(i), [["f", "SI"]]], [`K${i}`, [["k", "SI"]]]])),
    { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "f")], quellen: {} } });
  const ziel = [0, 1, 2].map(wo), schein = { f: "gueltig", g: "ungueltig", k: "gueltig" }, bestaetigt = K.map((e) => e.engagementId);
  it("mit Fahrer hält das Ziel schon", () => {
    expect(wasMuessteSein(w(), {}, { ziel, jetzt, fuehrerscheine: schein, bestaetigt })).toMatchObject({ erreichbar: "schon", lockerung: [], grenzen: [] });
  });
  it("sans conducteur : la condition impossible est nommée, rien de confirmé ne bouge, et le plus petit assouplissement est dit et rejoué", () => {
    const r = wasMuessteSein(w(), { ohneFuehrerschein: ["f"] }, { ziel, jetzt, fuehrerscheine: schein, bestaetigt, personenMax: 0 });
    expect(r.erreichbar).toBe("nicht"); expect(r.minuten).toMatchObject({ offen: 1350, mitUns: 0 });
    expect(r.option).toBe(null);
    expect(r.grenzen).toEqual([{ code: "PERSONEN", erlaubt: 0, noetig: 1 }]);
    expect(r.lockerung.map((x) => [x.code, x.minuten])).toEqual([["PERSONEN", 1350], ["UMPLANEN", 450]]);
    // sans plafond : ce qu'il faut, avec le permis
    const o = wasMuessteSein(w(), { ohneFuehrerschein: ["f"] }, { ziel, jetzt, fuehrerscheine: schein, bestaetigt });
    expect(o.erreichbar).toBe("mit_zusatz"); expect(o.fehlt[0].text).toMatch(/mit gültigem Führerschein/); expect(o.fehlt).toEqual([expect.objectContaining({ anzahl: 1, engagementIds: ziel })]);   // une personne, reposée entre deux nuits, les tient toutes
  });
  it("une Schicht confirmée qui aiderait est nommée comme assouplissement, jamais jouée", () => {
    // sur K, g peut remplacer k (sans voiture) ; k conduit alors N0
    const r = wasMuessteSein(w(), { ohneFuehrerschein: ["f"] }, { ziel: ["N0"], jetzt, fuehrerscheine: schein, bestaetigt, personenMax: 0 });
    expect(r.lockerung.find((x) => x.code === "UMPLANEN")).toMatchObject({ engagementId: "K0", minuten: 450, text: expect.stringMatching(/neu zusagen/) });
    // la même Schicht non confirmée : la solution est trouvée, sans personne de l'extérieur
    const frei = wasMuessteSein(w(), { ohneFuehrerschein: ["f"] }, { ziel: ["N0"], jetzt, fuehrerscheine: schein, bestaetigt: ["K1", "K2"], beweglich: ["K0"], personenMax: 0 });
    expect(frei.erreichbar).toBe("mit_uns"); expect(frei.schritte.map((x) => x.engagementId).sort()).toEqual(["K0", "N0"]);
  });
  it("le plafond de lits : ce qui coûte trop n'est pas proposé, et le plafond qui suffirait est dit", () => {
    const e = [0, 1].map((i) => schicht(`L${i}`, N[i], "08:00", "16:00", { SI: 1 }, { baustelle: "Fern", bett: { naechte: [N[i]] } }));
    const x = welt(e, [person("a", ["SI"]), person("b", ["SI"]), person("c", ["SI"])], { L0: [["a", "SI"]], L1: [["a", "SI"]] }, { betten: { unterkuenfte: [], quellen: {} } });
    const r = wasMuessteSein(x, { ohnePersonen: ["a"] }, { ziel: ["L0", "L1"], jetzt, bettenMax: 1, personenMax: 0 });
    expect(r.minuten).toMatchObject({ offen: 900, mitUns: 450 });
    expect(r.grenzen).toContainEqual({ code: "BETTEN", erlaubt: 1, noetig: 2 });
    expect(r.lockerung.find((y) => y.code === "BETTEN")).toMatchObject({ minuten: 450, text: "2 statt 1 zusätzliche Bettnächte erlauben" });
  });
});
describe("épreuve AU-6.5 : retirer une personne, un véhicule, un logement", () => {
  const GUT = min("2027-03-31", "24:00");
  const e = () => schicht("A", DI, "06:00", "14:00", { SI: 1 }, { fahrzeug: {}, bett: { naechte: [DI] }, baustelle: "Süd" });
  const w = () => welt([e()], [person("p", ["SI"]), person("q", ["SI"]), person("r", ["SI"])].map((x) => (x.id === "q" ? { ...x, eigenschaften: { ...x.eigenschaften, funktionen: { SI: { gueltig: [{ von: 0, bis: GUT }] } } } } : x)), { A: [["p", "SI"]] },
    { fahrzeug: { fahrzeuge: [auto("F1"), auto("F2")], belegt: [zugeordnet("F1", "p")], quellen: {} },
      betten: { unterkuenfte: [{ id: "H1", name: "Haus 1", baustelle: "Süd", status: "Aktiv", plaetze: 2, belegungen: [{ id: "b1", maId: "p", bett: "B1", von: DI, bis: MI }] }, { id: "H2", name: "Haus 2", baustelle: "Süd", status: "Aktiv", plaetze: 1, belegungen: [] }], quellen: {} } });
  const opt = { jetzt, bis, fuehrerscheine: { p: "gueltig", q: "gueltig", r: "gueltig" }, wege: wegliste({ Süd: { p: 10, q: 40, r: 70 } }) };
  const r = schwachstellen(w(), opt), alle = [...r.punkte, ...r.gedeckt], je = (a) => alle.find((x) => x.art === a);
  it("personne : minutes couvertes, vrai remplaçant et sa validité, dernier départ, repli", () => {
    expect(je("person")).toMatchObject({ id: "p", minutenGedeckt: 450, minutenVerloren: 0, letzteAbfahrt: min(DI, "05:20"), fahrtNichtGelesen: false });
    expect(je("person").ersatz[0]).toEqual({ art: "person", id: "q", funktion: "SI", gueltigBis: GUT, engagementId: "A" });
    expect(je("person").rueckfall).toMatchObject({ minutenVerloren: 0, text: "Auch dafür gibt es einen zweiten Ersatz." });
  });
  it("véhicule : l'autre véhicule est nommé, et sans lui tout est perdu", () => {
    expect(je("fahrzeug")).toMatchObject({ id: "F1", minutenGedeckt: 450 });
    expect(je("fahrzeug").ersatz).toContainEqual({ art: "fahrzeug", id: "F2", gueltigBis: null, engagementId: "A" });
    expect(je("fahrzeug").rueckfall).toMatchObject({ minutenVerloren: 450, text: "Fällt auch der Ersatz aus, gehen 7,5 Std. verloren." });
  });
  it("logement : les heures tiennent, le lit reste à trouver", () => {
    expect(je("haus")).toMatchObject({ id: "H1", minutenGedeckt: 450, minutenVerloren: 0, minutenBedingt: 450 });
  });
});
