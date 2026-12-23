// OPTIMUM — les préférences du bureau (`welt.vorlieben`, concept 7.3) : elles départagent des choix ÉGAUX, et rien d'autre. Mondes inventés.
import { describe, it, expect } from "vitest";
import { besteKombination } from "../kombination.js";
import { plusTage } from "../../../../../v2/kern/zeit.js";
import { MO, person, schicht, auto, welt, zugeordnet, zufall } from "./_welt.js";

const rechne = (w, vorlieben, stoerung = { ohnePersonen: ["alt"] }, opt = {}) => besteKombination(vorlieben ? { ...w, vorlieben } : w, stoerung, { umfang: "alle", anzahl: 3, ...opt });
const neu = (o) => o.wahl.flatMap((x) => x.besetzung.filter((q) => q.neu).map((q) => q.personId)), wagen = (o) => o.wahl.map((x) => x.fahrzeug && x.fahrzeug.fahrzeugId).filter(Boolean);
const eine = (extra = {}, personen = []) => welt([schicht("S1", MO, "06:00", "14:00", { SI: 1 }, { baustelle: "Bau 1", ...extra })], [person("alt", ["SI"], { fuehrerschein: "gueltig" }), ...["n1", "n2", "n3"].map((id) => person(id, ["SI"], { fuehrerschein: "gueltig" })), ...personen], { S1: [["alt", "SI"]] });

describe("à égalité, la préférence décide", () => {
  it("personne : partout, ou seulement sur sa Baustelle", () => {
    const w = eine(); expect(neu(rechne(w).optionen[0])).toEqual(["n1"]);
    expect(neu(rechne(w, [{ art: "buero", ressourceId: "n3" }]).optionen[0])).toEqual(["n3"]); expect(rechne(w, [{ art: "buero", ressourceId: "n3" }]).optionen[0].warum.map((x) => x.text).join()).toMatch(/sonst gleich gut, vom Büro bevorzugt/); expect(neu(rechne(w, [{ art: "buero", ressourceId: "n3", baustelle: "bau 1" }]).optionen[0])).toEqual(["n3"]);
    expect(neu(rechne(w, [{ art: "buero", ressourceId: "n3", baustelle: "Bau 2" }]).optionen[0])).toEqual(["n1"]); expect(neu(rechne(w, [{ art: "fahrzeug", ressourceId: "n3" }]).optionen[0])).toEqual(["n1"]);
  });
  it("véhicule : deux libres et pareils", () => {
    const w = { ...eine({ fahrzeug: {} }), fahrzeug: { fahrzeuge: ["A", "B", "C"].map((id) => auto(id)), belegt: [], quellen: {} } };
    expect(wagen(rechne(w).optionen[0])).toEqual(["A"]); expect(wagen(rechne(w, [{ art: "fahrzeug", ressourceId: "C" }]).optionen[0])).toEqual(["C"]);
  });
});

describe("jamais plus que l'égalité", () => {
  it("une personne préférée mais incertaine, ou un véhicule préféré trop petit ou plus grand, n'est pas pris", () => {
    const w = eine({}, [person("n9", ["SI"], { unsicher: [{ von: 0, bis: 9e10 }] })]); expect(neu(rechne(w, [{ art: "buero", ressourceId: "n9" }]).optionen[0])).toEqual(["n1"]);
    const f = { ...eine({ fahrzeug: {} }), fahrzeug: { fahrzeuge: [auto("A", { sitze: 2 }), auto("B", { sitze: 9 }), auto("C", { sitze: 0 })], belegt: [], quellen: {} } };
    for (const id of ["B", "C"]) expect(wagen(rechne(f, [{ art: "fahrzeug", ressourceId: id }]).optionen[0])).toEqual(["A"]);
  });
  it("400 petites semaines au hasard : mêmes heures, même certitude, mêmes remises ; et jamais moins de préférences tenues", () => {
    let anders = 0;
    for (let s = 1; s <= 400; s += 1) {
      const z = zufall(s), n = (k) => Math.floor(z() * k), S = [], plan = {}, P = [], mitFz = z() < 0.6;
      for (let i = 0; i < 2 + n(2); i += 1) { const posten = z() < 0.4 ? { SI: 2 } : { SI: 1 }; S.push(schicht(`S${i}`, plusTage(MO, n(2)), ["06:00", "14:00", "22:00"][n(3)], ["14:00", "22:00", "06:00"][n(3)], posten, { baustelle: `Bau ${n(2)}`, ...(mitFz ? { fahrzeug: {} } : {}) })); plan[`S${i}`] = Array.from({ length: posten.SI }, (_, k) => { P.push(person(`alt${i}${k}`, ["SI"], { fuehrerschein: "gueltig" })); return [`alt${i}${k}`, "SI"]; }); }
      const krank = P.map((p) => p.id).filter(() => z() < 0.8);
      for (let i = 0; i < 5; i += 1) P.push(person(`n${i}`, ["SI"], { fuehrerschein: z() < 0.7 ? "gueltig" : "unbekannt", ...(z() < 0.2 ? { unsicher: [{ von: 0, bis: 9e10 }] } : {}) }));
      const w = welt(S, P, plan, mitFz ? { fahrzeug: { fahrzeuge: [0, 1, 2, 3].map((i) => auto(`F${i}`, { sitze: 3 + n(2) })), belegt: z() < 0.4 ? [zugeordnet("F0", "n0")] : [], quellen: {} } } : {});
      const vor = [{ art: "buero", ressourceId: `n${n(5)}`, ...(z() < 0.4 ? { baustelle: "Bau 1" } : {}) }, { art: "buero", ressourceId: `n${n(5)}` }, { art: "fahrzeug", ressourceId: `F${n(4)}` }];
      const a = rechne(w, null, { ohnePersonen: krank }), b = rechne(w, vor, { ohnePersonen: krank }), wert = (r) => r.optionen.map((o) => [o.minuten, o.wahl.filter((x) => x.fahrzeug && x.fahrzeug.art !== "bleibt").length, new Set(wagen(o)).size > 0]);
      expect(wert(b).map((x) => x[0]), `Welt ${s}`).toEqual(wert(a).map((x) => x[0])); expect(b.optionen.map((o) => o.zustand), `Welt ${s}`).toEqual(a.optionen.map((o) => o.zustand)); expect(b.suche, `Welt ${s}`).toMatchObject({ vollstaendig: a.suche.vollstaendig });
      const tr = (o) => (o ? o.wahl.reduce((k, x) => k + x.besetzung.filter((q) => q.neu && vor.some((p) => p.art === "buero" && p.ressourceId === q.personId && (!p.baustelle || p.baustelle === x.baustelle))).length, 0) : 0);
      expect(tr(b.optionen[0]), `Welt ${s}`).toBeGreaterThanOrEqual(tr(a.optionen[0])); if (JSON.stringify(neu(a.optionen[0] || { wahl: [] })) !== JSON.stringify(neu(b.optionen[0] || { wahl: [] }))) anders += 1;
      expect(JSON.stringify(rechne(w, [], { ohnePersonen: krank })), `Welt ${s}`).toBe(JSON.stringify(a));
    }
    expect(anders).toBeGreaterThan(30);   // sinon le test ne prouverait rien
  });
});
