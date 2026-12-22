// OPTIMUM P1 — des cas construits à la main dont la meilleure réponse est connue.
import { describe, it, expect } from "vitest";
import { besteKombination, optionAnwenden, arbeitsMinuten, REGELN } from "../kombination.js";
import { gesamtPruefen } from "../../../../../v2/szenario/gesamt.js";
import { arbzgArbeitsMinuten } from "../../../../../../lib/arbzg.js";
import { WOCHE_MAX_MINUTEN } from "../../../../../../lib/planung/wochenVorschlag.js";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../../../../../unterkunft/entscheidung.js";
import { MO, min, person, schicht, auto, welt, zugeordnet, wegliste } from "./_welt.js";

const wer = (o, eid, funktion) => o.wahl.find((x) => x.engagementId === eid).besetzung.filter((b) => b.funktion === funktion).map((b) => b.personId);
const kand = (r, id, eid = "A") => r.kandidaten.find((k) => k.personId === id && k.engagementId === eid);

describe("les règles viennent de la maison", () => {
  it("60 Std., 180 Min., 400 km et la pause légale sont ceux de l'app", () => {
    expect(REGELN.wocheMaxMinuten).toBe(WOCHE_MAX_MINUTEN);
    expect(REGELN.pendelnMaxMinuten).toBe(ENTSCHEIDUNG_PARAMETER_STANDARD.kandidatAbMinuten);
    expect(REGELN.pendelnMaxKm).toBe(ENTSCHEIDUNG_PARAMETER_STANDARD.kandidatAbKm);
    for (let m = 0; m <= 900; m += 5) expect(arbeitsMinuten(m)).toBe(arbzgArbeitsMinuten(m));
  });
});

describe("lundi 05:40 : un Sipo est malade", () => {
  const A = schicht("A", MO, "06:00", "14:00", { SI: 1, SA: 1 });
  const B = schicht("B", MO, "08:00", "16:00", { SI: 1 });
  const C = schicht("C", "2026-12-20", "20:00", "04:00", { SI: 1 });
  const personen = [person("krank", ["SI"]), person("sa", ["SA"]), person("nah", ["SI"]), person("fern", ["SI"]), person("woanders", ["SI"]), person("muede", ["SI"]), person("ohneschein", ["SA"]),
    person("nein", ["SI"], { nein: [{ von: min(MO, "00:00"), bis: min("2026-12-22", "00:00") }] }), person("urlaub", ["SI"], { sperren: [{ von: min(MO, "00:00"), bis: min("2026-12-22", "00:00") }] })];
  const w = welt([A, B, C], personen, { A: [["krank", "SI"], ["sa", "SA"]], B: [["woanders", "SI"]], C: [["muede", "SI"]] });
  const wege = wegliste({ "Bau A": { nah: 15, fern: 80 } });
  const r = besteKombination(w, { ohnePersonen: ["krank"] }, { jetzt: min(MO, "05:40"), wege });

  it("sans geste : les 16 heures de l'équipe entière sont perdues", () => {
    expect(r.vorher).toMatchObject({ minutenGefordert: 900, minutenVerloren: 900, engagementIds: ["A"] });
    expect(r.betroffen[0].ursachen.map((u) => u.code)).toEqual(["AUSFALL"]);
  });
  it("le proche gagne : il est là à 05:55, tout est sauvé, l'équipe est verte", () => {
    const o = r.optionen[0];
    expect(wer(o, "A", "SI")).toEqual(["nah"]);
    expect(o.minuten).toEqual({ entsperrt: 900, sicher: 900, bedingt: 0, verloren: 0 });
    expect(o.wahl[0].zustand).toBe("bereit");
    expect(o.wahl[0].besetzung.find((b) => b.neu).fahrt.text).toContain("frühestens 05:55 Uhr da");
  });
  it("celui qui vient de loin arrive à 07:00 : une heure perdue pour DEUX personnes", () => {
    const o = r.optionen[1];
    expect(wer(o, "A", "SI")).toEqual(["fern"]);
    expect(o.minuten).toMatchObject({ entsperrt: 780, verloren: 120 });
    expect(o.nebenwirkungen.find((n) => n.art === "SPAETER_BEGINN").minuten).toBe(60);
    expect(r.optionen).toHaveLength(2);
  });
  it("chaque écarté dit pourquoi", () => {
    expect(kand(r, "nah")).toMatchObject({ stand: "gewaehlt", optionen: [1] });
    expect(kand(r, "fern").gruende[0].text).toMatch(/käme später an/);
    expect(kand(r, "woanders").gruende[0].code).toBe("ANDERWEITIG_EINGEPLANT");
    expect(kand(r, "muede").gruende[0].code).toBe("RUHE");
    expect(kand(r, "ohneschein").gruende[0].code).toBe("FUNKTION_FEHLT");
    expect(kand(r, "nein").gruende[0].code).toBe("NICHT_VERFUEGBAR");
    expect(kand(r, "urlaub").gruende[0].code).toBe("GESPERRT");
    for (const k of r.kandidaten) expect(k.gruende.length, k.personId).toBeGreaterThan(0);
  });
  it("aucun nom, aucun id dans les textes ; le monde reçu n'a pas bougé", () => {
    const texte = []; const lauf = (x) => { if (Array.isArray(x)) x.forEach(lauf); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { if (k === "text") texte.push(v); else lauf(v); } };
    lauf(r);
    expect(texte.length).toBeGreaterThan(10);
    for (const t of texte) for (const id of personen.map((p) => p.id).filter((x) => x !== "nein" && x !== "sa")) expect(t).not.toContain(id);
    expect(w.personal.zuteilungen).toHaveLength(4);
  });
  it("l'option rejouée dans le juge commun est verte, et les autres Schichten n'ont pas bougé", () => {
    const g = gesamtPruefen(optionAnwenden(w, { ohnePersonen: ["krank"] }, r.optionen[0]));
    expect(g.jeEngagement.map((x) => x.zustand)).toEqual(["bereit", "bereit", "bereit"]);
    expect(g.zuteilungen.find((z) => z.engagementId === "B").ressourceId).toBe("woanders");
  });
});

