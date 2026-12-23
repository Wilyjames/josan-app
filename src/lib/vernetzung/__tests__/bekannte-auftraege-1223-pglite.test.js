// ============================================================
//  23.12.2026 — 20261223130000_zwilling_auftraege_schluessel_lesen_1223.sql dans le monde PGlite (toutes les migrations) :
//   ① exécuteurs AUS → 55000 ; ② bureau : seulement les clés demandées qui ont un ordre, le brouillon seulement pour un Ja en attente,
//   la même réponse que zwilling_auftrag_anlegen pour l'état et le niveau ; rien n'est écrit ; ③ Mitarbeiter et anon refusés comme pour
//   anlegen ; ④ plus de 1000 clés refusé, liste vide ou absente = [] ; ⑤ inverse puis re-aller.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../../../__tests__/m2-s-droits/_welt.js";

const F = "20261223130000_zwilling_auftraege_schluessel_lesen_1223";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const HIN = lies(`supabase/migrations/${F}.sql`), ZURUECK = lies(`supabase/rollback/${F}_inverse.sql`);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const lesen = (wer, keys) => als(W, wer, () => W.query("select public.zwilling_auftraege_schluessel_lesen($1::text[]) r", [keys]));
const E = { baustelle: "B-7", naechte: 3 };

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "aus", "zwilling:regler_1213": "an" });
  for (const [k, st, s] of [["probe:1", "wartet_ja", 3], ["probe:2", "vorschlag", 2], ["probe:3", "ausgefuehrt", 3], ["probe:fremd", "wartet_ja", 3]])
    await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ($1, 'b.bett', 'B.plan', null, $2::jsonb, $3, $4)", [k, JSON.stringify(E), s, st]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("zwilling_auftraege_schluessel_lesen", () => {
  it("① exécuteurs AUS : 55000", async () => { expect(await code(lesen("chefin", ["probe:1"]))).toBe("55000"); });
  it("② bureau : les ordres connus de ces clés, rien d'autre, rien d'écrit", async () => {
    await schalter({ "vernetzung:ausfuehrer_1217": "an" });
    const vorher = await q("select count(*)::int n, max(updated_at) t from public.zwilling_auftraege").catch(() => q("select count(*)::int n from public.zwilling_auftraege"));
    const r = (await lesen("chefin", ["probe:1", "probe:2", "probe:3", "probe:9"])).rows[0].r.sort((a, b) => a.schluessel.localeCompare(b.schluessel));
    expect(r.map((x) => [x.schluessel, x.status, x.stufe])).toEqual([["probe:1", "wartet_ja", 3], ["probe:2", "vorschlag", 2], ["probe:3", "ausgefuehrt", 3]]);
    expect(r[0].entwurf).toEqual(E); expect(r[1].entwurf).toBeUndefined(); expect(r[2].entwurf).toBeUndefined(); expect(r.every((x) => typeof x.id === "string")).toBe(true);
    expect(await q("select count(*)::int n, max(updated_at) t from public.zwilling_auftraege").catch(() => q("select count(*)::int n from public.zwilling_auftraege"))).toEqual(vorher);
  });
  it("③ Mitarbeiter et anon refusés, comme pour anlegen", async () => {
    const anlegen = (wer) => code(als(W, wer, () => W.query("select public.zwilling_auftrag_anlegen('b.bett', 'B.plan', null, '{}'::jsonb, 2, 'probe:x')")));
    expect(await code(lesen("ma", ["probe:1"]))).toBe("42501"); expect(await anlegen("ma")).toBe("42501");
    expect(await code(lesen("anon", ["probe:1"]))).toBe("42501");
  });
  it("④ vide, absent, trop grand", async () => {
    expect((await lesen("chefin", [])).rows[0].r).toEqual([]); expect((await lesen("chefin", null)).rows[0].r).toEqual([]);
    expect(await code(lesen("chefin", Array.from({ length: 1001 }, (_, i) => `k${i}`)))).toBe("22023");
  });
  it("⑤ inverse, puis re-aller", async () => {
    await W.exec(ZURUECK); expect(await code(lesen("chefin", ["probe:1"]))).toBe("42883");
    await W.exec(HIN); expect(await code(lesen("chefin", ["probe:1"]))).toBe("ok");
  });
});
