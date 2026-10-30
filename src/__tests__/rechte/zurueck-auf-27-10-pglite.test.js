// ============================================================
//  K4-RECHTE-ZURUECK · 30.10.2026 — LA BANQUE DU RETOUR AU 27.10.
//  Inhaber (#43 6522735763, Korrektur 6522744937) : « alle Zugänge je Profil
//  wie am 27.10. (Ende des Tages) », nicht der Ort der Daten.
//
//  PGlite, en processus, aucune base touchée :
//   ① les migrations présentes au 27.10. (liste du .stand.json), puis le
//     STICHTAG (photo S27 des tables d'accès), puis le reste jusqu'à
//     ad11ace5f, plus un « changement par l'écran » après le Stichtag
//     (QM perd deux droits, une colonne du plan bascule) — photo SH ;
//   ② --vorschau n'écrit rien ;
//   ③ --ja : une Sicherung (public.sicherungen, welt 'zugaenge', aucune
//     ligne sicherung_tabellen), puis role_permissions / plan_spalten_rechte
//     EXACTEMENT = S27 (les droits inconnus au 27.10. restent comme aujourd'hui) ;
//     toutes les autres tables (KV app_state, catalogue, Schreibmatrix,
//     Teilrechte, données) restent à l'octet ;
//   ④ --ja une seconde fois : rien (idempotent) ; une Vorschau périmée ne
//     passe pas (somme de contrôle) ;
//   ⑤ --rollback <id> : de nouveau EXACTEMENT SH, données intactes.
//  Rouge avant : scripts/rechte/zurueck-auf-27-10.mjs n'existait pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import process from "node:process";
import {
  lauf, pgliteBauen, standLaden, sqlHerstellen, hashRp, hashPsr, SQL_HASH_RP, SQL_HASH_PSR,
} from "../../../scripts/rechte/zurueck-auf-27-10.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const SEED = path.join(process.cwd(), "supabase", "seed.sql");
const stand = standLaden();
const AUSSER = new Set(["role_permissions", "plan_spalten_rechte", "sicherungen", "event_log", "event_idempotenz"]);

let db, stichtag, S27, SH;
const q = async (sql) => (await db.query(sql)).rows;
const exec = { lesen: (sql) => q(sql), schreiben: (sql) => db.exec(sql) };
const still = () => {};
const rp = async () => (await q("select rolle::text as rolle, permission from public.role_permissions")).map((r) => `${r.rolle}|${r.permission}`).sort();
const psr = async () => (await q("select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte")).map((r) => `${r.rolle}|${r.spalte}|${r.darf_schreiben}`).sort();
async function fingerabdruck() {
  const tabs = (await q(`select c.relname as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition order by 1`)).map((r) => r.t).filter((t) => !AUSSER.has(t) && !t.startsWith("event_log"));
  const fa = {};
  for (const t of tabs) fa[t] = (await q(`select md5(coalesce(string_agg(x::text, ',' order by x::text), '')) as h, count(*)::int as n from public."${t}" x`))[0];
  return fa;
}

