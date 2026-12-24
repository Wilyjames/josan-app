// AU-9.6 (24.12.2026) — 20261224000200 dans l'arbre entier des migrations : clé, droits, bornes, la garde de 661000 gardée, inverse et re-aller. Cas inventés.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../../__tests__/m2-s-droits/_welt.js";

const F = "20261224000200_frist_kunde_1224", K = "fix:frist_kunde_1222", lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const an = (k, v) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ [k]: v })]);
const setzen = (portee, ref, wert, wer = "chefin") => als(W, wer, async () => (await q("select public.zwilling_frist_setzen('objektiv', 'ln_3t', $1, $2, $3, 'werktage', 'Banc') r", [portee, ref, wert]))[0].r);
const koerper = async () => (await q("select prosrc p from pg_proc where proname = 'zwilling_frist_setzen'")).map((x) => x.p);
beforeAll(async () => { W = await weltAufbauen(); for (const k of ["zwilling:regler_1213", "zwilling:leitstand_voll_1213", "zwilling:fristen_wirken_1213"]) await an(k, "an"); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224000200", () => {
  it("un seul corps, et la garde des droits de 661000 y est toujours", async () => {
    const l = await koerper(); expect(l).toHaveLength(1); expect(l[0]).toContain("public.planspiel_wer(ich, 'planspiel.einstellen')"); expect(l[0]).toContain("'kunde'");
  });
  it("clé AUS : « kunde » refusée comme hier, les autres portées passent", async () => {
    expect(await code(setzen("kunde", "Kunde X", 4))).toBe("22023"); expect(await setzen("firma", "", 5)).toMatchObject({ wert: 5 }); expect(await setzen("projekt", "Baustelle B", 2)).toMatchObject({ wert: 2 });
  });
  it("clé AN : posée, rendue telle quelle ; droits et bornes d'hier ; l'enlever passe même clé AUS", async () => {
    await an(K, "an"); expect(await setzen("kunde", "Kunde X", 4)).toMatchObject({ wert: 4, einheit: "werktage", portee: "kunde", portee_ref: "Kunde X" });
    expect(await code(setzen("kunde", "Kunde X", 4, "ma"))).toBe("42501"); expect(await code(setzen("kunde", "", 4))).toBe("22023"); expect(await code(setzen("kunde", "x".repeat(201), 4))).toBe("22023"); expect(await code(setzen("stadt", "X", 4))).toBe("22023");
    await an(K, "aus"); expect(await code(setzen("kunde", "Kunde X", null))).not.toBe("22023"); await an(K, "an");
  });
  it("inverse deux fois : le corps d'avant, une Frist de client reste, inactive ; puis la migration deux fois", async () => {
    const neu = await koerper(); await q("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit) values ('objektiv', 'ln_3t', 'kunde', 'Kunde Y', 4, 'werktage')");
    for (let i = 0; i < 2; i += 1) await W.exec(lies(`supabase/rollback/${F}_inverse.sql`));
    const alt = await koerper(); expect(alt[0]).not.toContain("kunde"); expect(alt[0]).toContain("planspiel_wer"); expect(await code(setzen("kunde", "Kunde Y", 4))).toBe("22023"); expect(await setzen("firma", "", 6)).toMatchObject({ wert: 6 });
    expect((await q("select aktiv from public.zwilling_frist where portee_ref = 'Kunde Y'"))[0].aktiv).toBe(false);
    for (let i = 0; i < 2; i += 1) await W.exec(lies(`supabase/migrations/${F}.sql`)); expect(await koerper()).toEqual(neu);
  });
});
