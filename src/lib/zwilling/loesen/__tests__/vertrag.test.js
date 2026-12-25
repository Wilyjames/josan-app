// JUMEAU-1 (24.12.2026) · der Zwilling löst : der Vertrag, das Register, der Druck. Erfundene Lösungen und Türen, keine Datenbank.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { URSACHEN, SORTE_URSACHE, DIENST, dingeRein, loesungFehler, personenZahl } from "../vertrag.js";
import { alleLoesungen, loesungenSetzen, loesungenFuer, knoepfeFuer } from "../register.js";
import { ausfuehren, tuerenSetzen, zuruecknehmen, wahlLesen, wissenLesen } from "../ausfuehren.js";

const L1 = { id: "beleg-test", ursache: "beleg", haupt: true, einzeln: true, recht: ["kraftstoff"], porte: "t", knopf: (n, d) => `${personenZahl(d)} Personen jetzt erinnern`, wirkung: () => "Eine Erinnerung je Person." };
const L2 = { ...L1, id: "beleg-wert", haupt: false, nurEinzeln: true, einzeln: false, eingabe: { art: "wahl", wort: "Fahrzeug", quelle: "w" }, knopf: () => "Zuordnen" };
const D = [{ id: "anfrage:1", leute: ["m1"], name: "A" }, { id: "anfrage:2", leute: ["m1"], name: "B" }, { id: "anfrage:3", leute: ["m2"] }];
const K = { drole: "kraftstoff", name: "Test", jetzt: new Date() }, QM = { drole: "qm", name: "Test", jetzt: new Date() }, LOHN = { drole: "statistiker", name: "Test", jetzt: new Date() };
beforeEach(() => loesungenSetzen([L1, L2])); afterEach(() => { loesungenSetzen(null); tuerenSetzen(null); });

