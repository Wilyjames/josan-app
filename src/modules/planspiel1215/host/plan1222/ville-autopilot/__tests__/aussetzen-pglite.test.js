//  PLANSPIEL 1222 · K7 — migration 20261222180700 sur l'arbre ENTIER des migrations (PGlite), données inventées :
//   ① clé AUS : la mesure ne change aucun niveau ; ② clé AN : deux erreurs de suite → niveau 2, journal « zwilling » ; une réussite entre deux : rien ;
//   ③ reprendre : l'action suit de nouveau son Bereich ; il faut deux erreurs NOUVELLES pour suspendre encore ; ④ Lohn et Geld : jamais ;
//   ⑤ droits : Geschäftsführung seule écrit ; hors bureau, rien ; aides fermées ; ⑥ une panne garde la mesure ; ⑦ pose ×2, inverse ×2.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261222180700_autopilot_aussetzen_1222.sql"), INV = lies("supabase/rollback/20261222180700_autopilot_aussetzen_1222_inverse.sql");
const KEY = "zwilling:aussetzen_1222"; let W, A, B, G, P;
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
const letzte = async (id) => (await q("select vorher, nachher, von, von_profil, grund from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1 order by id desc limit 1", [id]))[0];

describe("K7 · AU-6.9 : suspendu après deux erreurs de suite", () => {
  beforeAll(async () => {
    W = await weltAufbauen(); W = W.db || W;
    await schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an", [KEY]: "aus" });
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version) values ('global', 4, 900)");
    const l = await q("select k.id, k.domaene d, k.modul m, public.zwilling_autonomie_stufe(k.id) s from public.zwilling_katalog k where k.art = 'aktion' order by k.id"), frei = l.filter((x) => x.s === 4 && x.d !== "geld" && x.m !== "geld" && x.m !== "lohn" && x.d !== "lohn");
    [A, B] = frei.map((x) => x.id); G = l.find((x) => x.d === "geld" && x.s >= 3).id; P = l.find((x) => x.m === "lohn").id;
  }, 240000);
  afterAll(async () => { if (W && W.close) await W.close(); });

  it("① clé AUS : cinq erreurs mesurées, le niveau reste", async () => { await messen(A, "fehler", "fehler", "fehler", "fehler", "fehler"); expect(await stufe(A)).toBe(4); expect(await eigen(A)).toBe(null); expect(await zeile(A)).toBe(null); await q("delete from public.zwilling_autonomie_messung where katalog_id = $1", [A]); });
  it("② clé AN : une erreur ne suffit pas, une réussite entre deux non plus ; deux de suite → niveau 2, journal", async () => {
    await schalter({ [KEY]: "an" }); await messen(A, "fehler"); expect(await stufe(A)).toBe(4); await messen(A, "ausgefuehrt", "fehler"); expect(await stufe(A)).toBe(4);
    await messen(A, "fehler"); expect(await stufe(A)).toBe(2); expect(await eigen(A)).toBe(2);
    expect(await letzte(A)).toEqual({ vorher: { stufe: 4, eigen: null }, nachher: { stufe: 2, ausgesetzt: true }, von: null, von_profil: "zwilling", grund: "Zweimal hintereinander nicht gelungen" });
    expect(await zeile(A)).toMatchObject({ ausgesetzt: true, eigen: null, vorher: 4, fehler: 0 }); expect(await stufe(B)).toBe(4);
    await messen(A, "fehler", "fehler"); expect(await stufe(A)).toBe(2); expect((await q("select count(*)::int n from public.zwilling_regler_verlauf where ziel = $1", [A]))[0].n).toBe(1);
  });
  it("③ reprendre : comme le Bereich ; une erreur nouvelle ne suffit pas, deux suspendent encore", async () => {
    expect(await folgt("chefin", A)).toEqual({ id: A, stufe: 4, vorher: 2, wie_bereich: true }); expect(await eigen(A)).toBe(null); expect(await zeile(A)).toMatchObject({ ausgesetzt: false, ausgefuehrt: 0, fehler: 0 });
    await messen(A, "fehler"); expect(await stufe(A)).toBe(4); expect(await zeile(A)).toMatchObject({ fehler: 1 }); await messen(A, "fehler"); expect(await stufe(A)).toBe(2);
    expect((await folgt("chefin", A)).stufe).toBe(4); expect(await folgt("chefin", A)).toMatchObject({ stufe: 4, vorher: 4 });
  });
  it("③ un niveau propre est gardé dans le journal ; le niveau 3 est suspendu aussi", async () => { await als("chefin", "select public.zwilling_autonomie_setzen($1, 3, 'Banc') r", [B]); await messen(B, "fehler", "fehler"); expect(await stufe(B)).toBe(2); expect(await zeile(B)).toMatchObject({ ausgesetzt: true, eigen: 3, vorher: 3 }); });
  it("④ Lohn et Geld : jamais touchés", async () => { const vor = [await stufe(G), await stufe(P)]; await messen(G, "fehler", "fehler", "fehler"); await messen(P, "fehler", "fehler", "fehler"); expect([await stufe(G), await stufe(P)]).toEqual(vor); expect(await eigen(G)).toBe(null); });
  it("⑤ droits : la Geschäftsführung seule écrit, le reste est refusé", async () => {
    for (const k of Object.keys(KONTEN).filter((x) => x !== "chefin")) expect(await folgt(k, B), k).toMatch(/^[0-9A-Z]{5}$/);
    expect(await folgt("anon", B)).toBe("42501"); expect(await lesen("anon")).toBe("42501"); expect(await eigen(B)).toBe(2); expect(await folgt("chefin", "gibt_es_nicht")).toBe("22023");
    for (const f of ["zwilling_aussetzen_1222_an()"]) expect(await als("chefin", `select public.${f} r`)).toBe("42501");
  });
  it("⑥ une panne de la suspension garde la mesure", async () => {
    const n = async () => (await q("select count(*)::int n from public.zwilling_autonomie_messung where katalog_id = $1", [A]))[0].n, vor = await n();
    await W.exec("alter table public.zwilling_regler_verlauf add constraint banc_zu check (von_profil <> 'zwilling') not valid"); await messen(A, "fehler", "fehler"); expect(await n()).toBe(vor + 2); expect(await stufe(A)).toBe(4);
    await W.exec("alter table public.zwilling_regler_verlauf drop constraint banc_zu");
  });
  it("⑦ pose ×2 ; inverse ×2 : la mesure marche, les niveaux et le journal restent", async () => {
    await W.exec(MIG); await W.exec(MIG); expect((await q("select count(*)::int n from pg_trigger where tgname = 'zwilling_aussetzen_1222'"))[0].n).toBe(1);
    await W.exec(INV); await W.exec(INV); await messen(A, "fehler", "fehler"); expect(await stufe(A)).toBe(4); expect(await stufe(B)).toBe(2); expect((await q("select count(*)::int n from pg_proc where proname like 'zwilling_aussetzen_1222%' or proname in ('zwilling_autonomie_folgt_bereich','zwilling_autonomie_seit_lesen')"))[0].n).toBe(0);
  });
});
