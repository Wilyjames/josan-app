// MA v22 · t-1 — les deux puces de la carte « Noch bei mir » (lecture seule, champs optionnels).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kartenPuces } from "../maKartenPuces.js";

describe("kartenPuces", () => {
  it("sans champ : aucune puce (rien n'est inventé)", () => {
    expect(kartenPuces({ name: "Handlampe", menge: 2, seit: "2026-11-02T06:20:00Z" })).toEqual([]);
    expect(kartenPuces(null)).toEqual([]);
  });
  it("rueckgabeBis valide : « zurück bis … », ton ambre", () => {
    const p = kartenPuces({ rueckgabeBis: "2026-11-13T12:00:00Z" });
    expect(p).toEqual([{ art: "frist", text: "zurück bis Fr., 13.11.", ton: "amber" }]);
  });
  it("rueckgabeBis illisible : pas de puce", () => {
    expect(kartenPuces({ rueckgabeBis: "pas une date" })).toEqual([]);
  });
  it("abholungAngefragt : « Abholung angefragt », ton bleu, après la frist", () => {
    const p = kartenPuces({ rueckgabeBis: "2026-11-13T12:00:00Z", abholungAngefragt: true });
    expect(p.map((x) => x.art)).toEqual(["frist", "abh"]);
    expect(p[1]).toEqual({ art: "abh", text: "Abholung angefragt", ton: "blue" });
  });
  it("le module n'écrit rien", () => {
    const q = readFileSync(new URL("../maKartenPuces.js", import.meta.url), "utf8");
    expect(q).not.toMatch(/repository|supabase|rpc|fetch|localStorage/i);
  });
});
