// Les fautes que la preuve des moteurs a trouvées le 25.12.2026 (40 000 semaines tirées au hasard contre un calcul écrit à part : seite/abnahme/beweis-zufall.mjs). Mondes inventés.
import { describe, it, expect } from "vitest";
import { besteKombination } from "../kombination.js";
import { schonAusgefallen } from "../zwillingModell.js";
import { anwenden } from "../../simkern/ereignisse.js";
import { plusTage, berlinMinuten } from "../../../../../v2/kern/zeit.js";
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
    expect(zeit({ gelesen: true })).toEqual([{ id: "a", von: berlinMinuten(MI, "08:00"), bis: berlinMinuten(MI, "16:00") }]); expect(zeit({})).toHaveLength(2);
  });
});