describe("effets croisés", () => {
  it("le glouton se trompe : la personne polyvalente va là où elle manque", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1 }), B = schicht("B", MO, "06:00", "14:00", { SA: 1, R: 1 });
    const w = welt([A, B], [person("x1", ["SI"]), person("x2", ["SA"]), person("r", ["R"]), person("poly", ["SI", "SA"]), person("si", ["SI"])], { A: [["x1", "SI"]], B: [["x2", "SA"], ["r", "R"]] });
    const o = besteKombination(w, { ohnePersonen: ["x1", "x2"] }, {}).optionen[0];
    expect([wer(o, "A", "SI"), wer(o, "B", "SA")]).toEqual([["si"], ["poly"]]);
    expect(o.minuten.verloren).toBe(0);
  });
  it("une seule personne pour deux Schichten : la plus lourde de la chaîne, même si l'autre vient d'abord", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1 }), B = schicht("B", MO, "06:00", "14:00", { SI: 1, R: 2 });
    const w = welt([A, B], [person("x1", ["SI"]), person("x2", ["SI"]), person("r1", ["R"]), person("r2", ["R"]), person("einzig", ["SI"])], { A: [["x1", "SI"]], B: [["x2", "SI"], ["r1", "R"], ["r2", "R"]] });
    const r = besteKombination(w, { ohnePersonen: ["x1", "x2"] }, {});
    expect(wer(r.optionen[0], "B", "SI")).toEqual(["einzig"]);
    expect(r.optionen[0].minuten).toMatchObject({ entsperrt: 1350, verloren: 450 });
    expect(r.kandidaten.find((k) => k.engagementId === "A" && k.personId === "einzig").stand).toBe("gewaehlt");
  });
  it("sans permis, le remplaçant le plus proche ne sert à rien : toute l'équipe resterait à pied", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1, SA: 1 }, { fahrzeug: {} });
    const w = welt([A], [person("x", ["SI"], { fuehrerschein: "gueltig" }), person("sa", ["SA"], { fuehrerschein: "ungueltig" }), person("nah", ["SI"], { fuehrerschein: "ungueltig" }), person("fern", ["SI"], { fuehrerschein: "gueltig" })],
      { A: [["x", "SI"], ["sa", "SA"]] }, { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "x")], quellen: {} } });
    const r = besteKombination(w, { ohnePersonen: ["x"] }, { wege: wegliste({ "Bau A": { nah: 5, fern: 60 } }) });
    expect(r.optionen).toHaveLength(1);
    expect(wer(r.optionen[0], "A", "SI")).toEqual(["fern"]);
    expect(r.optionen[0].wahl[0].fahrzeug).toMatchObject({ fahrzeugId: "F1", fahrerId: "fern", art: "uebergabe", sicher: true });
    expect(r.optionen[0].wahl[0].zustand).toBe("bereit");
    expect(kand(r, "nah").gruende[0].text).toMatch(/Fahrer, Fahrzeug/);
  });
  it("un lit libre : celui qui a déjà son lit passe devant celui qui habite tout aussi loin", () => {
    const naechte = [MO];
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1 }, { bett: { naechte } });
    const haus = { id: "H1", baustelle: "Bau A", plaetze: 2, belegungen: [{ id: "b1", maId: "fremd", bett: "B1", von: MO, bis: MO }, { id: "b2", maId: "mitbett", bett: "B2", von: MO, bis: MO }] };
    const w = welt([A], [person("x", ["SI"]), person("mitbett", ["SI"]), person("aaa", ["SI"])], { A: [["x", "SI"]] }, { betten: { unterkuenfte: [haus], quellen: {} } });
    const r = besteKombination(w, { ohnePersonen: ["x"] }, { wege: wegliste({ "Bau A": { mitbett: 300, aaa: 200 } }) });
    expect(wer(r.optionen[0], "A", "SI")).toEqual(["mitbett"]);
    expect(r.optionen[0].wahl[0].zustand).toBe("bereit");
    expect(r.optionen[1].wahl[0].besetzung[0].unterkunft.art).toBe("suchen");
    expect(r.optionen[1].nebenwirkungen.map((n) => n.art)).toEqual(expect.arrayContaining(["UNTERKUNFT_SUCHEN", "WEITE_ANREISE"]));
    expect(r.optionen[1].wahl[0].zustand).toBe("zu_bestaetigen");
  });
  it("60 Std. par semaine : la même personne ne prend pas une sixième Schicht de dix heures nettes de trop", () => {
    const tage = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26"];
    const voll = tage.map((t, i) => schicht(`V${i}`, t, "06:00", "17:00", { SI: 1 }));   // 6 × 10 Std. nettes = 60
    const A = schicht("A", "2026-12-27", "06:00", "14:00", { SI: 1 });
    const w = welt([...voll, A], [person("x", ["SI"]), person("viel", ["SI"])], { ...Object.fromEntries(voll.map((v) => [v.engagementId, [["viel", "SI"]]])), A: [["x", "SI"]] });
    const r = besteKombination(w, { ohnePersonen: ["x"] }, {});
    expect(r.optionen).toEqual([]);
    expect(kand(r, "viel").gruende[0].code).toBe("WOCHE");
    expect(r.offen[0]).toMatchObject({ engagementId: "A", minuten: 450 });
    expect(r.offen[0].gruende[0].text).toMatch(/niemand zulässig.*60 Std/);
  });
  it("la limite de la semaine vaut aussi pour la somme des choix de l'option", () => {
    const tage = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"];
    const voll = tage.map((t, i) => schicht(`V${i}`, t, "06:00", "17:00", { SI: 1 }));
    const A = schicht("A", "2026-12-26", "06:00", "14:00", { SI: 1 }), B = schicht("B", "2026-12-27", "06:00", "14:00", { SI: 1 });
    const w = welt([...voll, A, B], [person("x", ["SI"]), person("viel", ["SI"])], { ...Object.fromEntries(voll.map((v) => [v.engagementId, [["viel", "SI"]]])), A: [["x", "SI"]], B: [["x", "SI"]] });
    const o = besteKombination(w, { ohnePersonen: ["x"] }, {}).optionen[0];
    expect(o.minuten).toMatchObject({ entsperrt: 450, verloren: 450 });
    expect(o.nebenwirkungen.find((n) => n.art === "WOCHE_VOLL").text).toContain("57,5 Std.");
  });
  it("Doppelfunktion : un remplaçant qui a les deux titres tient les deux postes", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SA: 1, BAE: 1 });
    const w = welt([A], [person("x", ["SA", "BAE"]), person("beide", ["SA", "BAE"]), person("nursa", ["SA"])], { A: [["x", "SA"], ["x", "BAE", true]] });
    const r = besteKombination(w, { ohnePersonen: ["x"] }, {});
    expect(r.optionen[0].wahl[0].besetzung.map((b) => b.personId)).toEqual(["beide", "beide"]);
    expect(r.optionen[0].wahl[0].zustand).toBe("bereit");
  });
  it("la Schicht confirmée ne bouge pas ; la même, non confirmée, se réarrange et sauve l'autre", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1, R: 1 }), B = schicht("B", MO, "06:00", "14:00", { SA: 1 });
    const w = welt([A, B], [person("x", ["SI"]), person("r", ["R"]), person("poly", ["SI", "SA"]), person("sa", ["SA"])], { A: [["x", "SI"], ["r", "R"]], B: [["poly", "SA"]] });
    const fest = besteKombination(w, { ohnePersonen: ["x"] }, {});
    expect(fest.optionen).toEqual([]);
    expect(kand(fest, "poly").gruende[0].code).toBe("ANDERWEITIG_EINGEPLANT");
    const o = besteKombination(w, { ohnePersonen: ["x"] }, { beweglich: ["B"] }).optionen[0];
    expect([wer(o, "A", "SI"), wer(o, "B", "SA")]).toEqual([["poly"], ["sa"]]);
    expect(o.minuten).toMatchObject({ entsperrt: 900, verloren: 0 });
    expect(o.nebenwirkungen.map((n) => n.art)).toContain("UMPLANUNG");
  });
  it("jamais une Schicht tenue sacrifiée pour une autre, même plus lourde", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1, R: 1 }), B = schicht("B", MO, "06:00", "14:00", { SA: 1 });
    const w = welt([A, B], [person("x", ["SI"]), person("r", ["R"]), person("poly", ["SI", "SA"])], { A: [["x", "SI"], ["r", "R"]], B: [["poly", "SA"]] });
    expect(besteKombination(w, { ohnePersonen: ["x"] }, { beweglich: ["B"] }).optionen).toEqual([]);
  });
  it("dit qu'une autre Schicht ouverte perd sa dernière personne possible", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1 }), B = schicht("B", MO, "06:00", "14:00", { SI: 1 });
    const w = welt([A, B], [person("x", ["SI"]), person("einzig", ["SI"])], { A: [["x", "SI"]] });
    const n = besteKombination(w, { ohnePersonen: ["x"] }, {}).optionen[0].nebenwirkungen.find((y) => y.art === "FEHLT_ANDERSWO");
    expect(n).toMatchObject({ engagementIds: ["B"], minuten: 450 });
  });
  it("matériel absent : la Schicht ne se débloque pas avec un remplaçant, et le dit", () => {
    const A = schicht("A", MO, "06:00", "14:00", { SI: 1 }, { material: [{ name: "Funkgerät", menge: 2, artikelId: "m1" }] });
    const w = welt([A], [person("x", ["SI"]), person("y", ["SI"])], { A: [["x", "SI"]] }, { material: { artikel: [{ id: "m1", typ: "artikel", name: "Funkgerät", verfuegbar: 0, eigenschaften: { bestand: 0, name: "Funkgerät" } }], reservierungen: [], quellen: {} } });
    const g = gesamtPruefen(w).jeEngagement[0].domaene.material.zustand;
    const r = besteKombination(w, { ohnePersonen: ["x"] }, {});
    if (g === "nicht_moeglich") { expect(r.optionen).toEqual([]); expect(r.offen[0].gruende[0].code).toBe("MATERIAL_FEHLT"); } else expect(r.optionen[0].wahl[0].zustand).toBe(g);
  });
});

