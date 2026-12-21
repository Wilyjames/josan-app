// V2 · C2-RELECTURE (F29, lot 2, 19.12.2026) — personal/teamNachweis.js (AJOUT, clé concept:v2_equipe_1219 ; motor.js
// aktiviert non touché) : avec des droits restreints, la borne `untereSchranke` (et son texte) se calculait sur TOUS les
// témoins de manque, même ceux d'un chantier non autorisé → le lecteur de A apprenait un manque chez B. La borne ne compte
// plus que les témoins visibles. Données fictives (_welt.js). À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { teamNachweis } from "../teamNachweis.js";
import { GELESEN, person, bedarf } from "./_welt.js";

describe("concept 7.6 · relecture 2 — Untergrenze nur aus erlaubten Nachweisen", () => {
  const e = { quellen: GELESEN, bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SA", "SI"])] };
  it("Leser von A : kein Nachweis sichtbar → keine Untergrenze", () => {
    const r = teamNachweis(e, { erlaubteBaustellen: ["A"] });
    expect(r.mangelNachweise).toEqual([]);
    expect(r.schranke.untereSchranke).toBeNull();
  });
  it("ohne Einschränkung : unverändert (Untergrenze 1)", () => {
    expect(teamNachweis(e).schranke.untereSchranke).toBe(1);
  });
});
