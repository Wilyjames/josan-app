// ============================================================================
//  T25 · 431310 (12.11.2026) — une restauration (wiederherstellung_tabellen)
//  rend AUSSI les tables qui portent une colonne générée (deleted_at, 431300).
//  Verdict A.mig …omwq. DONNÉES INVENTÉES.
// ============================================================================
//  ① photo → restauration : CHAQUE table photographiée rentre (tabellen = nombre de tables de la photo).
//  ② les 4 tables (431300) retrouvent exactement leurs lignes (compte et md5), deleted_at recalculée.
//  ④ aucune erreur avalée : une table qui refuse lève, et ① est annulé avec (rien n'est perdu).
//  ③ les droits de la fonction sont inchangés (authenticated, service_role ; ni anon ni public).
//  ROUGE SANS LE CORRECTIF : T25_OHNE_431310=1 pose 431300 SANS 431310 (le défaut prouvé par A.mig).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = "20261112431310_t25_wiederherstellung_spalten_benannt.sql";
const OHNE = process.env.T25_OHNE_431310 === "1";
const ADMIN = "00000000-0000-4000-8000-0000000a2531";
let db, photo, rueck, vorher, nachher, ergebnis;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {   // un administrator (config.write) connecté, comme l'app
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const VIER = ["baustellen_fotos", "fahrgemeinschaft_fahrten", "buero_zeiten", "datencenter_dokument_overlay", "projekte", "nachtraege",
  "baustellen", "mitarbeiter", "schichten", "zuweisungen", "checkins"];   // + mères ← filles (FK non différables, A.mig …tkhw/…mqdy) : projekte ← nachtraege ; baustellen ← schichten ← zuweisungen ← checkins, mitarbeiter ← zuweisungen
async function abdruck() {   // par table : nombre de lignes et md5 de toutes les colonnes (deleted_at comprise)
  const r = {};
  for (const t of VIER) {
    r[t] = (await q(`select count(*)::int n, md5(coalesce(string_agg(to_jsonb(x)::text, ',' order by to_jsonb(x)::text), '')) h from public.${t} x`))[0];
  }
  return r;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE || f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t25.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t25.test', 'dispo', 'master')", [ADMIN]);
  await q(`insert into public.datencenter_dokument_overlay (dokument_id, name, kategorie, geloescht) values
           ('t25-a', 'Plan A', 'plan', false), ('t25-b', 'Plan B', null, true), ('t25-c', null, 'foto', false)`);
  await q(`insert into public.baustellen_fotos (source_id, baustelle_key, name) values ('t25-f1', '2026-12-07|0', 'Foto 1')`);
  await q(`insert into public.baustellen_fotos (source_id, baustelle_key, name, geloescht_am) values ('t25-f2', '2026-12-07|0', 'Foto 2', '2026-11-12T09:00:00Z')`);
  await q(`insert into public.fahrgemeinschaft_fahrten (datum, baustelle) values ('2026-12-08', 'Musterbaustelle')`);
  await q(`insert into public.fahrgemeinschaft_fahrten (datum, baustelle, geloescht_am) values ('2026-12-09', 'Musterbaustelle', '2026-11-12T09:30:00Z')`);
  await q(`insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden) values ('t25-ma', '2026-12-10', 7.5)`);
  const pj = await q(`insert into public.projekte (titel) values ('T25 Musterprojekt') returning id`);
  await q(`insert into public.nachtraege (projekt_id, nr, betreff) values ($1, 'N-001', 'Mehrmenge')`, [pj[0].id]);
  const bs = await q(`insert into public.baustellen (name) values ('T25 Musterbaustelle') returning id`);
  const ma = await q(`insert into public.mitarbeiter (name) values ('Erika Muster') returning id`);
  const sc = await q(`insert into public.schichten (baustelle_id, datum) values ($1, '2026-12-14') returning id`, [bs[0].id]);
  const zw = await q(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [sc[0].id, ma[0].id]);
  await q(`insert into public.checkins (zuweisung_id) values ($1)`, [zw[0].id]);
  await q(`insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, geloescht, geloescht_am, loesch_grund) values ('t25-ma', '2026-12-11', 4, true, '2026-11-12T10:00:00Z', 'Doppelt erfasst')`);
  vorher = await abdruck();
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ((enum_range(null::public.sicherung_art))[1], 'banc', 't25', '{}'::jsonb) returning id");
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  photo = (await q("select count(*)::int n from public.sicherung_tabellen where sicherung_id = $1", [s[0].id]))[0].n;
  const inFoto = new Set((await q("select tabelle from public.sicherung_tabellen where sicherung_id = $1", [s[0].id])).map((x) => x.tabelle));
  for (const t of [...VIER].reverse()) if (inFoto.has(t)) await q(`delete from public.${t}`);   // banc : on perd tout ce que la photo porte, la restauration doit TOUT rendre
  rueck = (await alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [s[0].id])))[0].r;
  nachher = await abdruck();
  ergebnis = await q(`select array_to_string(proacl, ' ') acl from pg_proc where proname = 'wiederherstellung_tabellen'`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T25 · 431310 · la restauration rend les tables à colonne générée", () => {
  it("⓪ la photo porte les couples mère ← fille du banc (sinon il ne prouve rien)", async () => {
    const t = (await q("select tabelle from public.sicherung_tabellen st join public.sicherungen s on s.id = st.sicherung_id where s.grund = 't25'")).map((x) => x.tabelle);
    expect(t).toEqual(expect.arrayContaining(["projekte", "nachtraege", "schichten", "zuweisungen", "checkins"]));
  });
  it("① chaque table de la photo rentre", () => { expect(photo).toBeGreaterThan(0); expect(rueck.tabellen).toBe(photo); });
  it("② les 4 tables + projekte ← nachtraege (la fille attend sa mère) : mêmes lignes (compte et md5 de toutes les colonnes, deleted_at recalculée)", () => {
    expect(Object.fromEntries(Object.entries(vorher).map(([t, x]) => [t, x.n]))).toMatchObject({ baustellen_fotos: 2, fahrgemeinschaft_fahrten: 2, buero_zeiten: 2, datencenter_dokument_overlay: 3, projekte: 1, nachtraege: 1, schichten: 1, zuweisungen: 1, checkins: 1 });
    expect(nachher).toEqual(vorher);
  });
  it("⑤ la mère manque dans la photo : « nicht wiederherstellbar (Fremdschlüssel) » (23503), et TOUT est annulé", async () => {
    const s = (await q("select id from public.sicherungen where grund = 't25'"))[0].id;
    const alt = (await q("select zeilen from public.sicherung_tabellen where sicherung_id = $1 and tabelle = 'projekte'", [s]))[0].zeilen;
    await q("update public.sicherung_tabellen set zeilen = '[]'::jsonb where sicherung_id = $1 and tabelle = 'projekte'", [s]);
    const avant = await abdruck();
    let e; try { await alsAdmin(() => q("select public.wiederherstellung_tabellen($1)", [s])); } catch (x) { e = x; }
    expect(e?.code).toBe("23503");
    expect(String(e?.message)).toMatch(/nachtraege nicht wiederherstellbar \(Fremdschlüssel\)/);
    expect(await abdruck()).toEqual(avant);
    await q("update public.sicherung_tabellen set zeilen = $2 where sicherung_id = $1 and tabelle = 'projekte'", [s, JSON.stringify(alt)]);
  });

  it("④ une table qui refuse sa photo n'est plus avalée : la restauration lève et TOUT est annulé", async () => {
    const s = (await q("select id from public.sicherungen where grund = 't25'"))[0].id;
    await q(`update public.sicherung_tabellen set zeilen = '[{"dokument_id": null, "name": "kaputt"}]'::jsonb
              where sicherung_id = $1 and tabelle = 'datencenter_dokument_overlay'`, [s]);
    const avant = await abdruck();
    await expect(alsAdmin(() => q("select public.wiederherstellung_tabellen($1)", [s]))).rejects.toThrow(/datencenter_dokument_overlay abgelehnt/);
    expect(await abdruck()).toEqual(avant);   // ① annulé avec : rien n'est perdu
  });
  it("③ droits inchangés", () => {
    const acl = ergebnis[0].acl;
    expect(acl).toMatch(/authenticated=X/); expect(acl).toMatch(/service_role=X/);
    expect(acl).not.toMatch(/(^|\s)anon=X/); expect(acl).not.toMatch(/(^|\s)=X\//);
  });
});
