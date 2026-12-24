// A5 (24.12.2026) · 20261223540300 (Lesejournal : clé éteinte, la nuit n'efface rien) et 20261223540400 (Rechte je Baustelle : trace d'une écriture directe). Arbre entier, données inventées.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";

const M = (f) => fs.readFileSync(`supabase/migrations/${f}.sql`, "utf8"), INV = (f) => fs.readFileSync(`supabase/rollback/${f}_inverse.sql`, "utf8");
const NACHT = "20261223540300_lesejournal_nacht_aus_1224", SPUR = "20261223540400_rechte_baustelle_spur_direkt_1224", EL = KONTEN.einsatzleiter.sub, TL = KONTEN.teamleiter.sub;
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const karte = (k, w) => q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || excluded.value", [k, w]);
const spur = async () => (await q("select payload p from public.event_log where typ = 'rechte.geaendert' order by id")).map((r) => r.p);
const direkt = (wer, sql, p) => als(W, wer, () => W.query(sql, p));
beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("Lesejournal, la tâche de nuit", () => {
  const zeilen = async () => (await q("select count(*)::int n from public.v2_lesejournal"))[0].n, nacht = async (an = true) => (await q("select public.v2_lesejournal_purgen($1) r", [an]))[0].r;
  const seed = () => q("insert into public.v2_lesejournal (konto, am, ansicht) values ($1, now() - interval '2 years', 'plan'), ($1, now(), 'plan')", [EL]);
  it("clé éteinte : rien d'effacé, rien au Verlauf ; allumée : comme avant ; inverse : l'ancien défaut revient ; rejouable", async () => {
    await seed(); await q("insert into public.app_config (key, value) values ('v2_lesejournal', '{\"monate\": 6}') on conflict (key) do update set value = excluded.value");
    for (const w of ["aus", "ein", ""]) { await karte("concept:v2_lesejournal_1222", w); expect(await nacht(), w).toEqual({ aus: true }); expect(await nacht(false), w).toEqual({ aus: true }); }
    expect(await zeilen()).toBe(2); expect((await q("select count(*)::int n from public.event_log where aktion = 'v2_lesejournal_purge'"))[0].n).toBe(0);
    await karte("concept:v2_lesejournal_1222", "an"); expect(await nacht()).toEqual({ monate: 6, zeilen: 1 }); expect(await zeilen()).toBe(1);
    await karte("concept:v2_lesejournal_1222", "aus"); await seed(); for (let i = 0; i < 2; i++) await W.exec(INV(NACHT)); expect(await nacht()).toEqual({ monate: 6, zeilen: 1 });
    await seed(); for (let i = 0; i < 2; i++) await W.exec(M(NACHT)); expect(await nacht()).toEqual({ aus: true });
    expect(await code(direkt("master", "select public.v2_lesejournal_purgen()"))).toBe("42501");
  });
});

describe("Rechte je Baustelle, écriture directe", () => {
  it("chaque ordre direct laisse une trace par compte, sans nom de chantier ; la fonction garde sa seule trace", async () => {
    await karte("concept:v2_baustelle_rechte_1222", "an"); const n0 = (await spur()).length;
    await direkt("master", "insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ($1, 'Nord'), ($1, 'Süd'), ($2, 'Nord')", [EL, TL]);
    let s = (await spur()).slice(n0); expect(s).toHaveLength(2);
    expect(s.find((x) => x.konto === EL)).toEqual({ konto: EL, eingeschraenkt: true, anzahl: 2, von: KONTEN.master.sub, direkt: true });
    await direkt("master", "update public.v2_baustelle_sicht_1220 set baustelle = 'Ost' where user_id = $1", [TL]);
    await direkt("master", "delete from public.v2_baustelle_sicht_1220 where user_id = $1", [EL]);
    s = (await spur()).slice(n0); expect(s).toHaveLength(4); expect(s[3]).toEqual({ konto: EL, eingeschraenkt: false, anzahl: null, von: KONTEN.master.sub, direkt: true });
    await direkt("master", "delete from public.v2_baustelle_sicht_1220 where user_id = $1", [EL]); expect((await spur()).length - n0).toBe(4);   // aucune ligne touchée : aucune trace
    await direkt("master", "select public.v2_baustelle_rechte_setzen_1222($1, $2)", [EL, ["Nord"]]);
    s = (await spur()).slice(n0); expect(s).toHaveLength(5); expect(s[4]).not.toHaveProperty("direkt"); expect(JSON.stringify(s)).not.toMatch(/Nord|Süd|Ost/);
  });
  it("les droits sont ceux d'hier ; inverse puis rejouée deux fois", async () => {
    const rechte = async () => q("select grantee, privilege_type from information_schema.role_table_grants where table_name = 'v2_baustelle_sicht_1220' union all select polname::text, polcmd::text from pg_policy where polrelid = 'public.v2_baustelle_sicht_1220'::regclass order by 1, 2");
    const mit = await rechte(); expect(await code(direkt("einsatzleiter", "insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ($1, 'West')", [TL]))).toBe("42501");
    for (let i = 0; i < 2; i++) await W.exec(INV(SPUR)); expect(await rechte()).toEqual(mit); const n = (await spur()).length;
    await direkt("master", "insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ($1, 'West')", [TL]); expect((await spur()).length).toBe(n);
    for (let i = 0; i < 2; i++) await W.exec(M(SPUR)); await direkt("master", "delete from public.v2_baustelle_sicht_1220 where user_id = $1", [TL]); expect((await spur()).length).toBe(n + 1);
    expect(await code(direkt("master", "select public.v2_baustelle_sicht_spur_1224()"))).toBe("42501");
  });
});
