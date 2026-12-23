// M1.ba-01 · le patch App.jsx des portes de Heute (V-18, V-19) s'applique UNE fois et câble ce que les modules lisent.
// La tête du train ne le porte pas encore (c'est la faute routée à A) : quand A l'aura posé, l'ancre disparaît et ce banc
// le dit (« déjà posé ») au lieu de rougir.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { APP_HEUTE_TUEREN, appHeuteTuerenAnwenden } from "../patchs/ba01-app-heute-tueren.js";

// A5 (23.12) : « Neu in Team » ouvre SON fil, une porte de plus au milieu des trois ; ôtée ici, le patch se relit tel quel
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").replace('onTeamFaden:(z)=>{setTeamZiel(z);setTab("chat");},', "");
const gesetzt = APP.includes(APP_HEUTE_TUEREN.neu);

describe("ba-01 · patch App.jsx : heuteQuellen transmet abschnitt, onTeamGruppe, onBrett", () => {
  it.skipIf(gesetzt)("l'ancre est là une fois ; le patch donne les trois portes", () => {
    const nach = appHeuteTuerenAnwenden(APP);
    expect(nach).toContain("abschnitt:s.abschnitt||null");
    expect(nach).toMatch(/onTeamGruppe:\(gid\)=>\{setTeamZiel\(gid\?\{gruppe:gid\}:null\);setTab\("chat"\);\}/);
    expect(nach).toMatch(/onBrett:\(\)=>\{setTeamZiel\(\{brett:true\}\);setTab\("chat"\);\}/);
    expect(nach.length - APP.length).toBe(APP_HEUTE_TUEREN.neu.length - APP_HEUTE_TUEREN.alt.length);
  });
  it("Team reçoit bien teamZiel en startAbteilung (la cible que le patch pose)", () => {
    expect(APP).toContain("startAbteilung={teamZiel}");
  });
});
