// S1 (24.12.2026) — Durchführung : « … übereinstimmende gesammelt feststellen » est de nouveau à sa place (1525, il était à 2842).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { neuUntenCss } from "../neuUnten1221.jsx";

const zeilen = neuUntenCss().split("\n");
const KARTE = '[data-anker="zwilling.durchfuehrung-abgleich"]', KNOPF = '[data-anker="zwilling.gesammelt-feststellen"]';

describe("Durchführung : la carte avec son bouton de travail reste en haut", () => {
  it("la règle existe, et vient après celle qui descend les cartes", () => {
    const unten = zeilen.findIndex((z) => z.startsWith(".content .kf-lt>:is(") && z.endsWith("{order:1}"));
    const oben = zeilen.findIndex((z) => z === `.content .kf-lt>${KARTE}:has(${KNOPF}){order:0}`);
    expect(unten).toBeGreaterThan(-1);
    expect(oben).toBeGreaterThan(unten);
  });
  it("la carte sans son bouton reste une information : en bas", () => {
    expect(zeilen.filter((z) => z.includes(KARTE)).every((z) => z.includes(`:has(${KNOPF})`))).toBe(true);
  });
  it("les deux repères existent dans l'écran", () => {
    const q = readFileSync(join(new URL(".", import.meta.url).pathname, "../../modules/zwillingRegler/verhalten/PlanIstAbgleich.jsx"), "utf8");
    expect(q).toContain('data-anker="zwilling.durchfuehrung-abgleich"');
    expect(q).toContain('data-anker="zwilling.gesammelt-feststellen"');
  });
});