beforeAll(async () => {
  db = await pgliteBauen(MIG, SEED, {
    nur: stand.e27.migrationen,
    nachher: async (d) => {
      db = d;
      S27 = { rp: await rp(), psr: await psr() };
      stichtag = (await q("select clock_timestamp() as t"))[0].t.toISOString();
    },
  });
  // le « Rechte-Schirm » après le Stichtag (Prod : QM −14 ; ici deux lignes et une colonne du plan)
  await db.exec(`
    delete from public.role_permissions where rolle = 'qualitaetsmanagement'
      and permission in (select permission from public.role_permissions where rolle = 'qualitaetsmanagement' and permission like 'ansicht.%' order by permission limit 2);
    update public.plan_spalten_rechte set darf_schreiben = not darf_schreiben
     where (rolle, spalte) = (select rolle, spalte from public.plan_spalten_rechte order by rolle, spalte limit 1);
    insert into public.app_state (key, value) values ('state:material', '{"artikel":[{"id":"a1"}]}'), ('app:stammdaten', '{"x":1}')
      on conflict (key) do update set value = excluded.value;
  `);
  SH = { rp: await rp(), psr: await psr() };
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-RECHTE-ZURUECK · Zugänge wie am 27.10.", () => {
  it("① der Stand vor dem Lauf : 27.10. und heute unterscheiden sich", () => {
    expect(S27.rp.length).toBeGreaterThan(1500);
    expect(SH.rp).not.toEqual(S27.rp);
    expect(SH.psr).not.toEqual(S27.psr);
    expect(stand.delta.zurueck.length + stand.delta.faellt.length).toBeGreaterThan(0);
  });

  it("② --vorschau schreibt nichts", async () => {
    const vor = await fingerabdruck();
    const b = await lauf(exec, { modus: "vorschau", stichtag, stand, log: still });
    expect(b.geschrieben).toBe(false);
    expect(b.diff.anzahl).toBeGreaterThan(0);
    expect(await rp()).toEqual(SH.rp);
    expect(await psr()).toEqual(SH.psr);
    expect(await fingerabdruck()).toEqual(vor);
    expect(Number((await q("select count(*) as n from public.sicherungen"))[0].n)).toBe(0);
  });

  let sicherung;
  it("③ --ja : Sicherung, dann exakt der Stand vom 27.10. ; Daten und KV unberührt", async () => {
    const vor = await fingerabdruck();
    const b = await lauf(exec, { modus: "ja", stichtag, stand, gross: true, log: still });
    expect(b.geschrieben).toBe(true);
    sicherung = b.sicherungId;
    // Rechte, die es am 27.10. nicht gab, bleiben wie heute
    const alt = new Set([...stand.e27.katalog, ...S27.rp.map((k) => k.split("|")[1])]);
    const erwartet = [...S27.rp.filter((k) => alt.has(k.split("|")[1])), ...SH.rp.filter((k) => !alt.has(k.split("|")[1]))].sort();
    expect(await rp()).toEqual(erwartet);
    expect(await psr()).toEqual(S27.psr);
    expect(await fingerabdruck()).toEqual(vor);
    const s = await q(`select art::text, welt, quelle, inhalt from public.sicherungen where id = '${sicherung}'`);
    expect(s).toHaveLength(1);
    expect([s[0].art, s[0].welt, s[0].quelle]).toEqual(["vor_wiederherstellung", "zugaenge", "rechte-zurueck-27-10"]);
    expect(s[0].inhalt.role_permissions.map((r) => `${r.rolle}|${r.permission}`).sort()).toEqual(SH.rp);
    expect(Number((await q(`select count(*) as n from public.sicherung_tabellen where sicherung_id = '${sicherung}'`))[0].n)).toBe(0);
  });

  it("③b Gegenprobe Code-Delta : was die Migrationen seit dem 27.10. geändert haben, ist zurückgenommen", async () => {
    const jetzt = new Set(await rp());
    const alt = (p) => stand.e27.katalog.includes(p);
    for (const [r, p] of stand.delta.faellt.filter(([, p]) => alt(p))) expect(jetzt.has(`${r}|${p}`), `weg ${r}|${p}`).toBe(false);
    for (const [r, p] of stand.delta.zurueck) expect(jetzt.has(`${r}|${p}`), `zurück ${r}|${p}`).toBe(true);
    // neu, nicht 27.10. : bleibt wie heute
    for (const [r, p] of stand.delta.faellt.filter(([, p]) => !alt(p))) expect(jetzt.has(`${r}|${p}`), `neu ${r}|${p}`).toBe(SH.rp.includes(`${r}|${p}`));
  });

  it("④ idempotent : ein zweites --ja schreibt nichts ; eine veraltete Vorschau wird abgelehnt", async () => {
    const n = Number((await q("select count(*) as n from public.sicherungen"))[0].n);
    const b = await lauf(exec, { modus: "ja", stichtag, stand, gross: true, log: still });
    expect(b.geschrieben).toBe(false);
    expect(Number((await q("select count(*) as n from public.sicherungen"))[0].n)).toBe(n);
    const vorher = await rp();
    const sql = sqlHerstellen({ zielRp: [], zielPsr: [], hashRpVorher: hashRp([]), hashPsrVorher: hashPsr([]), sicherungId: "00000000-0000-4000-8000-0000000000aa", grund: "t", stichtag });
    await expect(db.exec(sql)).rejects.toThrow(/seit der Vorschau geändert/);
    await db.exec("rollback").catch(() => {});
    expect(await rp()).toEqual(vorher);
    expect((await q(SQL_HASH_RP))[0].h).toBe(hashRp((await q("select rolle::text as rolle, permission from public.role_permissions"))));
    expect((await q(SQL_HASH_PSR))[0].h).toBe(hashPsr((await q("select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte"))));
  });

  it("⑤ --rollback <id> : wieder exakt heute, Daten unberührt", async () => {
    const vor = await fingerabdruck();
    const b = await lauf(exec, { modus: "rollback", sicherungId: sicherung, stand, gross: true, log: still });
    expect(b.geschrieben).toBe(true);
    expect(await rp()).toEqual(SH.rp);
    expect(await psr()).toEqual(SH.psr);
    expect(await fingerabdruck()).toEqual(vor);
    expect(Number((await q("select count(*) as n from public.sicherungen where quelle = 'rechte-zurueck-27-10'"))[0].n)).toBe(2);
  });
});
