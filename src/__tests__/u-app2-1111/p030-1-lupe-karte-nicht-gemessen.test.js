// P030-1 (part App.jsx) — la loupe listait un signal muet (« nicht gemessen ») comme une décision à prendre.
// La part lib (globalSuche.js : `if (!e || !e.id || e.nichtGemessen) continue;`, a/fix-lib-3-1111) ne peut
// rien écarter tant que la carte `sucheEntscheidungen` d'App.jsx PERD le drapeau. Attendu : la carte le porte.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";

const karten = (liste) => ausfuehren(
  `${block("const sucheEntscheidungen=useMemo(", "[sucheOpen,menueWelt,drole]);")}\nreturn sucheEntscheidungen;`,
  { useMemo: (f) => f(), sucheOpen: true, menueWelt: {}, drole: "verwaltung", tt: (x) => x, entscheidungenFuer: () => liste });

describe("A.u-app2 · P030-1 — la carte de la loupe garde « nicht gemessen »", () => {
  it("un signal muet arrive à la loupe AVEC son drapeau ; une vraie décision sans", () => {
    const k = karten([
      { id: "unterkunft:1", text: "Unterkunft nicht gebucht — nicht gemessen", nichtGemessen: true, baustelle: "Karlsruhe Gbf" },
      { id: "antrag:2", text: "Antrag entscheiden", baustelle: "Mannheim", tag: "Mo" },
    ]);
    expect(k).toHaveLength(2);
    expect(k[0]).toMatchObject({ id: "unterkunft:1", nichtGemessen: true, titel: "Unterkunft nicht gebucht — nicht gemessen", sub: "Karlsruhe Gbf" });
    expect(k[1]).toMatchObject({ id: "antrag:2", nichtGemessen: false, titel: "Antrag entscheiden", sub: "Mannheim · Mo" });
  });
  it("témoin : loupe fermée ou monde absent → null, comme avant", () => {
    const zu = ausfuehren(`${block("const sucheEntscheidungen=useMemo(", "[sucheOpen,menueWelt,drole]);")}\nreturn sucheEntscheidungen;`,
      { useMemo: (f) => f(), sucheOpen: false, menueWelt: {}, drole: "verwaltung", tt: (x) => x, entscheidungenFuer: () => [{ id: "a" }] });
    expect(zu).toBe(null);
  });
});
