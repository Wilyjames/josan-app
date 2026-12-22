// PLAN 1222 · ABLÄUFE — la couche dans la ville : posée une seule fois, même si un autre morceau enveloppe après elle. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { huellen } from "../stadt.jsx";

const stadt = () => ({ app: { frage: (f) => [f, "", "<p>vorher</p>"], blatt: (id) => ({ id, inhalt: "<p>vorher</p>" }) }, appLeben: () => ({ gelesen: false, zuege: [] }), ORT: new Map() });
const plaetze = (html) => (html.match(/data-pab-platz/g) || []).length;

describe("in der Stadt", () => {
  it("ein anderer Teil legt sich darüber, die Stadt liest wieder: der Platz bleibt einmal da, der Inhalt von vorher auch", () => {
    const PL = stadt(); huellen(PL);
    const { frage, blatt } = PL.app, leben = PL.appLeben; PL.app.frage = (f) => frage(f); PL.app.blatt = (id, r) => blatt(id, r);
    for (let i = 0; i < 3; i += 1) huellen(PL);
    const l = PL.app.frage("laeuft")[2], b = PL.app.blatt("abl.urlaub", "was").inhalt;
    expect(plaetze(l)).toBe(1); expect(l).toContain("vorher"); expect(plaetze(PL.app.frage("wenn")[2])).toBe(0);
    expect(plaetze(b)).toBe(1); expect(b).toContain("vorher"); expect(plaetze(PL.app.blatt("g1", "was").inhalt)).toBe(0); expect(PL.appLeben).toBe(leben);
  });
  it("eine neue Stadt bekommt ihren Platz wieder", () => {
    huellen(stadt()); const PL = stadt(); huellen(PL); expect(plaetze(PL.app.frage("laeuft")[2])).toBe(1);
  });
});
