// Les fautes que la preuve des moteurs a trouvées le 25.12.2026 (40 000 semaines tirées au hasard contre un calcul écrit à part : seite/abnahme/beweis-zufall.mjs). Mondes inventés.
import { describe, it, expect } from "vitest";
import { besteKombination } from "../kombination.js";
import { schonAusgefallen } from "../zwillingModell.js";
import { anwenden } from "../../simkern/ereignisse.js";
import { plusTage, berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { schichtenLesen } from "../../simkern/lage.js";
import { MO, person, schicht, auto, welt, zugeordnet } from "./_welt.js";

const DI = plusTage(MO, 1), MI = plusTage(MO, 2), tag = (t) => ({ von: berlinMinuten(t, "00:00"), bis: berlinMinuten(plusTage(t, 1), "00:00") }), G = { fuehrerschein: "gueltig" };

describe("preuve du 25.12.2026", () => {
  it("un véhicule à l'atelier ne vaut pas un véhicule qui roule : même avec UNE option, la personne qui peut conduire est trouvée", () => {
    const w = { ...welt([schicht("S1", MI, "08:00", "14:00", { SI: 1 }, { fahrzeug: {} })], [person("a", ["SI"], G), person("b", ["SI"], G), person("c", ["SI"], G)], { S1: [] }),
      fahrzeug: { fahrzeuge: [auto("Va", { status: "werkstatt" }), auto("Vc", { sitze: 1 })], belegt: [zugeordnet("Va", "a"), zugeordnet("Vc", "c")], quellen: {} } };
    for (const anzahl of [1, 3]) { const o = besteKombination(w, {}, { umfang: "alle", anzahl }).optionen[0]; expect(o && o.wahl[0].besetzung.map((x) => x.personId)).toEqual(["c"]); }
  });
  it("la nuit avant le congé reste à la personne ; le jour où la Schicht commence décide", () => {
    const w = welt([schicht("N", DI, "22:00", "06:00", { SI: 1 }), schicht("T", MI, "22:00", "06:00", { SI: 1 })], [person("a", ["SI"], { sperren: [tag(MI)] })], { N: [["a", "SI"]], T: [["a", "SI"]] });
    expect(schonAusgefallen(w, berlinMinuten(MO, "05:00")).map((x) => x.schichtId)).toEqual(["T"]);
  });
  it("une absence déjà lue n'interdit pas à la personne la nuit de la veille ; une nouvelle, si", () => {
    const w = welt([schicht("T", MI, "08:00", "16:00", { SI: 1 })], [person("a", ["SI"], { sperren: [tag(MI)] })], { T: [["a", "SI"]] }), e = { id: "x", art: "ausfall", titel: "", personId: "a", von: MI, bis: MI, schichtId: "T" };
    const zeit = (mehr) => anwenden(w, w, [{ ...e, ...mehr }], { sonntag: plusTage(MO, 6), jetzt: berlinMinuten(MO, "05:00") }).stoerung.ohnePersonen;
    expect(zeit({ gelesen: true })).toEqual([{ id: "a", von: berlinMinuten(MI, "08:00"), bis: berlinMinuten(MI, "16:00") }]); expect(zeit({})).toHaveLength(3);   // avant, la Schicht, après (SMART-2 : absente le matin aussi)
  });
  it("journée coupée : deux petits services le même jour, oui ; un troisième qui dépasse 10 Std., non", () => {
    const w = welt([["06:00", "10:00"], ["11:00", "15:00"], ["16:00", "20:00"]].map(([a, b], i) => schicht(`S${i}`, MI, a, b, { SI: 1 })), [person("a", ["SI"])], { S0: [], S1: [], S2: [] });
    expect(besteKombination(w, {}, { umfang: "alle", anzahl: 1 }).optionen[0].wahl.filter((x) => x.zustand !== "nicht_moeglich")).toHaveLength(2);
    const w2 = { ...w, personal: { ...w.personal, zuteilungen: ["S0", "S1"].map((id) => ({ ressourceId: "a", engagementId: id, rolle: "SI", segment: w.engagements.find((e) => e.engagementId === id).segment })) } }, r = besteKombination(w2, {}, { umfang: "alle", anzahl: 1 });
    expect(r.optionen).toEqual([]); expect(r.kandidaten.find((k) => k.engagementId === "S2").gruende[0].text).toMatch(/über 10 Std\. an diesem Tag/);
  });
  it("un seul véhicule libre pour deux Schichten : il va à celle qui a son équipe ; une auto trop petite de l'équipe ne compte pas", () => {
    const f = { fahrzeug: { fahrer: [{ personId: "a", fuehrerschein: "gueltig" }] } }, fz = (l, belegt = []) => ({ fahrzeuge: l, belegt, quellen: {} });
    const w = { ...welt([schicht("L", MI, "18:00", "23:00", { SI: 1 }, { fahrzeug: {} }), schicht("V", MI, "18:00", "23:00", { SI: 1 }, f)], [person("a", ["SI"], G)], { L: [], V: [["a", "SI"]] }), fahrzeug: fz([auto("V1")]) };
    expect(schichtenLesen(w).get("V")).toMatchObject({ minutenOffen: 0 }); expect(schichtenLesen(w).get("L").glied).toBe(2);
    const zwei = { ...welt([schicht("V", MI, "08:00", "14:00", { SI: 2 }, f)], [person("a", ["SI"], G), person("b", ["SI"], G)], { V: [["a", "SI"], ["b", "SI"]] }), fahrzeug: fz([auto("Vk", { sitze: 1, status: "werkstatt" }), auto("Vg", { sitze: 4 })], [zugeordnet("Vk", "a")]) };
    expect(schichtenLesen(zwei).get("V").minutenOffen).toBe(0);
  });
  it("qui tombe malade du lundi au vendredi libère son auto dès le lundi, pas après sa dernière Schicht", () => {
    const w = welt([schicht("T", plusTage(MO, 4), "08:00", "16:00", { SI: 1 })], [person("a", ["SI"])], { T: [["a", "SI"]] }), l = anwenden(w, w, [{ id: "x", art: "ausfall", titel: "", personId: "a", von: DI, bis: plusTage(MO, 4) }], { sonntag: plusTage(MO, 6), jetzt: berlinMinuten(MO, "05:00") }).stoerung.ohnePersonen;
    expect(l.some((x) => x.von === berlinMinuten(DI, "00:00"))).toBe(true);
  });
});
