//  PLANSPIEL 1222 · K7 — migrations 20261222180700 puis 20261222180720 sur l'arbre ENTIER (PGlite), données inventées :
//   ① RIEN ne suspend une action de lui-même : cinq erreurs mesurées, même l'ancienne clé AN, le niveau reste (24.12, règle retirée) ;
//   ② reprendre : l'action suit de nouveau son Bereich ; ③ ce qui a été mesuré DEPUIS le dernier changement ;
//   ④ droits : Geschäftsführung seule écrit ; hors bureau, rien ; ⑤ pose ×2, inverse ×2, repose.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261222180720_autopilot_aussetzen_weg_1224.sql"), INV = lies("supabase/rollback/20261222180720_autopilot_aussetzen_weg_1224_inverse.sql");
const KEY = "zwilling:aussetzen_1222"; let W, A, B;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`); }
    const r = (await q(sql, p))[0].r; await W.exec("commit"); return r;
  } catch (e) { await W.exec("rollback"); return String(e.code); }
};
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const messen = async (id, ...l) => { for (const e of l) await als("service", "select public.zwilling_autonomie_messen($1, $2) r", [id, e]); };
const stufe = async (id) => (await q("select public.zwilling_autonomie_stufe($1) s", [id]))[0].s;
const eigen = async (id) => { const r = await q("select stufe from public.zwilling_autonomie where katalog_id = $1", [id]); return r.length ? r[0].stufe : null; };
const folgt = (k, id) => als(k, "select public.zwilling_autonomie_folgt_bereich($1, 'Banc') r", [id]);
const lesen = (k) => als(k, "select public.zwilling_autonomie_seit_lesen() r"), zeile = async (id) => (await lesen("chefin")).zeilen.find((x) => x.id === id) || null;
const reste = async () => (await q("select (select count(*) from pg_trigger where tgname = 'zwilling_aussetzen_1222')::int t, (select count(*) from pg_proc where proname like 'zwilling_aussetzen_1222%')::int f, (select count(*) from pg_proc where proname in ('zwilling_autonomie_folgt_bereich','zwilling_autonomie_seit_lesen'))::int b"))[0];
const letzte = async (id) => (await q("select vorher, nachher, von, von_profil, grund from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1 order by id desc limit 1", [id]))[0];

describe("K7 · AU-6.9 : mesuré depuis le dernier changement, et rien qui suspende", () => {
  beforeAll(async () => {
    W = await weltAufbauen(); W = W.db || W;
    await schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", [KEY]: "an" });
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version) values ('global', 4, 900)");
    const l = await q("select k.id, k.domaene d, k.modul m, public.zwilling_autonomie_stufe(k.id) s from public.zwilling_katalog k where k.art = 'aktion' order by k.id"), frei = l.filter((x) => x.s === 4 && x.d !== "geld" && x.m !== "geld" && x.m !== "lohn" && x.d !== "lohn");
    [A, B] = frei.map((x) => x.id);
  }, 240000);
  afterAll(async () => { if (W && W.close) await W.close(); });

  it("① cinq erreurs, l'ancienne clé AN : le niveau reste, le journal aussi", async () => { await messen(A, "fehler", "fehler", "fehler", "fehler", "fehler"); expect(await stufe(A)).toBe(4); expect(await eigen(A)).toBe(null); expect(await zeile(A)).toBe(null); expect(await letzte(A)).toBe(undefined); expect(await reste()).toEqual({ t: 0, f: 0, b: 2 }); });
  it("②③ changer, mesurer, reprendre : la Leitung lit ce qui a suivi ; l'action suit de nouveau son Bereich", async () => {
    await als("chefin", "select public.zwilling_autonomie_setzen($1, 3, 'Banc') r", [B]); await messen(B, "ausgefuehrt", "fehler", "fehler");
    expect(await stufe(B)).toBe(3); const z = await zeile(B); expect(z).toMatchObject({ vorher: 4, ausgefuehrt: 1, korrigiert: 0, fehler: 2 }); expect(Object.keys(z)).not.toContain("ausgesetzt"); expect(Object.keys(await lesen("chefin"))).toEqual(["zeilen"]);
    expect(await folgt("chefin", B)).toEqual({ id: B, stufe: 4, vorher: 3, wie_bereich: true }); expect(await eigen(B)).toBe(null); expect(await zeile(B)).toMatchObject({ ausgefuehrt: 0, fehler: 0 }); expect(await letzte(B)).toMatchObject({ nachher: { stufe: 4, wie_bereich: true }, von_profil: "chefin" });
    expect(await folgt("chefin", B)).toMatchObject({ stufe: 4, vorher: 4 });
  });
  it("④ droits : la Geschäftsführung seule écrit, le reste est refusé", async () => {
    for (const k of Object.keys(KONTEN).filter((x) => x !== "chefin")) expect(await folgt(k, B), k).toMatch(/^[0-9A-Z]{5}$/);
    expect(await folgt("anon", B)).toBe("42501"); expect(await lesen("anon")).toBe("42501"); expect(await folgt("chefin", "gibt_es_nicht")).toBe("22023");
  });
  it("⑤ pose ×2 ; inverse ×2 rend l'état d'avant ; repose : de nouveau rien qui suspende, les données restent", async () => {
    const n = async () => (await q("select count(*)::int n from public.zwilling_autonomie_messung"))[0].n, vor = await n();
    await W.exec(MIG); await W.exec(MIG); expect(await reste()).toEqual({ t: 0, f: 0, b: 2 }); await W.exec(INV); await W.exec(INV); expect(await reste()).toEqual({ t: 1, f: 2, b: 2 }); expect((await lesen("chefin")).an).toBe(true);
    await W.exec(MIG); expect(await reste()).toEqual({ t: 0, f: 0, b: 2 }); await messen(A, "fehler", "fehler"); expect(await stufe(A)).toBe(4); expect(await n()).toBe(vor + 2);
  });
});
