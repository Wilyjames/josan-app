// OPTIMUM P3 — ce qui passe au rouge aujourd'hui, à quelle heure, et le geste qui l'évite.
import { describe, it, expect } from "vitest";
import { heuteRot } from "../heute.js";
import { optionAnwenden } from "../kombination.js";
import { MO, min, person, schicht, auto, welt, zugeordnet, wegliste } from "./_welt.js";
import { grosseWoche } from "./_grosseWoche.js";

const f = (iso, uhr) => ({ gueltig: [{ von: 0, bis: min(iso, uhr) }] });
const P = (r, art) => r.punkte.filter((p) => p.art === art);
const A = schicht("A", MO, "06:00", "14:00", { SI: 1, SA: 1 });
const B = schicht("B", MO, "14:00", "22:00", { SI: 1 });
const M = schicht("M", "2026-12-22", "06:00", "14:00", { SI: 1 });
const leute = [person("krank", ["SI"]), person("sa", ["SA"]), person("spaet", ["SI"]), person("frei", ["SI"]), person("morgen", ["SI"])];
const w = welt([A, B, M], leute, { A: [["krank", "SI"], ["sa", "SA"]], B: [["spaet", "SI"]], M: [["morgen", "SI"]] });
const opt = { jetzt: min(MO, "05:00"), bestaetigungen: [], fristen: [], wege: wegliste({ "Bau A": { frei: 25, spaet: 10, morgen: 40 } }) };

describe("lundi, 05:00 : le Sipo de 06:00 est malade", () => {
  const stoerung = { ohnePersonen: ["krank"] };
  const r = heuteRot(w, { ...opt, stoerung });
  it("un seul point : la Schicht A, rouge à 06:00, agir avant 05:35 (25 minutes de route)", () => {
    expect(r.punkte.map((p) => p.id)).toEqual(["SCHICHT|A"]);
    expect(r.punkte[0]).toMatchObject({ rotUm: min(MO, "06:00"), rotText: "06:00 Uhr", schonRot: false, handelnBis: min(MO, "05:35"), handelnText: "bis 05:35 Uhr", minuten: 900, personIds: ["frei"] });
    expect(r.punkte[0].geste).toMatchObject({ code: "KOMBINATION", option: 1, rolle: "einsatzleiter" });
    expect(r.punkte[0].text).toBe("Es fehlt: SI. Ohne Handeln gehen ab 06:00 Uhr 15 Std. verloren.");
    expect(r).toMatchObject({ gruen: 1, summe: { punkte: 1, schonRot: 0, minuten: 900, rettbar: 900 }, nichtGelesen: [] });
  });
  it("le geste fait : plus rien de rouge", () => {
    const danach = heuteRot(optionAnwenden(w, stoerung, r.plan.optionen[0]), opt);
    expect(danach.punkte).toEqual([]); expect(danach.gruen).toBe(2); expect(danach.plan).toBeNull();
  });
  it("la Schicht de demain n'est pas un point d'aujourd'hui", () => {
    expect(heuteRot(w, { ...opt, stoerung: { ohnePersonen: ["morgen"] } }).punkte).toEqual([]);
  });
  it("à 09:00 sans rien faire : déjà rouge, seules les heures qui restent comptent", () => {
    const x = heuteRot(w, { ...opt, stoerung, jetzt: min(MO, "09:00") }).punkte[0];
    expect(x).toMatchObject({ schonRot: true, handelnText: "sofort", minuten: 600 });
    expect(x.geste.text).toContain("Beginn dann um 09:25 Uhr");
  });
  it("personne dans la maison : le dit, et demande une décision", () => {
    const x = heuteRot(w, { ...opt, stoerung: { ohnePersonen: ["krank", "frei", "morgen", "spaet"] } });
    expect(P(x, "SCHICHT").map((p) => p.geste.code)).toEqual(["OHNE_LOESUNG", "OHNE_LOESUNG"]);
    expect(x.summe.minuten).toBe(900 + 450);
  });
  it("une réponse « nein » ce matin vaut une absence ; une réponse qui manque se rappelle", () => {
    const x = heuteRot(w, { ...opt, bestaetigungen: [{ engagementId: "A", personId: "krank", stand: "nein" }, { engagementId: "B", personId: "spaet", stand: "offen", bis: min(MO, "10:00") }] });
    expect(x.punkte.map((p) => [p.id, p.rotText])).toEqual([["SCHICHT|A", "06:00 Uhr"], ["BESTAETIGUNG|B", "10:00 Uhr"]]);
    expect(x.summe.minuten).toBe(900 + 450);
  });
});

