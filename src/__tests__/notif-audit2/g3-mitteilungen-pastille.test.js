// B.notif · AUDIT-2 G3 — une ligne « nachricht » ne remplit pas deux pastilles.
// 3 messages non lus d'une même personne : « Nachrichten 3 », et « Anfragen 0 ». DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { warteschlangeZahlen } from "../../modules/mitteilungen/warteschlange.js";

const quelle = readFileSync(new URL("../../modules/mitteilungen/components/MitteilungenZentrale.jsx", import.meta.url), "utf8");

describe("G3 · Mitteilungen : la pastille Anfragen ne compte pas les messages", () => {
  it("la recette : 1 ligne nachricht (ungelesen 3) → anfragen 0, nachrichten 3", () => {
    const z = warteschlangeZahlen([{ art: "nachricht", ungelesen: 3, maName: "Testperson A", prioritaet: 1 }]);
    expect(z.anfragen).toBe(0);
    expect(z.ungeleseneNachrichten).toBe(3);
  });
  it("l'écran passe `zahlen.anfragen`, pas `zahlen.gesamt`, à la pastille Anfragen", () => {
    expect(quelle).toContain("zahlen={{ anfragen: zahlen.anfragen, nachrichten: zahlen.ungeleseneNachrichten }}");
  });
});
