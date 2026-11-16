// HOTFIX 15.11 · wochenplan-schnell ③ — une lecture d'index en vol à la fois ; les semaines du Kraftstoff en UNE lecture groupée.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _hfIndexEinFlugFuerBank as einFlug, _hfIndexFlugFuerBank as flugLeeren } from "../../data/repositories/planung.js";

const offen = () => { let res; const p = new Promise((a) => { res = a; }); return { p, res }; };

describe("③ listWeeks : une lecture en vol, partagée", () => {
  it("① deux appels au même instant → UNE lecture, chacun sa copie", async () => {
    flugLeeren();
    const o = offen(); const lesen = vi.fn(() => o.p);
    const a = einFlug(lesen); const b = einFlug(lesen);
    o.res(["09.11-15.11.26", "16.11-22.11.26"]);
    const [ra, rb] = await Promise.all([a, b]);
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(ra).toEqual(rb); expect(ra).not.toBe(rb);
  });
  it("② lecture rendue → l'appel suivant relit (pas de cache au-delà du vol)", async () => {
    flugLeeren();
    const lesen = vi.fn(async () => ["x"]);
    await einFlug(lesen); await einFlug(lesen);
    expect(lesen).toHaveBeenCalledTimes(2);
  });
  it("③ une erreur arrive à chacun, puis la lecture suivante repart", async () => {
    flugLeeren();
    const lesen = vi.fn(async () => { throw new Error("weg"); });
    await expect(Promise.all([einFlug(lesen), einFlug(lesen)])).rejects.toThrow("weg");
    expect(lesen).toHaveBeenCalledTimes(1);
    await expect(einFlug(async () => ["ok"])).resolves.toEqual(["ok"]);
  });
  it("④ listWeeks passe par le partage ; les semaines du Kraftstoff passent par wochenLesen", () => {
    const pl = fs.readFileSync(path.resolve(__dirname, "../../data/repositories/planung.js"), "utf8");
    const i = pl.lastIndexOf("async listWeeks(");
    expect(pl.slice(i, pl.indexOf("\n  },", i))).toMatch(/_hfIndexEinFlug\(\(\) => indexMitEntscheidung\(/);
    const kh = fs.readFileSync(path.resolve(__dirname, "../../modules/kraftstoff/hooks.js"), "utf8");
    const j = kh.indexOf("export function useMeineSchichten");
    const body = kh.slice(j, kh.indexOf("\nexport function", j + 10));
    expect(body).toMatch(/await wochenLesen\(schichtWochenImFenster\(tags, ab\), \{ basis: false \}\)\.catch\(/);
    // la lecture semaine par semaine ne reste qu'en REPLI (dans le .catch de la lecture groupée)
    const k = body.indexOf("await wochenLesen(");
    expect(body.indexOf("planungRepository.readWeek(tag")).toBeGreaterThan(body.indexOf(".catch(", k));
  });
});
