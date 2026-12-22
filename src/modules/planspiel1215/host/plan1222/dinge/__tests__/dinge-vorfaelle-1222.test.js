// PLAN 1222 · DINGE — un incident = une cause, comptée une fois ; chaque heure une fois. Données inventées.
import { describe, it, expect } from "vitest";
import { graphBauen } from "../graph.js";
import { vorfaelleVon } from "../vorfaelle.js";
import { postenLage } from "../lage.js";
import { probeWelt, grosseWelt } from "../_probe.js";
import { minuten } from "../_form.js";

const ok = { zustand: "ok", text: "" }, ZEIT = 1766469600000;
const ruhig = { person_regel: ok, einweisung: ok, fahrzeug: ok, fahrt: ok, unterkunft: ok, material: ok, kraftstoff: ok, system: ok };
const stufen = (drei) => ({ 1: "ja", 2: "ja", 3: drei, 4: "offen", 5: "offen", 6: "offen", 7: null });
/** Une Schicht : [[personne, réponse]] ; réponse « ja » = confirmée, null = poste vide sans personne connue. */
const schicht = (id, tag, leute, extra = {}) => ({
  id, projekt: null, baustelle: extra.ort || "Musterbaustelle 1", datum: `2026-12-${22 + tag}`, von: tag * 1440 + 360, bis: tag * 1440 + 840, zeit: "06:00–14:00", beginnMs: ZEIT + tag * 864e5, endeMs: ZEIT + tag * 864e5 + 288e5,
  posten: leute.map(([p]) => ({ funktion: "100 SI", person: p, kandidaten: [] })),
  einsaetze: leute.filter(([p]) => p).map(([p, a]) => ({ id: `${id}_${p}`, person: p, funktion: "100 SI", stunden: 7.5, stufen: stufen(a === "ja" ? "ja" : "offen"), antwort: { art: a, frist: ZEIT - 6e5, beginn: null } })),
  bedingungen: { ...ruhig, ...extra.bed }, fahrzeuge: extra.fahrzeuge || [], unterkuenfte: [], material: [], ln: null });
const von = (schichten, mehr = {}, o) => vorfaelleVon(graphBauen({ schichten, personen: [1, 2, 3].map((n) => ({ id: `m${n}`, name: `Person ${n}` })), fahrzeuge: [], ...mehr }), o);

describe("un incident, une fois", () => {
  it("le cas du Chef : une absence touche poste, trajet et logement → UN incident, 7,5 Std., les suites nommées avec leur profil", () => {
    const v = von([schicht("a", 0, [["m1", "abwesend"], ["m2", "ja"]], { bed: { fahrt: { zustand: "offen" }, unterkunft: { zustand: "rot" } } })]);
    expect(v).toMatchObject({ rot: 1, orange: 0, stunden: 7.5 }); expect(v.liste).toHaveLength(1);
    expect(v.liste[0]).toMatchObject({ art: "fehlt", ding: "person:m1", stunden: 7.5, schichten: ["schicht:a"] });
    expect(v.liste[0].folgen.map((f) => f.bedingung)).toEqual(["unterkunft", "fahrt"].sort((a, b) => Object.keys(ruhig).indexOf(a) - Object.keys(ruhig).indexOf(b)));
    expect(v.liste[0].profile).toEqual(expect.arrayContaining(["einsatzleiter", "unterkunft"])); expect(JSON.stringify(v)).not.toMatch(/abwesend|krank/i);
  });
  it("un remplaçant trouvé ne ferme que le poste : le trajet encore bloqué reste, compté pour lui-même", () => {
    const v = von([schicht("a", 0, [["m3", "ja"], ["m2", "ja"]], { bed: { fahrt: { zustand: "rot" } } })]);
    expect(v.liste).toMatchObject([{ art: "bedingung", bedingung: "fahrt", stunden: 15 }]);
  });
  it("la même personne absente trois jours = un incident sur trois Schichten, 22,5 Std.", () => {
    const v = von([0, 1, 2].map((t) => schicht(`a${t}`, t, [["m1", "nein"]])));
    expect(v).toMatchObject({ rot: 1, stunden: 22.5 }); expect(v.liste[0].schichten).toHaveLength(3); expect(v.liste[0].frist).toBe(ZEIT - 6e5);
  });
  it("une réponse en retard est orange, jamais rouge ; une personne à joindre = un incident", () => {
    const v = von([schicht("a", 0, [["m1", "spaet"]]), schicht("b", 1, [["m1", "wartet"]])]);
    expect(v).toMatchObject({ rot: 0, orange: 1, stunden: 15 }); expect(v.liste[0]).toMatchObject({ art: "antwort", zustand: "offen" });
  });
  it("un véhicule en panne sur trois Schichten = un incident ; le même véhicule à deux endroits aussi", () => {
    const wagen = [{ id: "f1", name: "XX-F 1", zustand: "rot", text: "in der Werkstatt" }], bed = { fahrzeug: { zustand: "rot" } };
    const v = von([0, 1, 2].map((t) => schicht(`a${t}`, t, [["m1", "ja"]], { fahrzeuge: ["f1"], bed })), { fahrzeuge: wagen });
    expect(v.liste).toMatchObject([{ art: "ding", ding: "fahrzeug:f1", stunden: 22.5 }]);
    const d = von([schicht("a", 0, [["m1", "ja"]], { fahrzeuge: ["f1"], bed }), schicht("b", 0, [["m2", "ja"]], { ort: "Musterbaustelle 2", fahrzeuge: ["f1"], bed })], { fahrzeuge: [{ ...wagen[0], zustand: "ok" }] });
    expect(d.liste).toMatchObject([{ art: "doppelt", ding: "fahrzeug:f1", stunden: 15 }]);
  });
  it("deux causes sur le même poste : deux incidents, mais ses heures une fois", () => {
    const v = von([schicht("a", 0, [["m1", "nein"]], { bed: { material: { zustand: "rot" } } })]);
    expect(v.liste.map((x) => [x.art, x.stunden, x.beruehrt])).toEqual([["fehlt", 7.5, 7.5], ["bedingung", 0, 7.5]]); expect(v.stunden).toBe(7.5);
  });
  it("une Schicht finie ne demande plus rien ; tout en ordre → aucun incident", () => {
    expect(von([schicht("a", 0, [["m1", "nein"]])], {}, { jetzt: ZEIT + 864e5 }).liste).toEqual([]);
    expect(von([schicht("a", 0, [["m1", "ja"]])])).toEqual({ liste: [], rot: 0, orange: 0, stunden: 0 });
  });
});

describe("invariants", () => {
  it.each([["petite semaine", probeWelt()], ["600 Schichten", grosseWelt(600)]])("%s : clés uniques, somme = heures touchées, jamais plus que la semaine", (_, w) => {
    const g = graphBauen(w), t = performance.now(), v = vorfaelleVon(g); expect(performance.now() - t).toBeLessThan(400);
    expect(new Set(v.liste.map((x) => x.id)).size).toBe(v.liste.length); expect(v.rot + v.orange).toBe(v.liste.length);
    expect(v.liste.reduce((n, x) => n + minuten(x.stunden), 0)).toBe(minuten(v.stunden));
    expect(minuten(v.stunden)).toBeLessThanOrEqual(w.schichten.reduce((n, s) => n + postenLage(s).reduce((m, p) => m + minuten(p.stunden), 0), 0));
    for (const x of v.liste) { expect(x.stunden).toBeLessThanOrEqual(x.beruehrt); expect(g.dinge.has(x.ding), x.ding).toBe(true); expect(x.profile.length).toBeGreaterThan(0); }
  });
});
