// FIX-TEAM · r35 ① (rouge sur le train) — la ligne d'une Baustelle sans message nomme ses collègues de Schicht
//  (E1, comme MaChat : « Nur du auf dieser Baustelle. » sinon). Sans cela, « Bert » disparaissait de Team en viewAs ET
//  en session MA (le banc r35 rend le vrai écran : src/__tests__/w4/r35-view-as-ma-gleich-ma-sitzung.test.jsx).
//  Mutants : T-kollegen (vorschau "" sans message) ROUGE ; T-letzte (les collègues écrasent le dernier message) ROUGE.
import { describe, it, expect } from "vitest";
import { chatsZeilen } from "../chatsZeilen.js";

const bau = (teamOhneMich) => ({ id: "s1", baustelle: "Nord 1", teamOhneMich });
const zeile = (b, letzte = {}) => chatsZeilen({ baustellen: [b], letzte }).find((z) => z.art === "bau");

describe("Team MA · la Baustelle nomme ses collègues", () => {
  it("sans message : « Mit Bert, Carla »", () => {
    expect(zeile(bau([{ name: "Bert Beispiel" }, { name: "Carla Clever" }])).vorschau).toBe("Mit Bert, Carla");
  });
  it("seul sur la Baustelle : le mot de MaChat", () => {
    expect(zeile(bau([])).vorschau).toBe("Nur du auf dieser Baustelle.");
  });
  it("avec un message : le dernier message reste l'aperçu", () => {
    const z = zeile(bau([{ name: "Bert Beispiel" }]), { s1: { von: "MA-17", text: "Signalhorn fehlt", ts: "2026-11-09T06:58:00Z" } });
    expect(z.vorschau).toContain("Signalhorn fehlt");
    expect(z.vorschau).not.toContain("Mit Bert");
  });
});
