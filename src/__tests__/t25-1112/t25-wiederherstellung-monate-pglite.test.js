// ============================================================================
//  T25 · 431310 v3 (12.11.2026) — mois clos et Freigaben dans une restauration.
//  Défauts prouvés par t-serveur (m2/t25-monat-zu-1112 @2ebe6b475d) ; décision du propriétaire 13:55Z :
//  CONFIRMATION. DONNÉES INVENTÉES.
// ============================================================================
//  Monde : buero_zeiten en 2026-09 et 2026-10 ; photo A (rien de clos) ; puis 2026-09 clos et
//  Lohn 2026-10 freigegeben ; photo B.
//  ① photo B (prise APRÈS la clôture) : se restaure EN ENTIER, à l'identique, sans question
//    (les tables-verrous sont remises en dernier ; aucune garde contournée).
//  ② wiederherstellung_pruefen(A) : nomme le mois 2026-09 et la Freigabe 2026-10, et n'écrit RIEN.
//  ③ restaurer A sans confirmation : REFUS 55000 avant toute écriture (la liste en detail) ; rien ne bouge.
//  ④ restaurer A avec p_bestaetigt = true : passe ; le mois est rouvert et la Freigabe retirée, comme dit.
//  ⑤ chemin normal (rien à confirmer) : un argument suffit, la liste est vide.
//  ROUGE SANS LE CORRECTIF : T25_OHNE_431310=1 pose 431300 sans 431310.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = "20261112431310_t25_wiederherstellung_spalten_benannt.sql";
const OHNE = process.env.T25_OHNE_431310 === "1";
const ADMIN = "00000000-0000-4000-8000-0000000a2533";
let db, fotoA, fotoB, nB;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const foto = async (g) => {
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', $1, '{}'::jsonb) returning id", [g]);
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  return s[0].id;
};
const stand = async () => (await q(`select
    (select count(*)::int from public.buero_zeiten) zeiten,
    (select md5(coalesce(string_agg(mitarbeiter_ref || datum || stunden, ',' order by datum), '')) from public.buero_zeiten) zeiten_md5,
    (select string_agg(monat || ':' || status, ',' order by monat) from public.buero_monatsabschluss) abschluss,
    (select string_agg(monat || ':' || status, ',' order by monat) from public.lohn_freigaben) freigaben`))[0];
const herstellen = (id, best) => alsAdmin(() => (best === undefined
  ? q("select public.wiederherstellung_tabellen($1) r", [id])
  : q("select public.wiederherstellung_tabellen($1, $2) r", [id, best]))).then((r) => r[0].r);
const pruefen = (id) => alsAdmin(() => q("select public.wiederherstellung_pruefen($1) r", [id])).then((r) => r[0].r);
const schliessen = async () => {
  await q("insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ('2026-09', 'geschlossen', '{}'::jsonb)");
  await q("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ('2026-10', 't25-ma', 'freigegeben')");
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE || f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t25v3.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t25v3.test', 'dispo', 'master')", [ADMIN]);
  await q("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden) values ('t25-ma', '2026-09-10', 7.5), ('t25-ma', '2026-10-10', 6)");
  fotoA = await foto("t25 v3 A : rien de clos");
  await schliessen();
  fotoB = await foto("t25 v3 B : 2026-09 clos, 2026-10 freigegeben");
  nB = (await q("select count(*)::int n, sum(anzahl)::int z from public.sicherung_tabellen where sicherung_id = $1", [fotoB]))[0];
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T25 v3 · mois clos et Freigaben : la restauration demande confirmation", () => {
  it("① photo d'APRÈS la clôture : se restaure en entier, à l'identique, sans question", async () => {
    const vorher = await stand();
    expect(vorher).toMatchObject({ zeiten: 2, abschluss: "2026-09:geschlossen", freigaben: "2026-10:freigegeben" });
    const r = await herstellen(fotoB);
    expect(await stand()).toEqual(vorher);
    expect(r.tabellen).toBe(nB.n);
    expect(r.zeilen).toBe(nB.z);
  });

  it("② wiederherstellung_pruefen(A) nomme le mois rouvert et la Freigabe retirée, sans rien écrire", async () => {
    const vorher = await stand();
    const p = await pruefen(fotoA);
    expect(p.bestaetigung_noetig).toBe(true);
    expect(p.monate_geoeffnet.map((m) => [m.monat, m.heute, m.foto])).toEqual([["2026-09", "geschlossen", null]]);
    expect(p.freigaben_entfernt.map((f) => [f.monat, f.mitarbeiter_ref, f.heute, f.foto])).toEqual([["2026-10", "t25-ma", "freigegeben", null]]);
    expect(await stand()).toEqual(vorher);
  });

  it("③ photo A SANS confirmation : refus 55000 avant toute écriture, la liste en detail ; rien ne bouge", async () => {
    const vorher = await stand();
    let fehler;
    try { await herstellen(fotoA); } catch (e) { fehler = e; }
    expect(fehler?.code).toBe("55000");
    expect(fehler?.message).toMatch(/^Wiederherstellung braucht eine Bestätigung: 1 Monat\(e\) würden wieder geöffnet, 1 Lohnfreigabe\(n\) zurückgenommen/);
    expect(JSON.parse(fehler?.detail || "{}").monate_geoeffnet?.[0]?.monat).toBe("2026-09");
    expect(await stand()).toEqual(vorher);
    fehler = null;
    try { await herstellen(fotoA, false); } catch (e) { fehler = e; }
    expect(fehler?.code).toBe("55000");
  });

  it("④ photo A AVEC confirmation : passe ; le mois est rouvert et la Freigabe retirée, comme annoncé", async () => {
    await herstellen(fotoA, true);
    expect(await stand()).toMatchObject({ zeiten: 2, abschluss: null, freigaben: null });
  });

  it("⑤ chemin normal (rien de clos) : un seul argument suffit, la liste est vide", async () => {
    const p = await pruefen(fotoA);
    expect(p).toMatchObject({ bestaetigung_noetig: false, monate_geoeffnet: [], freigaben_entfernt: [] });
    const r = await herstellen(fotoA);
    expect(r.tabellen).toBeGreaterThan(0);
  });
});
