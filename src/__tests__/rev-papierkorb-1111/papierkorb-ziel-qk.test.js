// REVUE papierkorb R3 — jede Domäne, die der Server in den Papierkorb legt, hat ihre Liste.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { papierkorbZielQk, PAPIERKORB_ZIEL_QK, DOMAENE_LABEL } from "../../modules/papierkorb/logic.js";

describe("papierkorbZielQk", () => {
  it("jede Domäne des Schirms (DOMAENE_LABEL) hat mindestens eine Liste zum Neulesen", () => {
    for (const d of Object.keys(DOMAENE_LABEL)) expect(papierkorbZielQk(d).length, d).toBeGreaterThan(0);
  });
  it("jede Domäne der jüngsten Server-Kontrolle papierkorb_domaene ist abgedeckt", () => {
    const m = readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort()
      .map((f) => readFileSync("supabase/migrations/" + f, "utf8"))
      .filter((s) => /constraint papierkorb_domaene check/.test(s)).pop();
    const block = m.slice(m.lastIndexOf("constraint papierkorb_domaene check"));
    const dom = [...block.slice(0, block.indexOf(";")).matchAll(/'([a-z_]+)'/g)].map((x) => x[1]);
    expect(dom.length).toBeGreaterThan(5);
    for (const d of dom) expect(PAPIERKORB_ZIEL_QK[d], d).toBeTruthy();
  });
  it("unbekannt / leer → nichts (kein Wurf)", () => {
    expect(papierkorbZielQk(undefined)).toEqual([]);
    expect(papierkorbZielQk("gibtsnicht")).toEqual([]);
  });
});