describe("véhicule, conducteur, logement perdus", () => {
  const A = schicht("A", MO, "06:00", "14:00", { SI: 1, SA: 1 }, { fahrzeug: {} });
  const leute = [person("f", ["SI"], { fuehrerschein: "gueltig" }), person("sa", ["SA"])];
  const plan = { A: [["f", "SI"], ["sa", "SA"]] };
  it("panne : un véhicule libre, assez grand, sans Sperre ; les autres disent pourquoi non", () => {
    const w = welt([A], leute, plan, { fahrzeug: { fahrzeuge: [auto("F1"), auto("KLEIN", { sitze: 1 }), auto("TUEV", { sperre: "TÜV abgelaufen" }), auto("WERK", { status: "werkstatt" }), auto("GUT"), auto("FREMD")], belegt: [zugeordnet("F1", "f"), zugeordnet("FREMD", "jemand")], quellen: {} } });
    const r = besteKombination(w, { ohneFahrzeuge: ["F1"] }, {});
    expect(r.vorher.minutenVerloren).toBe(900);
    expect(r.optionen).toHaveLength(1);
    expect(r.optionen[0].wahl[0].fahrzeug).toMatchObject({ fahrzeugId: "GUT", art: "neu" });
    expect(r.optionen[0].wahl[0].zustand).toBe("bereit");
    expect(Object.fromEntries(r.fahrzeuge.map((f) => [f.fahrzeugId, f.gruende[0].code]))).toEqual({ KLEIN: "FZ_PLAETZE", TUEV: "FZ_SPERRE", WERK: "FZ_PANNE", GUT: "FZ_NEU", FREMD: "FZ_BELEGT" });
  });
  it("deux véhicules possibles : deux options", () => {
    const w = welt([A], leute, plan, { fahrzeug: { fahrzeuge: [auto("F1"), auto("G1"), auto("G2")], belegt: [zugeordnet("F1", "f")], quellen: {} } });
    expect(besteKombination(w, { ohneFahrzeuge: ["F1"] }, {}).optionen.map((o) => o.wahl[0].fahrzeug.fahrzeugId)).toEqual(["G1", "G2"]);
  });
  it("trois malades et une panne le même matin : un seul véhicule libre pour deux équipes", () => {
    const B = schicht("B", MO, "06:00", "14:00", { SI: 1, R: 3 }, { fahrzeug: {} });
    const w = welt([A, B], [...leute, person("g", ["SI"], { fuehrerschein: "gueltig" }), person("r1", ["R"]), person("r2", ["R"]), person("r3", ["R"])], { ...plan, B: [["g", "SI"], ["r1", "R"], ["r2", "R"], ["r3", "R"]] },
      { fahrzeug: { fahrzeuge: [auto("F1"), auto("F2"), auto("GUT")], belegt: [zugeordnet("F1", "f"), zugeordnet("F2", "g")], quellen: {} } });
    const o = besteKombination(w, { ohneFahrzeuge: ["F1", "F2"] }, {}).optionen[0];
    expect(o.wahl.map((x) => x.engagementId)).toEqual(["B"]);
    expect(o.minuten).toMatchObject({ entsperrt: 1800, verloren: 900 });
  });
  it("le conducteur de la Fahrgemeinschaft malade : les passagers comptent", () => {
    const P = schicht("P", MO, "06:00", "14:00", { SI: 1, SA: 1 });
    const w = welt([P], [person("fahrer", ["SI"], { fuehrerschein: "gueltig" }), person("sa", ["SA"]), person("neu", ["SI"], { fuehrerschein: "gueltig" })], { P: [["fahrer", "SI"], ["sa", "SA"]] }, { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "fahrer")], quellen: {} } });
    const r = besteKombination(w, { ohnePersonen: ["fahrer"] }, { gruppen: [{ id: "g1", fahrzeugId: "F1", fahrerId: "fahrer", mitfahrerIds: ["sa"], segment: P.segment, engagementIds: ["P"] }] });
    expect(r.betroffen[0].ursachen.map((u) => u.code)).toEqual(["FAHRER_WEG", "AUSFALL"]);
    expect(r.optionen[0].wahl[0].fahrzeug).toMatchObject({ fahrzeugId: "F1", fahrerId: "neu" });
    expect(r.optionen[0].nebenwirkungen.find((n) => n.art === "FAHRGEMEINSCHAFT").personIds).toEqual(["sa"]);
  });
  it("maison perdue : les heures ne sont pas perdues, mais un lit est à trouver", () => {
    const H = schicht("H", MO, "06:00", "14:00", { SI: 1 }, { bett: { naechte: [MO] } });
    const w = welt([H], [person("s", ["SI"])], { H: [["s", "SI"]] }, { betten: { unterkuenfte: [{ id: "H1", baustelle: "Bau H", plaetze: 1, belegungen: [{ maId: "s", bett: "B1", von: MO, bis: MO }] }], quellen: {} } });
    const r = besteKombination(w, { ohneHaeuser: ["H1"] }, {});
    expect(r.vorher.minutenVerloren).toBe(0);
    expect(r.optionen[0].wahl[0]).toMatchObject({ zustand: "zu_bestaetigen", minutenEntsperrt: 0 });
    expect(r.optionen[0].nebenwirkungen[0].art).toBe("UNTERKUNFT_SUCHEN");
  });
});

