// 24.12.2026 (Z4) — 20261224000600 dans le monde PGlite : ① qui lit, qui confirme ; ② confirmer en groupe, deux fois = une fois ; ③ reprendre garde la trace ; ④ refus ; ⑤ inverse, re-aller.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, SPALTEN, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const F = "20261224000600_lohn_auszahlung_1224", lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8"), M = "2026-06";
let W; const wie = (wer, s, p) => als(W, wer, async () => (await W.query(s, p)).rows[0].r);
const lesen = (wer) => wie(wer, "select public.lohn_auszahlungen_lesen('2026-01') r"), ja = (wer, l, am = "2026-07-15", m = M) => wie(wer, "select public.lohn_auszahlung_bestaetigen($1, $2, $3::date) r", [m, l, am]), nein = (wer, l, g) => wie(wer, "select public.lohn_auszahlung_zuruecknehmen($1, $2, $3) r", [M, l, g]);
beforeAll(async () => { W = await weltAufbauen(); }, 900000); afterAll(async () => { if (W) await W.close(); });

describe(F, () => {
  it("① Lohn, Geschäftsführung et Administrator lisent ; l'Administrator seul confirme et reprend ; la table est fermée à tous", async () => {
    for (const wer of SPALTEN) {
      expect(await code(lesen(wer)), `lesen ${wer}`).toBe(["master", "chefin", "lohn"].includes(wer) ? "ok" : "42501");
      if (wer !== "master") { expect(await code(ja(wer, ["a"])), `ja ${wer}`).toBe("42501"); expect(await code(nein(wer, ["a"], "Probe")), `nein ${wer}`).toBe("42501"); }
      expect(await code(als(W, wer, () => W.query("select * from public.lohn_auszahlungen"))), `table ${wer}`).toBe("42501");
    }
    expect(await lesen("lohn")).toEqual([]);
  });
  it("② en groupe ; la même personne deux fois ne compte qu'une fois, et la première date reste", async () => {
    expect(await ja("master", ["anna-a", "bernd-b", " anna-a "])).toEqual({ neu: 2, schon: 0 });
    expect(await ja("master", ["anna-a", "cleo-c"], "2026-07-16")).toEqual({ neu: 1, schon: 1 });
    const l = await lesen("chefin"); expect(l.map((x) => [x.person, x.bezahlt_am])).toEqual([["anna-a", "2026-07-15"], ["bernd-b", "2026-07-15"], ["cleo-c", "2026-07-16"]]);
    expect(Object.keys(l[0]).filter((k) => /betrag|cent|euro|netto|brutto/i.test(k))).toEqual([]);
  });
  it("③ reprendre : la raison et la personne restent, puis une nouvelle confirmation vaut", async () => {
    expect(await nein("master", ["bernd-b"], "Überweisung kam zurück")).toEqual({ zurueck: 1 }); expect(await nein("master", ["bernd-b"], "Noch einmal")).toEqual({ zurueck: 0 });
    expect((await lesen("lohn")).find((x) => x.person === "bernd-b")).toMatchObject({ zurueck_grund: "Überweisung kam zurück" });
    expect(await ja("master", ["bernd-b"], "2026-07-20")).toEqual({ neu: 1, schon: 0 });
    const r = (await W.query("select bezahlt_am::text am, zurueck_grund g, bestaetigt_von v from public.lohn_auszahlungen where person = 'bernd-b' order by bestaetigt_ts, zurueck_ts nulls last")).rows; expect(r).toHaveLength(2); expect(r.map((x) => x.g)).toEqual(["Überweisung kam zurück", null]); expect(r[0].v).toBe(KONTEN.master.sub);
    expect((await lesen("lohn")).find((x) => x.person === "bernd-b")).toMatchObject({ bezahlt_am: "2026-07-20", zurueck_ts: null });
  });
  it("④ un jour à venir, d'avant le mois, un mois faux, personne, sans raison : refusé, rien d'écrit", async () => {
    const n = async () => (await W.query("select count(*)::int n from public.lohn_auszahlungen")).rows[0].n, vor = await n();
    for (const p of [ja("master", ["x"], "2099-01-01"), ja("master", ["x"], "2026-05-31"), ja("master", ["x"], "2026-07-15", "2026-13"), ja("master", [" "]), ja("master", null), nein("master", ["anna-a"], " ")]) expect(await code(p)).toBe("22023");
    expect(await n()).toBe(vor);
  });
  it("⑤ inverse avec des faits : la table reste, les portes partent ; re-aller les retrouve ; vide : elle part", async () => {
    const n = async () => (await lesen("lohn")).length, vor = await n(), rueck = () => W.exec(lies(`supabase/rollback/${F}_inverse.sql`)), hin = () => W.exec(lies(`supabase/migrations/${F}.sql`));
    await rueck(); expect(await code(lesen("lohn"))).toBe("42883"); await hin(); await hin(); expect(await n()).toBe(vor);
    await W.exec("delete from public.lohn_auszahlungen"); await rueck(); expect((await W.query("select to_regclass('public.lohn_auszahlungen') r")).rows[0].r).toBeNull(); await rueck(); await hin(); expect(await n()).toBe(0);
  });
});