describe("les autres rouges du jour", () => {
  it("TÜV du véhicule de l'équipe : la Schicht tombe, un autre véhicule la sauve", () => {
    const F = schicht("F", MO, "06:00", "14:00", { SI: 1 }, { fahrzeug: {} });
    const x = heuteRot(welt([F], [person("s", ["SI"], { fuehrerschein: "gueltig" })], { F: [["s", "SI"]] }, { fahrzeug: { fahrzeuge: [auto("V1", { sperre: "TÜV abgelaufen" }), auto("V2")], belegt: [zugeordnet("V1", "s")], quellen: {} } }), opt);
    expect(x.punkte[0]).toMatchObject({ id: "SCHICHT|F", minuten: 450, gruende: [{ code: "FAHRZEUG_OFFEN" }], geste: { text: "freies Fahrzeug zuordnen" } });
  });
  it("cette nuit, une personne sans lit : rouge à 18:00", () => {
    const H = schicht("H", MO, "06:00", "14:00", { SI: 2 }, { bett: { naechte: [MO] } });
    const haus = (plaetze) => ({ betten: { unterkuenfte: [{ id: "H1", baustelle: "Bau H", plaetze, belegungen: [{ maId: "s", bett: "B1", von: MO, bis: MO }] }], quellen: {} } });
    const x = (n) => P(heuteRot(welt([H], [person("s", ["SI"]), person("t", ["SI"])], { H: [["s", "SI"], ["t", "SI"]] }, haus(n)), opt), "BETT")[0];
    expect(x(1)).toMatchObject({ rotText: "18:00 Uhr", personIds: ["t"], geste: { code: "BETT_SUCHEN" }, minuten: 0 });
    expect(x(2).geste.code).toBe("BETT_BELEGEN");
  });
  it("un Nachweis finit aujourd'hui à 12:00 : point seulement s'il sert encore après", () => {
    const N = schicht("N", MO, "06:00", "14:00", { SI: 1 }), D = schicht("D", "2026-12-22", "14:00", "22:00", { SI: 1 });
    const wer = person("s", ["SI"]); wer.eigenschaften.funktionen.SI = f(MO, "12:00");
    expect(P(heuteRot(welt([D], [wer], { D: [["s", "SI"]] }), opt), "NACHWEIS")[0]).toMatchObject({ rotText: "12:00 Uhr", engagementIds: ["D"], minuten: 450 });
    expect(P(heuteRot(welt([D], [wer], {}), opt), "NACHWEIS")).toEqual([]);
    // 23.12. (ohne Sperre kein Blockieren) : après l'échéance la porte reste ouverte (`offen`) → pas de rouge
    const offen = { ...wer, eigenschaften: { ...wer.eigenschaften, funktionen: { SI: { ...wer.eigenschaften.funktionen.SI, offen: [D.segment] } } } };
    expect(P(heuteRot(welt([D], [offen], { D: [["s", "SI"]] }), opt), "NACHWEIS")).toEqual([]);
    expect(P(heuteRot(welt([N], [wer], { N: [["s", "SI"]] }), opt), "SCHICHT")).toHaveLength(1);   // le titre ne couvre pas toute la Schicht
  });
  it("échéances : aujourd'hui, dépassée ; pas demain ni faite ; l'ordre est celui de l'urgence", () => {
    const x = heuteRot(w, { ...opt, fristen: [{ id: "f1", was: "Leistungsnachweis", faellig: min(MO, "12:00"), geste: "Nachweis senden", rolle: "lnb" }, { id: "f2", was: "Rechnung", faellig: min("2026-12-20", "12:00") }, { id: "f3", was: "x", faellig: min("2026-12-22", "12:00") }, { id: "f4", was: "x", faellig: min(MO, "12:00"), erledigt: true }] });
    expect(x.punkte.map((p) => [p.id, p.titel, p.rotText])).toEqual([["FRIST|f2", "Frist überschritten", "20.12.2026, 12:00 Uhr"], ["FRIST|f1", "Frist läuft heute ab", "12:00 Uhr"]]);
  });
});

describe("honnêteté", () => {
  it("les sources non lues sont nommées ; sans heure, une erreur claire", () => {
    expect(heuteRot(w, { jetzt: opt.jetzt }).nichtGelesen).toEqual(["Bestätigungen", "Fristen"]);
    expect(() => heuteRot(w, {})).toThrow(/jetzt/);
    expect(heuteRot({}, opt)).toMatchObject({ punkte: [], gruen: 0, summe: { minuten: 0 } });
  });
  it("Fahrzeit non lue : dit dans le geste", () => {
    expect(heuteRot(w, { ...opt, wege: null, stoerung: { ohnePersonen: ["krank"] } }).punkte[0].geste.text).toContain("Fahrzeit nicht gelesen");
  });
  it("420 Schichten : le jour en moins de 4 secondes", () => {
    const g = grosseWoche(), t = performance.now();
    const x = heuteRot(g.w, { jetzt: min(MO, "04:00"), wege: g.wege, stoerung: { ohnePersonen: ["p000", "p001", "p002"] } });
    const ms = performance.now() - t;
    if (process.env.OPTIMUM_MESSEN) process.stderr.write(`HEUTE ${Math.round(ms)} ms, ${x.punkte.length} Punkte, ${JSON.stringify(x.plan && x.plan.suche)}\n`);
    expect(x.punkte.length).toBeGreaterThan(0); expect(ms).toBeLessThan(4000);
  }, 30000);
});
