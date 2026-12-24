// ============================================================
//  NACH VOLLSTÄNDIG (compte 2, lot I139, 19.12.2026 ; Z4, 24.12.2026) — le monde de src/modules/tagesbericht/__tests__/
//  vertretung-pglite.test.js s'arrête à D1 (20261125200000_tagesbericht_vertretung.sql) : toutes les migrations d'après
//  sont écartées. Jusqu'au 24.12 cette liste était écrite à la main, et chaque migration neuve faisait tomber le banc.
//  Maintenant elle se calcule ; ce contrôle garde qu'elle reste calculée, sans PGlite, en une seconde.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const BANK = fs.readFileSync("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js", "utf8");
const D1 = "20261125200000_tagesbericht_vertretung.sql";

describe("NACH de vertretung-pglite = toutes les migrations après D1", () => {
  it("D1 est dans la liste, une seule fois ; après elle, des centaines d'autres, sans doublon", () => {
    const liste = migrationsListe(), nach = liste.slice(liste.indexOf(D1) + 1);
    expect(liste.filter((f) => f === D1)).toHaveLength(1);
    expect(nach.length).toBeGreaterThan(500);
    expect(new Set(nach).size).toBe(nach.length);
  });
  it("le banc calcule la liste et l'écarte de son monde", () => {
    expect(BANK).toContain(`const MIG = "${D1}"`);
    expect(BANK).toContain("NACH = liste.slice(liste.indexOf(MIG) + 1);");
    expect(BANK).toContain("weltAufbauen({ ohne: [...DAVOR, MIG, ...NACH] })");
  });
  it("aucune migration d'après D1 n'y est plus écrite à la main", () => {
    const nach = migrationsListe().filter((f) => f > D1);
    const kopf = BANK.slice(BANK.indexOf("beforeAll("), BANK.indexOf("weltAufbauen("));
    expect(nach.filter((f) => kopf.includes(f))).toEqual([]);
  });
});
