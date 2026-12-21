// 09.11.2026 · FIX-TEAM (prod) — ouvrir un fil Baustelle depuis la ligne OU le héros ouvre LE fil de la ligne.
//  ① ligne de chatsZeilen (id « bau:<konvId> ») → schichtKonvId reçoit id = konvId (kv : le même fil que l'aperçu) ;
//  ② héros (konvId seul) → le titre de la ligne ; ③ archivé suit la ligne ; ④ sans konvId → null ;
//  ⑤ TeamMaB1 passe par schichtZumOeffnen (plus de `{ id: z.konvId, ...b }`).
//  MUTANT : `{ id: konvId, ...zeile }` (l'ancien ordre) → ① ROUGE (id « bau:… »).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schichtZumOeffnen } from "../schichtOeffnen.js";
import { chatsZeilen } from "../chatsZeilen.js";
import { chatRepository } from "../../chat/repository.js";

const liste = chatsZeilen({ baustellen: [{ id: "b_09-11-15-11-26_b0", baustelle: "Kaiserslautern Hbf" }, { id: "b_x", baustelle: "Alt", archiviert: true }],
  unread: {}, letzte: { "b_09-11-15-11-26_b0": { von: "Arvid Brachfeld", text: "Wetter soll passen.", ts: "2026-11-08T10:00:00Z" } } });

describe("Team MA · ouvrir un fil Baustelle", () => {
  it("① depuis la ligne : le fil de l'aperçu", async () => {
    const z = liste.find((r) => r.art === "bau" && r.konvId === "b_09-11-15-11-26_b0");
    expect(z.id).toBe("bau:b_09-11-15-11-26_b0");
    const o = schichtZumOeffnen(z, liste);
    expect(o.schicht.id).toBe("b_09-11-15-11-26_b0");
    expect(await chatRepository.schichtKonvId(o.schicht)).toBe("b_09-11-15-11-26_b0");
  });
  it("② depuis le héros : titre de la ligne", () => {
    expect(schichtZumOeffnen({ art: "bau", konvId: "b_09-11-15-11-26_b0" }, liste)).toMatchObject({ titel: "Kaiserslautern Hbf", schicht: { id: "b_09-11-15-11-26_b0" } });
  });
  it("③ archivé suit la ligne", () => { expect(schichtZumOeffnen({ art: "bau", konvId: "b_x" }, liste).archiviert).toBe(true); });
  it("④ sans konvId : null", () => { expect(schichtZumOeffnen({ art: "bau" }, liste)).toBeNull(); });
  it("⑤ TeamMaB1 passe par schichtZumOeffnen", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../TeamMaB1.jsx"), "utf8");
    expect(src).toMatch(/schichtZumOeffnen\(z, zeilen\)/);
    expect(src).not.toMatch(/\{ id: z\.konvId, \.\.\.b \}/);
  });
});