describe("honnêteté", () => {
  const A = schicht("A", MO, "06:00", "14:00", { SI: 1 });
  it("trajet, véhicule ou lit non lus : dit, jamais inventé", () => {
    const w = welt([{ ...A, fahrzeug: {}, bett: { naechte: [MO] } }], [person("x", ["SI"]), person("y", ["SI"])], { A: [["x", "SI"]] });
    const r = besteKombination(w, { ohnePersonen: ["x"] }, {});
    expect(r.nichtGelesen).toEqual(["Fahrzeiten", "Fahrzeuge", "Unterkünfte"]);
    expect(r.optionen[0].wahl[0]).toMatchObject({ zustand: "zu_bestaetigen", fahrzeug: { art: "nicht_gelesen" } });
    expect(r.optionen[0].minuten).toMatchObject({ sicher: 0, bedingt: 450 });
  });
  it("une source obligatoire du plan non lue : jamais « bereit »", () => {
    const w = welt([A], [person("x", ["SI"]), person("y", ["SI"])], { A: [["x", "SI"]] });
    w.personal.quellen = { Wochenplan: "gelesen", Qualifikationen: "nicht gelesen" };
    const r = besteKombination(w, { ohnePersonen: ["x"] }, {});
    expect(r.optionen[0].wahl[0].zustand).toBe("zu_bestaetigen");
    expect(r.nichtGelesen).toContain("Qualifikationen");
  });
  it("absence d'une partie de la semaine : la personne peut servir après", () => {
    const B = schicht("B", "2026-12-23", "06:00", "14:00", { SI: 1 });
    const w = welt([A, B], [person("x", ["SI"]), person("y", ["SI"])], { A: [["x", "SI"]], B: [["y", "SI"]] });
    const r = besteKombination(w, { ohnePersonen: [{ id: "x", von: min(MO, "00:00"), bis: min("2026-12-22", "00:00") }, { id: "y", von: min("2026-12-23", "00:00"), bis: min("2026-12-24", "00:00") }] }, {});
    expect([wer(r.optionen[0], "A", "SI"), wer(r.optionen[0], "B", "SI")]).toEqual([["y"], ["x"]]);
  });
  it("rien à faire, monde vide : une réponse vide, pas une erreur", () => {
    expect(besteKombination({}, {}, {})).toMatchObject({ optionen: [], betroffen: [], offen: [], vorher: { minutenVerloren: 0 } });
    expect(besteKombination(welt([A], [person("x", ["SI"])], { A: [["x", "SI"]] }), { ohnePersonen: ["niemand"] }, {}).betroffen).toEqual([]);
  });
  it("l'ordre des entrées ne change rien", () => {
    const l = ["d", "b", "c", "a"].map((id) => person(id, ["SI"]));
    const f = (p) => besteKombination(welt([A], [person("x", ["SI"]), ...p], { A: [["x", "SI"]] }), { ohnePersonen: ["x"] }, {}).optionen.map((o) => wer(o, "A", "SI")[0]);
    expect(f(l)).toEqual(["a", "b", "c"]); expect(f([...l].reverse())).toEqual(["a", "b", "c"]);
  });
});