describe("Der Zwilling löst · der Vertrag", () => {
  it("jede geschriebene Lösung ist ganz, jede Ursache und jede Sorte hat ihren Dienst", () => {
    loesungenSetzen(null); for (const l of alleLoesungen()) expect(loesungFehler(l), l.id).toEqual([]);
    for (const u of Object.values(URSACHEN)) expect(DIENST[u]).toBeTruthy(); for (const u of Object.values(SORTE_URSACHE)) expect(u in URSACHEN, u).toBe(true);
    expect(loesungFehler({ id: "x", ursache: "nichts" }).length).toBeGreaterThan(3);
  });
  it("jede Ursache hat für jedes Profil mindestens einen Knopf, und genau einen vollen", () => {
    for (const u of Object.keys(URSACHEN)) for (const drole of [...Object.keys(DIENST), "master"]) { const { knoepfe, zeilen } = knoepfeFuer(u, [{ id: "x:1" }], { drole, jetzt: new Date() }); expect(knoepfe.filter((k) => k.haupt), `${u} ${drole}`).toHaveLength(1); expect(zeilen["x:1"].length).toBeGreaterThan(0); }
  });
  it("der Knopf zählt Personen, nicht Zeilen ; ohne Schreibrecht wird es eine Aufgabe, beim QM ein Hinweis", () => {
    expect(loesungenFuer("beleg", D, K).map((x) => [x.loesung.id, x.haupt])).toEqual([["beleg-test", true], ["aufgabe-beleg", false]]); expect(knoepfeFuer("beleg", D, K).knoepfe[0].knopf).toBe("2 Personen jetzt erinnern");
    expect(knoepfeFuer("beleg", D, LOHN).knoepfe.map((k) => [k.knopf, k.haupt])).toEqual([["Aufgabe an Kraftstoff", true]]); expect(knoepfeFuer("beleg", D, QM).knoepfe[0].knopf).toBe("Hinweis an Kraftstoff");
    expect(knoepfeFuer("beleg", D, K).zeilen["anfrage:1"].map((k) => k.id)).toContain("beleg-wert"); expect(knoepfeFuer("beleg", D, K).knoepfe.map((k) => k.id)).not.toContain("beleg-wert");
  });
  it("der Druck : genau diese Dinge, nichts Erfundenes zählt als getan, der Weg zurück bleibt in der App", async () => {
    const rief = []; tuerenSetzen({ t: async (a, w) => { rief.push([a, w.drole]); return { getan: ["anfrage:1", "fremd:9"], nicht: [["anfrage:2", "Schon da."]], text: "1 Person erinnert", zurueck: { porte: "z", args: { x: 1 } } }; }, z: async (a) => ({ getan: ["anfrage:1"], text: `zurück ${a.x}` }), w: async () => [["v", "Wort"]] });
    const r = await ausfuehren({ ursache: "beleg", loesung: "beleg-test", dinge: D, wer: K });
    expect(rief[0][0].dinge).toEqual(["anfrage:1", "anfrage:2", "anfrage:3"]); expect(r).toMatchObject({ ok: true, getan: ["anfrage:1"], nicht: [["anfrage:2", "Schon da."], ["anfrage:3", "Nicht geändert."]], zurueck: { porte: "z" } });
    expect(await zuruecknehmen(r.zurueck, r.getan, K)).toMatchObject({ ok: true, text: "zurück 1", zurueckgenommen: true });
    expect(await wahlLesen({ ursache: "beleg", loesung: "beleg-wert", dinge: [D[0]], wer: K })).toEqual([["v", "Wort"]]);
  });
  it("kein Recht, keine Eingabe, eine Tür, die bricht : nichts ist getan, und der Grund steht da", async () => {
    let n = 0; tuerenSetzen({ t: async () => { n++; throw new Error("Bitte erst prüfen"); } });
    expect((await ausfuehren({ ursache: "beleg", loesung: "beleg-test", dinge: D, wer: LOHN })).text).toContain("Dein Profil darf"); expect(n).toBe(0);
    expect((await ausfuehren({ ursache: "beleg", loesung: "beleg-wert", dinge: [D[0]], wer: K })).text).toBe("Es fehlt: Fahrzeug."); expect(n).toBe(0);
    const r = await ausfuehren({ ursache: "beleg", loesung: "beleg-test", dinge: D, wer: K }); expect(r).toMatchObject({ ok: false, getan: [], text: "Bitte erst prüfen", zurueck: null }); expect(r.nicht).toHaveLength(3);
    for (const roh of ["Kollision: state:notifv2", "Kollision (veraltet): state:fuhrpark"]) { tuerenSetzen({ t: async () => { throw new Error(roh); } }); const k = await ausfuehren({ ursache: "beleg", loesung: "beleg-test", dinge: D, wer: K }); expect(JSON.stringify(k)).not.toMatch(/state:|Kollision/); expect(k.text).toContain("noch einmal versuchen"); }
  });
  it("Dinge von außen : ohne Kennung nichts, doppelte einmal", () => { expect(dingeRein([null, {}, "a:1", { id: "a:1" }, { id: "b:2", leute: ["x", null], html: "<b>" }])).toEqual([{ id: "a:1" }, { id: "b:2", leute: ["x"] }]); });
  it("ein eigenes Recht (darf), Wissen vorab und der gezeigte Name an der Quelle", async () => {
    const rief = []; tuerenSetzen({ w: async (a) => { rief.push(a); return [["v", "Wort"]]; }, liest: async (a) => { rief.push(a.ursache); } });
    loesungenSetzen([{ ...L1, darf: (w) => w.drole === "qm", recht: null, wissen: "liest" }, L2]); expect(loesungenFuer("beleg", D, K).map((x) => x.loesung.id)).toEqual(["aufgabe-beleg"]); expect(loesungenFuer("beleg", D, QM)[0].loesung.id).toBe("beleg-test");
    expect(await wissenLesen({ ursache: "beleg", dinge: D, wer: K })).toBe(false); expect(await wissenLesen({ ursache: "beleg", dinge: D, wer: QM })).toBe(true); await wahlLesen({ ursache: "beleg", loesung: "beleg-wert", dinge: [D[0]], wer: K }); expect(rief).toEqual(["beleg", { dinge: ["anfrage:1"], namen: { "anfrage:1": "A" } }]);
    expect(dingeRein([{ id: "a:1", auch: ["signal:1", null], dran: "Fuhrpark", grund: "TÜV abgelaufen", tag: "2026-12-28" }])[0]).toEqual({ id: "a:1", auch: ["signal:1"], dran: "Fuhrpark", grund: "TÜV abgelaufen", tag: "2026-12-28" });
  });
  it("zurück : zählt die Tür ihre eigenen Stücke und ist alles zurück, ist auch die Zeile zurück ; blieb etwas, nicht", async () => {
    tuerenSetzen({ z: async (a) => ({ getan: ["kosten:1", "kosten:2"], nicht: a.rest ? [["kosten:3", "gesperrt"]] : [], text: "Zurückgenommen, 00:12" }) });
    expect(await zuruecknehmen({ porte: "z", args: {} }, ["kosten-gruppe:x"], K)).toMatchObject({ ok: true, getan: ["kosten-gruppe:x"], nicht: [], text: "Zurückgenommen, 00:12" });
    expect((await zuruecknehmen({ porte: "z", args: { rest: 1 } }, ["kosten-gruppe:x"], K)).ok).toBe(false);
  });
});
