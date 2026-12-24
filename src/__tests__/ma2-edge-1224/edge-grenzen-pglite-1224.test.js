// ============================================================
//  24.12.2026 (MA-2) — 20261224005000_edge_grenzen_1224, jouée sur toutes les migrations : ① trois domaines de plus au frein des fonctions Edge, les
//  anciens intacts ; ② « Erneut senden » déclenché deux fois = UN envoi ; un autre motif, un autre destinataire, un envoi en erreur ou deux minutes
//  plus tard = un vrai renvoi ; ③ la migration deux fois, l'inverse, puis la migration : les corps au caractère près.  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8");
const HIN = lies("migrations/20261224005000_edge_grenzen_1224.sql"), HER = lies("rollback/20261224005000_edge_grenzen_1224_inverse.sql");
let db; const q = async (sql, p) => (await db.query(sql, p)).rows;
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const UID = "00000000-0000-4000-8000-0000000a5000", H = ["a".repeat(64), "b".repeat(64)];
const zaehlen = async (b, max = 2) => (await q("select public.edge_drossel_zaehlen($1,$2,$3,600) r", [UID, b, max]))[0].r;
const beginnen = async (t, { art = "erneut", grund = "Datei war unlesbar", hash = H, absender = "z1@example.com", wo = "p1:w50" } = {}) => (await q(
  "select public.ln_mail_versand_beginnen('p1','2026-W50','2026-12-07','2026-12-13',$1,$2,$3,$4,2,$5::jsonb,null,$6::text[]) r",
  [art === "erneut" ? `${wo}|erneut|${t}` : wo, art, grund, absender, JSON.stringify([{ dok_id: "d1", version: 1, nummer: "F-2026-0001", datei_id: "dokp-1" }]), hash]))[0].r;
const stand = async (id, sql) => q(`update public.ln_mail_versand set ${sql} where id = $1`, [id]);
const FORM = "select pg_get_functiondef('public.ln_mail_versand_beginnen(text,text,date,date,text,text,text,text,integer,jsonb,uuid,text[])'::regprocedure) a, pg_get_functiondef('public.edge_drossel_zaehlen(uuid,text,integer,integer)'::regprocedure) b, (select pg_get_constraintdef(oid) from pg_constraint where conname='edge_drossel_bereich_check') c";

beforeAll(async () => {
  db = await basisAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:mail_ms_1203":"an"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value,'{}'::jsonb) || excluded.value`);
  await q("insert into public.app_state (key, value) values ('state:dokumente', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify([{ id: "d1", vorlage: "LNW-INFRAGO", version: 1,
    anr: "A1", zeitraum: { von: "2026-12-07" }, lnNummer: "F-2026-0001", zustand: "gesendet", entscheidungen: [{ art: "freigabe", am: "2026-12-08T10:00:00Z", von: "x", version: 1, nachher: { dateiId: "dokp-1" } }] }])]);
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("① le frein", () => {
  it("les trois domaines comptent, les anciens aussi, un inconnu est refusé", () => probe(async () => {
    for (const b of ["ln_mail", "backfill", "lexoffice_pruefen", "assistent_ki", "kartenlink", "notify", "admin_accounts", "konfig", "teamchat"])
      expect([await zaehlen(b), await zaehlen(b), await zaehlen(b)], b).toEqual([true, true, false]);
    await expect(zaehlen("fremd")).rejects.toThrow(/ungültige/);
  }));
});

describe("② « Erneut senden »", () => {
  it("deux fois de suite : un seul envoi, en cours ou juste parti", () => probe(async () => {
    const a = await beginnen(1); expect(a.neu).toBe(true); expect(await beginnen(2)).toEqual({ id: a.id, neu: false, status: "laeuft" });
    await stand(a.id, "status='gesendet', gesendet_am=now()"); expect(await beginnen(3)).toEqual({ id: a.id, neu: false, status: "gesendet" });
    expect((await q("select count(*)::int n from public.ln_mail_versand"))[0].n).toBe(1);
  }));
  it("un vrai renvoi part : autre motif, autre destinataire, autre expéditeur, autre contenu, échec, deux minutes passées", () => probe(async () => {
    const a = await beginnen(1); await stand(a.id, "status='gesendet', gesendet_am=now()");
    for (const o of [{ grund: "Kunde bittet erneut" }, { hash: [H[0]] }, { absender: "z2@example.com" }, { wo: "p1:w50b" }]) expect((await beginnen(9, o)).neu, JSON.stringify(o)).toBe(true);
    const b = await beginnen(10, { grund: "drei" }); await stand(b.id, "status='fehler'"); expect((await beginnen(11, { grund: "drei" })).neu).toBe(true);
    await stand(a.id, "gesendet_am=now()-interval '3 minutes'"); expect((await beginnen(12)).neu).toBe(true);
  }));
  it("l'envoi normal, avant et après : inchangé", () => probe(async () => {
    const a = await beginnen(0, { art: "manuell", grund: null }); expect(a.neu).toBe(true); expect((await beginnen(0, { art: "manuell", grund: null })).neu).toBe(false);
    await stand(a.id, "status='fehler'"); expect(await beginnen(0, { art: "manuell", grund: null })).toMatchObject({ id: a.id, neu: true, wieder: true });
  }));
});

describe("③ rejouer, revenir", () => {
  it("deux fois la migration ; l'inverse ; la migration : les mêmes corps ; service_role seul", () => probe(async () => {
    const neu = (await q(FORM))[0]; await db.exec(HIN); expect((await q(FORM))[0]).toEqual(neu);
    await zaehlen("ln_mail"); await db.exec(HER); const alt = (await q(FORM))[0]; expect(JSON.stringify(alt)).not.toMatch(/lexoffice_pruefen|MA-2 1224/); await db.exec(HER);
    expect((await q("select pg_get_functiondef('public.edge_drossel_zaehlen(uuid,text,integer,integer)'::regprocedure) ~ '433740 A21' x"))[0].x).toBe(true);
    expect((await beginnen(1)).neu && (await beginnen(2)).neu).toBe(true);   // le défaut d'avant : deux envois
    await db.exec(HIN); expect((await q(FORM))[0]).toEqual(neu);
    for (const r of ["anon", "authenticated"]) expect((await q(`select has_function_privilege('${r}','public.ln_mail_versand_beginnen(text,text,date,date,text,text,text,text,integer,jsonb,uuid,text[])','EXECUTE') x`))[0].x).toBe(false);
  }));
});
