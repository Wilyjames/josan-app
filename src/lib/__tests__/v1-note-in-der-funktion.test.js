// LOT vorschlag-note (07.11.2026) — V1, Wortlaut 157 : « des personnes qui ont une bonne note DANS LA
// FONCTION ». La note pèse dans le Vorschlag, celle de la fonction quand l'événement la nomme ; la
// règle de couverture (U2.3) et la sortie de l'étoile (D1) tiennent. Score = Begründung. Données inventées.
import { describe, it, expect } from "vitest";
import { kandidatScore } from "../planungsAssistent.js";
import { kandidatErklaerung, erklaerungSumme } from "../planungsErklaerung.js";
import { assistentCtx, zuverlaessigkeitImKontext } from "../assistent/assistCtx.js";

const sd = { mitarbeiter: [
  { id: "m1", name: "Anton Test", start: "Hauptstr 1, 10115 Berlin" },
  { id: "m2", name: "Berta Test", start: "Hauptstr 2, 10115 Berlin" },
  { id: "m3", name: "Carl Test", start: "Hauptstr 3, 10115 Berlin" },
], noten: {} };
const dd = new Date("2026-11-10T12:00:00");
const namen = sd.mitarbeiter.map((m) => m.name);
const ctxMit = (bewertungEreignisse, noten = {}) => assistentCtx({ stammdaten: sd, noten, monatsMinuten: {}, wochenMinuten: {},
  qualis: [], arbzg: {}, namen, abwesenheiten: {}, vorwoche: null, verfAmTag: () => "", schulungen: [], tuerKontext: null,
  bewertungEreignisse }, dd);
// m1 : un incident comme SAKRA (150) ; m2 : un incident sans fonction ; m3 : un dossier propre.
const EREIGNISSE = [
  { id: "a", mitarbeiterId: "m1", delta: -30, funktion: "150" },
  { id: "b", mitarbeiterId: "m2", delta: -10 },
  { id: "c", maId: "m3", delta: 0 },
];

describe("V1 · la note dans la fonction", () => {
  it("N1 la note pèse : le dossier propre passe devant l'incident", () => {
    const ctx = ctxMit(EREIGNISSE);
    expect(kandidatScore("Carl Test", ctx, { datum: dd, tag: 1 })).toBeGreaterThan(kandidatScore("Berta Test", ctx, { datum: dd, tag: 1 }));
  });
  it("N2 un événement qui NOMME une fonction ne compte que pour elle", () => {
    const ctx = ctxMit(EREIGNISSE);
    const als150 = (n) => kandidatScore(n, ctx, { datum: dd, tag: 1, funktion: "150" });
    const als100 = (n) => kandidatScore(n, ctx, { datum: dd, tag: 1, funktion: "100" });
    expect(als150("Anton Test")).toBeLessThan(als150("Carl Test"));       // l'incident SAKRA pèse comme SAKRA
    // … pas dans une autre fonction : en 100, Anton n'a aucun événement — inconnu, il reçoit la médiane
    // du groupe (U2.3 : jamais 100), pas le malus SAKRA.
    expect(als100("Anton Test")).toBeGreaterThan(als150("Anton Test"));
    expect(ctx.zuverlaessigkeitFuer("150").werte.m1).toBeLessThan(ctx.zuverlaessigkeitFuer("150").werte.m3);
    expect(ctx.zuverlaessigkeitFuer("100").werte.m1).toBeUndefined();
    expect(ctx.zuverlaessigkeitFuer("100").werte.m3).toBe(ctx.zuverlaessigkeitFuer("150").werte.m3);
  });
  it("N3 sous la couverture (U2.3), la dimension est éteinte : aucun point pour personne", () => {
    const ctx = ctxMit([{ id: "x", mitarbeiterId: "m1", delta: -50 }]);
    expect(ctx.zuverlaessigkeit.aktiv).toBe(false);
    expect(kandidatScore("Anton Test", ctx, { datum: dd, tag: 1 })).toBe(kandidatScore("Carl Test", ctx, { datum: dd, tag: 1 }));
  });
  it("N4 l'ancienne étoile ne pèse pas (D1) ; sans événement, rien ne change", () => {
    const a = ctxMit([], { m1: 5, m2: 0, m3: 0 });
    expect(kandidatScore("Anton Test", a, { datum: dd, tag: 1 })).toBe(kandidatScore("Carl Test", a, { datum: dd, tag: 1 }));
  });
  it("N5 la Begründung retombe sur le score, note comprise, avec et sans fonction (n°321)", () => {
    const ctx = ctxMit(EREIGNISSE);
    for (const funktion of [null, "150", "100"]) for (const name of namen) {
      const e = kandidatErklaerung({ name, datum: dd, tag: 1, funktion }, ctx);
      expect(erklaerungSumme(e), `${name} ${funktion}`).toBeCloseTo(kandidatScore(name, ctx, { datum: dd, tag: 1, funktion }), 6);
    }
  });
  it("N6 la forme lue par le score : werte {maId: note}, median pour l'inconnu", () => {
    const z = zuverlaessigkeitImKontext(sd, namen, EREIGNISSE);
    expect(z.aktiv).toBe(true);
    expect(Object.keys(z.werte).sort()).toEqual(["m1", "m2", "m3"]);
    expect(typeof z.median).toBe("number");
  });
});
