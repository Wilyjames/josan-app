// B.notif · AUDIT-2 S7 — la question de disponibilité mène là où l'on répond.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_TABS } from "../../modules/notifications/maZiel.js";

const quelle = readFileSync(new URL("../../lib/assistent/faktenraum.js", import.meta.url), "utf8");
describe("S7 · « Verfügbarkeit angefragt » a une cible", () => {
  it("la cloche porte ziel {tab:'profil'}, un onglet que l'app du Mitarbeiter connaît", () => {
    const bloc = quelle.slice(quelle.indexOf('typ: "verfuegbarkeit_anfrage"'), quelle.indexOf("} };", quelle.indexOf('typ: "verfuegbarkeit_anfrage"')));
    expect(bloc).toContain('ziel: { tab: "profil" }');
    expect(MA_TABS).toContain("profil");
  });
});
