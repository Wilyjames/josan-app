import { describe, expect, it } from "vitest";
import { ganz, nichtNach } from "../wortgrenze.js";
const SAETZE = ["sie", "wie sie es sagt", "das es das", "Basis das", "bitte mal bitte", "bittemal bitte,bitte", "er/ihn (ihm)", "übersie sie", "SIE Sie", "", "ich schick das bitte mal weiter an", "ßdas das"];
const alt = (kern, f) => new RegExp("(?<" + `![\\p{L}])(?:${kern})(?![\\p{L}])`, f);
describe("wortgrenze : dasselbe wie die Schreibweise, die ältere iPhones nicht lesen", () => {
  for (const kern of ["sie|er|ihn|ihm", "das|es", "bitte|mal|weiter|an"]) for (const s of SAETZE) it(`${kern} · « ${s} »`, () => {
    const a = alt(kern, "iu").exec(s), n = ganz(`(?:${kern})`).exec(s);
    expect(n && [n[0], n.index]).toEqual(a && [a[0], a.index]); expect(ganz(`(?:${kern})`).test(s)).toBe(!!a);
    expect(s.replace(ganz(`(?:${kern})`), "#")).toBe(s.replace(alt(kern, "iu"), "#"));
    expect(s.replace(ganz(`(?:${kern})`, "giu"), "#")).toBe(s.replace(alt(kern, "giu"), "#"));
  });
  it("nichtNach", () => { for (const w of ["ciobanu", "scientia", "ccib", "tci", "cici", "schci", "acht", "stcic"]) {
    expect(w.replace(/c(?=i)/g, nichtNach("st", "tsch"))).toBe(w.replace(new RegExp("(?<" + "!s|t)c(?=i)", "g"), "tsch"));
    expect(w.replace(/c(?!h)/g, nichtNach("st", "z"))).toBe(w.replace(new RegExp("(?<" + "!s|t)c(?!h)", "g"), "z"));
    expect(w.replace(/ch(?=[ei])/g, nichtNach("s", "k"))).toBe(w.replace(new RegExp("(?<" + "!s)ch(?=[ei])", "g"), "k")); } });
});
