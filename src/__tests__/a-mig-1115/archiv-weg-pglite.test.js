// ============================================================
//  HOTFIX 20261113433840 (A.mig, 15.11.2026) · ARCHIVAGE DES SEMAINES RETIRÉ (serveur).
//  Ordre du propriétaire (DECISIONS 06:20Z ③). Le monde est construit SANS 433840, puis
//  433840 est jouée dans le banc : on compare avant / après.
//    ① plan_woche_schreiben(_monat_vorher) : le bloc de la garde T21 (431170 + 432890) sort
//      À L'OCTET ; rien d'autre ne change ; plus aucune trace de « woche_archiviert » ;
//    ② plan_woche_archivieren : refus « archiv_entfernt », RIEN n'est écrit, même interrupteur AN ;
//    ③ la restauration par la corbeille (teil 'woche') est intacte ;
//    ④ droits inchangés ;
//    ⑤ rejouable (2e passage : rien ne change) ;
//    ⑥ la migration : ni DELETE, ni DROP, ni TRUNCATE ; ne touche ni Kraftstoff ni documents.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113433840_archiv_weg_plan_woche.sql";
const SQL = fs.readFileSync(path.join("supabase/migrations", DATEI), "utf8");
const FN = ["public.plan_woche_schreiben(text,jsonb,jsonb)", "public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)"];
const START = "  /* 20261112431170 T21 : une semaine archivée ne s'écrit plus */\n";
const ENDE = "    return jsonb_build_object('ok', false, 'code', 'woche_archiviert', 'kaesten', '[]'::jsonb, 'tag', btrim(coalesce(p_tag, '')));\n  end if;\n";
let db, vorher = {}, nachher = {}, rechteVorher, rechteNachher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const def = async (fn) => (await q("select case when to_regprocedure($1) is null then null else pg_get_functiondef(to_regprocedure($1)) end d", [fn]))[0].d;
const rechte = async () => (await q(`select p.oid::regprocedure::text f, coalesce(p.proacl::text, '') acl from pg_proc p
  where p.proname in ('plan_woche_schreiben', 'plan_woche_schreiben_monat_vorher', 'plan_woche_archivieren', 'papierkorb_wiederherstellen_innen') order by 1`));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== DATEI) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const f of [...FN, "public.papierkorb_wiederherstellen_innen(uuid)"]) vorher[f] = await def(f);
  rechteVorher = await rechte();
  await db.exec(SQL);
  for (const f of [...FN, "public.papierkorb_wiederherstellen_innen(uuid)"]) nachher[f] = await def(f);
  rechteNachher = await rechte();
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("433840 · l'archivage des semaines sort du serveur", () => {
  it("① la garde T21 sort à l'octet de la fonction qui la portait ; rien d'autre ne change", () => {
    const traeger = FN.filter((f) => vorher[f] && vorher[f].includes(START));
    expect(traeger, "la garde T21 existe avant 433840 dans exactement une fonction").toHaveLength(1);
    const f = traeger[0];
    const a = vorher[f].indexOf(START);
    const e = vorher[f].indexOf(ENDE, a);
    expect(e).toBeGreaterThan(a);
    expect(vorher[f]).toContain("/* 20261113432520");   // la garde élargie de 432890 était là
    expect(nachher[f]).toBe(vorher[f].slice(0, a) + vorher[f].slice(e + ENDE.length));
    for (const g of FN) {
      if (!nachher[g]) continue;
      expect(nachher[g]).not.toContain("woche_archiviert");
      expect(nachher[g]).not.toContain("/* 20261112431170");
      expect(nachher[g]).not.toContain("planung:archivierte_woche_gesperrt");
      if (g !== f) expect(nachher[g]).toBe(vorher[g]);
    }
  });

  it("② plan_woche_archivieren : refus archiv_entfernt, rien n'est écrit, même interrupteur AN", async () => {
    await q("insert into public.app_config (key, value) values ('read_from', '{\"planung:woche_archivieren\":\"an\",\"planung:archivierte_woche_gesperrt\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
    const stand = async () => JSON.stringify(await q(`select
      (select count(*) from public.papierkorb) k, (select count(*) from public.plan_wochen where deleted_at is not null) w,
      (select count(*) from public.event_log) v, (select value from public.app_state where key = 'plan:index') i`));
    const s0 = await stand();
    const r = (await q("select public.plan_woche_archivieren('09.11-15.11.26', 'banc') r"))[0].r;
    expect(r).toEqual({ ok: false, grund: "archiv_entfernt", tag: "09.11-15.11.26" });
    expect(await stand()).toBe(s0);
    expect((await q("select prosrc from pg_proc where oid = 'public.plan_woche_archivieren(text,text)'::regprocedure"))[0].prosrc)
      .not.toMatch(/insert|update|delete|plan_wochen|papierkorb/i);
    await q("update public.app_config set value = value - 'planung:woche_archivieren' - 'planung:archivierte_woche_gesperrt' where key = 'read_from'");
  });

  it("③ la restauration par la corbeille (teil 'woche') est intacte", () => {
    const f = "public.papierkorb_wiederherstellen_innen(uuid)";
    expect(nachher[f]).toBe(vorher[f]);
    expect(nachher[f]).toContain("'woche'");
  });

  it("④ droits inchangés", () => {
    expect(rechteNachher).toEqual(rechteVorher);
  });

  it("⑤ rejouable : un 2e passage ne change rien", async () => {
    await db.exec(SQL);
    for (const f of FN) expect(await def(f)).toBe(nachher[f]);
  });

  it("⑥ ni DELETE, ni DROP, ni TRUNCATE ; ni Kraftstoff, ni documents, ni Verlauf", () => {
    const code = SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|column|trigger|policy|index|view|schema|constraint)\b/i);
    expect(code).not.toMatch(/\btruncate\b/i);
    expect(code).not.toMatch(/kraftstoff|dokument|event_log|verlauf/i);
  });
});
