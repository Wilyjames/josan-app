// T6 : le côté app pour la page statique de la ville. Aucune vraie fenêtre, aucun réseau.
import { describe, it, expect } from "vitest";
import { gelerntAnschliessen, gelerntFuerStadt, GELERNT_OEFFNEN, GELERNT_ANTWORT } from "../stadtAnschluss.js";

const welt = () => {
  const hoerer = [], post = [], seite = { postMessage: (d, o) => post.push([d, o]) };
  const fenster = { location: { origin: "https://app.test" }, addEventListener: (_, f) => hoerer.push(f), removeEventListener: (_, f) => hoerer.splice(hoerer.indexOf(f), 1) };
  return { hoerer, post, seite, fenster };
};
describe("gelerntAnschliessen", () => {
  it("la page demande : l'app ouvre et répond ok ; un autre expéditeur, une autre origine, un autre message : rien", async () => {
    const W = welt(); let n = 0;
    const ab = gelerntAnschliessen({ rahmen: () => W.seite, fenster: W.fenster, oeffnen: async () => { n++; return true; }, an: () => true });
    await W.hoerer[0]({ origin: "https://app.test", source: W.seite, data: { art: GELERNT_OEFFNEN } });
    expect([n, W.post]).toEqual([1, [[{ art: GELERNT_ANTWORT, ok: true }, "https://app.test"]]]);
    await W.hoerer[0]({ origin: "https://boese.test", source: W.seite, data: { art: GELERNT_OEFFNEN } });
    await W.hoerer[0]({ origin: "https://app.test", source: {}, data: { art: GELERNT_OEFFNEN } });
    await W.hoerer[0]({ origin: "https://app.test", source: W.seite, data: { art: "josan-frage" } });
    expect([n, W.post.length]).toEqual([1, 1]);
    ab(); expect(W.hoerer).toEqual([]);
  });
  it("clé éteinte ou ouverture ratée : ok false, dit à la page", async () => {
    const W = welt(); let n = 0;
    gelerntAnschliessen({ rahmen: () => W.seite, fenster: W.fenster, oeffnen: async () => { n++; return true; }, an: () => false });
    await W.hoerer[0]({ origin: "https://app.test", source: W.seite, data: { art: GELERNT_OEFFNEN } });
    expect([n, W.post[0][0]]).toEqual([0, { art: GELERNT_ANTWORT, ok: false }]);
    const V = welt(); gelerntAnschliessen({ rahmen: () => V.seite, fenster: V.fenster, oeffnen: async () => { throw new Error("x"); }, an: () => true });
    await V.hoerer[0]({ origin: "https://app.test", source: V.seite, data: { art: GELERNT_OEFFNEN } });
    expect(V.post[0][0].ok).toBe(false);
  });
});
describe("gelerntFuerStadt : le champ pour la page", () => {
  it("le nombre du lecteur unique ; clé éteinte, pas lu, pas de profil : null", async () => {
    const leser = { holen: async () => ({ zahl: 12, gelesen: ["erfahrung"] }) };
    expect(await gelerntFuerStadt({ profil: "chefin" }, leser, () => true)).toEqual({ an: true, n: 12 });
    expect(await gelerntFuerStadt({ profil: "chefin" }, leser, () => false)).toBe(null);
    expect(await gelerntFuerStadt({}, leser, () => true)).toBe(null);
    expect(await gelerntFuerStadt({ profil: "chefin" }, { holen: async () => ({ zahl: 0, gelesen: [] }) }, () => true)).toBe(null);
    expect(await gelerntFuerStadt({ profil: "chefin" }, { holen: async () => { throw new Error("aus"); } }, () => true)).toBe(null);
  });
});
