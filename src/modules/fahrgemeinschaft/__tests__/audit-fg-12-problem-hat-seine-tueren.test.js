// ============================================================
//  27.10.2026 · audit FG n°12 — LA FG EN « PROBLEM » N'AVAIT NI « FAHRER
//  WECHSELN » NI « WIEDER AKTIVIEREN ».
//
//  Scénario : Anton manque le 10.08 ; la ronde d'actualité passe sa FG en
//  « Problem » et la cloche dit « bitte neuen Fahrer setzen ». À l'écran
//  (FgVorschlaege.jsx), la carte de cette FG ne montrait ni 🔁 « Fahrer
//  wechseln » ni ↺ « wieder aktivieren » : les deux conditions ne
//  connaissaient que « Bestätigt »/« Änderung erforderlich » et
//  « Beendet »/« Änderung erforderlich ». La cloche demandait un geste que
//  l'écran refusait.
//
//  Attendu : « Problem » ouvre les deux portes ; elles tiennent au magasin
//  (changer de conducteur puis réactiver rend une FG « Bestätigt »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(ICI, "..", "components", "FgVorschlaege.jsx"), "utf8");
/** La condition JSX qui précède le bouton d'un geste (la ligne juste avant). */
const bedingung = (geste) => {
  const i = SRC.indexOf(`data-geste="${geste}"`);
  const zeilen = SRC.slice(0, i).split("\n");
  return zeilen[zeilen.length - 2];
};

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°12 — « Problem » a ses deux portes", () => {
  it("à l'écran : 🔁 « Fahrer wechseln » et ↺ « wieder aktivieren » lisent « Problem »", () => {
    expect(bedingung("fahrer-wechseln")).toContain('f.status === "Problem"');
    expect(bedingung("wieder-aktivieren")).toContain('f.status === "Problem"');
  });

  it("au magasin : FG en Problem → nouveau conducteur → wieder aktiv", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ datum: "2026-08-10", baustelle: "Frankfurt West",
      plaetze: 4, fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }, "EL");
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Problem", "EL", "Anton fehlt");
    await fahrgemeinschaftenRepository.fahrerWechseln(fg.id, { fahrerId: "ma-c", fahrerName: "Carlo" }, "Ersatz", "EL");
    const neu = await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Bestätigt", "EL", "Carlo fährt");
    expect(neu.status).toBe("Bestätigt");
    expect(neu.fahrer).toEqual({ maId: "ma-c", name: "Carlo" });
  });
});