describe("retours de SIM-KERN (22.12) : le permis perdu, le lit rendu", () => {
  const DI = "2026-12-22", MI = "2026-12-23", DO = "2026-12-24";
  const s = (extra = {}) => schicht("e1", MI, "06:00", "14:00", { SIPO: 1, SAKRA: 1 }, { baustelle: "Süd", ...extra });
  const leute = () => [person("p3", ["SIPO"]), person("p4", ["SAKRA"]), person("p5", ["SIPO"]), person("p6", ["SAKRA"]), person("p7", ["SIPO"])];
  const plan = { e1: [["p3", "SIPO"], ["p4", "SAKRA"]] };
  const fz = (e) => ({ fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "p3", e.segment)], quellen: { Fuhrpark: "gelesen" } });
  const scheine = { p3: "gueltig", p4: "ungueltig", p5: "gueltig", p6: "ungueltig", p7: "ungueltig" };
  const wege = wegliste({ Süd: { p3: 10, p5: 30, p6: 5, p7: 5 } });

  it("le conducteur perd son permis : la cause est dite, SA place passe à qui conduit, le véhicule est remis, l'autre ne bouge pas", () => {
    const e = s({ fahrzeug: {} }), w = welt([e], leute(), plan, { fahrzeug: fz(e) });
    const r = besteKombination(w, { ohneFuehrerschein: ["p3"] }, { fuehrerscheine: scheine, wege });
    expect(r.betroffen[0].ursachen.map((x) => x.code)).toEqual(["FAHRER_OHNE_SCHEIN"]);
    const x = r.optionen[0].wahl[0];
    expect(x.besetzung.map((b) => [b.funktion, b.personId, b.neu])).toEqual([["SAKRA", "p4", false], ["SIPO", "p5", true]]);
    expect(x.fahrzeug).toMatchObject({ fahrzeugId: "F1", fahrerId: "p5", art: "uebergabe" });
    expect(x.fahrzeug.text).toMatch(/gültigem Führerschein/);
    expect(x.zustand).toBe("bereit");
    expect(r.optionen[0].minuten).toMatchObject({ entsperrt: 900, verloren: 0 });
    // p7 est plus près mais ne conduit pas : jamais choisi
    expect(r.optionen.flatMap((o) => o.wahl[0].besetzung.map((b) => b.personId))).not.toContain("p7");
  });
  it("un autre du team a son permis : rien n'est touché ; un poste ouvert en plus : le conducteur garde sa place si le remplaçant conduit", () => {
    const e = s({ fahrzeug: {} }), w = welt([e], leute(), plan, { fahrzeug: fz(e) });
    expect(besteKombination(w, { ohneFuehrerschein: ["p3"] }, { fuehrerscheine: { ...scheine, p4: "gueltig" }, wege }).betroffen).toEqual([]);
    const r = besteKombination(w, { ohneFuehrerschein: ["p3"], ohnePersonen: ["p4"] }, { fuehrerscheine: { ...scheine, p6: "gueltig" }, wege });
    const b = r.optionen[0].wahl[0];
    expect(b.besetzung.map((y) => [y.personId, y.neu])).toEqual([["p6", true], ["p3", false]]);
    expect(b.fahrzeug.fahrerId).toBe("p6");
  });
  it("le permis expire après la Schicht : rien", () => {
    const e = s({ fahrzeug: {} }), w = welt([e], leute(), plan, { fahrzeug: fz(e) });
    expect(besteKombination(w, { ohneFuehrerschein: [{ id: "p3", von: e.segment.bis, bis: 9e12 }] }, { fuehrerscheine: scheine, wege }).betroffen).toEqual([]);
  });
  const haus = { id: "H1", name: "Haus", baustelle: "Süd", plaetze: 2, status: "Aktiv", belegungen: ["p3", "p4"].map((maId) => ({ maId, name: maId, von: DI, bis: DO })) };
  const krank = (e) => ({ ohnePersonen: [{ id: "p3", von: e.segment.von, bis: e.segment.bis }, { id: "p3", von: e.segment.bis, bis: min("2026-12-28", "00:00") }] });
  it("le lit de la personne malade sert au remplaçant, mais seulement à confirmer", () => {
    const e = s({ bett: { naechte: [MI], ort: "Süd" } }), w = welt([e], leute(), plan, { betten: { unterkuenfte: [haus], quellen: {} } });
    const r = besteKombination(w, krank(e), {});
    const b = r.optionen[0].wahl[0].besetzung.find((x) => x.neu);
    expect(b.unterkunft).toMatchObject({ art: "frei", hausId: "H1" });
    expect(b.unterkunft.text).toMatch(/erst nach deren Abreise/);
    expect(r.optionen[0].wahl[0].zustand).toBe("zu_bestaetigen");
    expect(haus.belegungen).toHaveLength(2);
  });
  it("la nuit d'avant l'absence reste à elle : pas de lit promis", () => {
    const e = s({ bett: { naechte: [DI, MI], ort: "Süd" } }), w = welt([e], leute(), plan, { betten: { unterkuenfte: [haus], quellen: {} } });
    expect(besteKombination(w, krank(e), {}).optionen[0].wahl[0].besetzung.find((x) => x.neu).unterkunft.art).toBe("suchen");
  });
  it("une voiture sert deux Schichten qui se suivent, même quand une troisième les chevauche toutes les deux", () => {
    const l = [["A", "06:00", "12:00"], ["B", "12:00", "18:00"], ["C", "08:00", "16:00"]].map(([id, von, bis]) => schicht(id, MI, von, bis, { SIPO: 1 }, { fahrzeug: {} }));
    const p = ["a", "b", "c", "x", "y", "z"], w = welt(l, p.map((id) => person(id, ["SIPO"])), { A: [["a", "SIPO"]], B: [["b", "SIPO"]], C: [["c", "SIPO"]] },
      { fahrzeug: { fahrzeuge: [auto("F1"), auto("F2")], belegt: [], quellen: { Fuhrpark: "gelesen" } } });
    const frage = (welt1) => besteKombination(welt1, { ohnePersonen: ["a", "b", "c"] }, { fuehrerscheine: Object.fromEntries(p.map((id) => [id, "gueltig"])) }).optionen[0];
    const o = frage(w), fz = Object.fromEntries(o.wahl.map((x) => [x.engagementId, x.fahrzeug.fahrzeugId]));
    expect(o.wahl.map((x) => x.zustand)).toEqual(["bereit", "bereit", "bereit"]);
    expect([fz.A, fz.C !== fz.A]).toEqual([fz.B, true]);
    expect(o.minuten).toMatchObject({ entsperrt: 1170, verloren: 0 });
    // une seule voiture : jamais A et C ensemble
    const eine = frage({ ...w, fahrzeug: { ...w.fahrzeug, fahrzeuge: [auto("F1")] } });
    expect(eine.wahl.map((x) => x.engagementId).sort()).toEqual(["A", "B"]);
  });
  it("les heures comptent sans la Pause : 9:55 Std. (9:10 payées) valent plus que 10 Std. (9 payées)", () => {
    const w = welt([schicht("A", MI, "08:00", "18:00", { SIPO: 1 }), schicht("B", MI, "08:00", "17:55", { SIPO: 1 })], [person("a", ["SIPO"]), person("b", ["SIPO"]), person("x", ["SIPO"])], { A: [["a", "SIPO"]], B: [["b", "SIPO"]] });
    const o = besteKombination(w, { ohnePersonen: ["a", "b"] }, {}).optionen[0];
    expect(o.wahl.map((x) => x.engagementId)).toEqual(["B"]); expect(o.minuten).toMatchObject({ entsperrt: 550, verloren: 540 });
  });
  it("une équipe sans conducteur tombe : l'un des siens aide ailleurs, n'est plus inscrit aux deux endroits, et c'est dit", () => {
    // A (deux SIPO) perd son seul conducteur ; un seul véhicule, à lui. B perd sa personne SAKRA ; q1 de A est seul à pouvoir l'être.
    const A = schicht("A", MI, "06:00", "14:00", { SIPO: 2 }, { fahrzeug: {} }), B = schicht("B", MI, "08:00", "17:00", { SAKRA: 2 }, { geschuetzt: true });
    const w = welt([A, B], [person("q1", ["SIPO", "SAKRA"]), person("q2", ["SIPO"]), person("b", ["SAKRA"]), person("b2", ["SAKRA"])], { A: [["q1", "SIPO"], ["q2", "SIPO"]], B: [["b", "SAKRA"], ["b2", "SAKRA"]] },
      { fahrzeug: { fahrzeuge: [auto("F1")], belegt: [zugeordnet("F1", "q1", A.segment)], quellen: { Fuhrpark: "gelesen" } } });
    const st = { ohnePersonen: ["b"], ohneFuehrerschein: ["q1"] }, o = besteKombination(w, st, { fuehrerscheine: { q1: "gueltig", q2: "ungueltig" } }).optionen[0];
    expect(o.wahl.map((x) => [x.engagementId, x.zustand, wer(o, "B", "SAKRA").sort()])).toEqual([["B", "bereit", ["b2", "q1"]]]);
    expect(optionAnwenden(w, st, o).personal.zuteilungen.filter((z) => z.ressourceId === "q1").map((z) => z.engagementId)).toEqual(["B"]);
    expect(o.nebenwirkungen.find((n) => n.art === "UMPLANUNG")).toMatchObject({ engagementIds: ["A"], personIds: ["q1"], text: expect.stringMatching(/ohne Fahrer ohnehin ausfällt/) });
  });
});
