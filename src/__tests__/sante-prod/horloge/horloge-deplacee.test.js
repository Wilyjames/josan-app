// ============================================================
//  SENTINELLE de l'horloge déplacée (A.q-waechter, 11.11.2026) — setup-horloge.mjs tient ce qu'il dit :
//  sans BANC_HORLOGE rien ne change ; avec, `new Date()` / `Date.now()` rendent l'instant demandé, l'horloge
//  avance, `new Date(x)` / `Date.UTC` / `instanceof` restent ceux de la maison, et PGlite (now(), current_date)
//  suit. Sans elle, un rejeu daté « vert » ne prouverait rien.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";

const SETUP = "./setup-horloge.mjs";
const DateAvant = globalThis.Date;
const envAvant = process.env.BANC_HORLOGE;
let n = 0;
const poser = async (instant) => {
  if (instant == null) delete process.env.BANC_HORLOGE; else process.env.BANC_HORLOGE = instant;
  await import(/* @vite-ignore */ `${SETUP}?essai=${++n}`);
};
afterEach(() => {
  globalThis.Date = DateAvant;
  if (envAvant == null) delete process.env.BANC_HORLOGE; else process.env.BANC_HORLOGE = envAvant;
});

describe("horloge déplacée des bancs", () => {
  it("sans BANC_HORLOGE : Date n'est pas touché", async () => {
    await poser(null);
    expect(globalThis.Date).toBe(DateAvant);
  });

  it("un instant illisible est refusé (pas de rejeu « à l'heure réelle » par mégarde)", async () => {
    await expect(poser("demain matin")).rejects.toThrow(/BANC_HORLOGE illisible/);
    expect(globalThis.Date).toBe(DateAvant);
  });

  it("avec BANC_HORLOGE : l'instant demandé, une horloge qui avance, le reste de Date inchangé", async () => {
    const cible = "2026-12-31T23:30:00.000Z";
    await poser(cible);
    const t0 = Date.now();
    expect(Math.abs(t0 - DateAvant.parse(cible))).toBeLessThan(5000);
    expect(new Date().toISOString().slice(0, 13)).toBe("2026-12-31T23");
    expect(new Date() instanceof DateAvant).toBe(true);
    expect(new DateAvant() instanceof Date).toBe(true);
    expect(new Date(2028, 1, 29).getDate()).toBe(29);
    expect(new Date("2026-03-01T00:00:00Z").getTime()).toBe(DateAvant.UTC(2026, 2, 1));
    expect(Date.UTC(2026, 2, 1)).toBe(DateAvant.UTC(2026, 2, 1));
    expect(typeof Date()).toBe("string");
    await new Promise((r) => setTimeout(r, 30));
    expect(Date.now()).toBeGreaterThan(t0);   //  elle n'est pas gelée
  });

  it("PGlite suit : now() et current_date sont ceux de l'horloge déplacée (session UTC ≠ jour de Berlin à 23:30Z)", async () => {
    await poser("2026-12-31T23:30:00.000Z");
    const db = new PGlite();
    try {
      await db.exec("set timezone to 'UTC'");
      const r = (await db.query("select current_date::text utc, (now() at time zone 'Europe/Berlin')::date::text berlin")).rows[0];
      expect(r).toEqual({ utc: "2026-12-31", berlin: "2027-01-01" });
    } finally { await db.close(); }
  }, 60000);
});
