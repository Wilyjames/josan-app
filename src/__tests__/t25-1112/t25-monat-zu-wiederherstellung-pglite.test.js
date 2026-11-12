// ============================================================================
//  T25 · 431310 v2 — MESURE du risque signalé par chef-lib-a (M2 13:45Z) : une photo qui porte des
//  buero_zeiten d'un mois CLOS peut-elle faire échouer TOUTE la restauration ? DONNÉES INVENTÉES.
// ============================================================================
//  Monde : buero_zeiten en 2026-09 et 2026-10 ; photo A (rien de clos) ; puis 2026-09 clos
//  (buero_monatsabschluss « geschlossen ») et Lohn 2026-10 freigegeben ; photo B.
//  ① AUJOURD'HUI (431310 v2) : restaurer B ÉCHOUE EN ENTIER — 23514 « Wiederherstellung: buero_zeiten
//    abgelehnt (Büro-Monat 2026-09 ist geschlossen.) ». Cause : ② remet les tables par ordre alphabétique,
//    buero_monatsabschluss AVANT buero_zeiten ; la garde trg_10_monat_offen refuse alors les heures du mois
//    clos. Tout est annulé (① compris) : aucune perte, mais aucune photo d'après une clôture ne se restaure.
//  ② AUJOURD'HUI : restaurer A (photo d'avant la clôture) PASSE, et ROUVRE en silence le mois clos et
//    retire la Freigabe (① les vide, la photo ne les a pas). Le résultat ne le dit pas.
//  ③ RÈGLE PROPOSÉE (« tel quel ») : ② remet les tables-verrous (buero_monatsabschluss, lohn_freigaben) EN
//    DERNIER. B se restaure en entier, à l'identique (heures, clôture, Freigabe), sans contourner aucune garde.
//  ④ la règle ne change rien d'autre : même nombre de tables et de lignes que la photo.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const ADMIN = "00000000-0000-4000-8000-0000000a2532";
const FIX = "supabase/migrations/20261112431310_t25_wiederherstellung_spalten_benannt.sql";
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
const wiederherstellen = (id) => alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [id])).then((r) => r[0].r);
const schliessen = async () => {
  await q("insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ('2026-09', 'geschlossen', '{}'::jsonb)");
  await q("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ('2026-10', 't25-ma', 'freigegeben')");
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t25m.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t25m.test', 'dispo', 'master')", [ADMIN]);
  await q("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden) values ('t25-ma', '2026-09-10', 7.5), ('t25-ma', '2026-10-10', 6)");
  fotoA = await foto("t25m A : rien de clos");
  await schliessen();
  fotoB = await foto("t25m B : 2026-09 clos, 2026-10 freigegeben");
  nB = (await q("select count(*)::int n, sum(anzahl)::int z from public.sicherung_tabellen where sicherung_id = $1", [fotoB]))[0];
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T25 · mois clos dans une photo : la restauration", () => {
  it("① aujourd'hui : photo d'après la clôture → TOUTE la restauration échoue (23514), rien n'est perdu", async () => {
    const vorher = await stand();
    expect(vorher).toMatchObject({ zeiten: 2, abschluss: "2026-09:geschlossen", freigaben: "2026-10:freigegeben" });
    let fehler;
    try { await wiederherstellen(fotoB); } catch (e) { fehler = e; }
    expect(fehler?.code).toBe("23514");
    expect(fehler?.message).toBe("Wiederherstellung: buero_zeiten abgelehnt (Büro-Monat 2026-09 ist geschlossen.)");
    expect(await stand()).toEqual(vorher);   // ① annulé avec
  });

  it("② aujourd'hui : photo d'avant la clôture → passe, mais rouvre le mois et retire la Freigabe sans le dire", async () => {
    const r = await wiederherstellen(fotoA);
    expect(Object.keys(r).sort()).toEqual(["geloescht", "runden", "sicherung_id", "tabellen", "zeilen"]);   // rien ne signale
    expect(await stand()).toMatchObject({ zeiten: 2, abschluss: null, freigaben: null });
    await schliessen();   // on remet le monde de ① pour ③
  });

  it("③ règle proposée : tables-verrous remises EN DERNIER → la photo B rentre à l'identique, aucune garde contournée", async () => {
    let f = fs.readFileSync(FIX, "utf8");
    const alt = "     where sicherung_id = p_sicherung_id order by tabelle\n  loop";
    expect(f.split(alt).length).toBe(2);
    f = f.replace(alt, "     where sicherung_id = p_sicherung_id\n     order by (tabelle in ('buero_monatsabschluss', 'lohn_freigaben')), tabelle\n  loop");
    expect(f).not.toMatch(/josan\.intern/);   // aucune porte de contournement
    await db.exec(f);
    const vorher = await stand();
    const r = await wiederherstellen(fotoB);
    expect(await stand()).toEqual(vorher);
    expect(r.tabellen).toBe(nB.n);           // ④ chaque table de la photo
    expect(r.zeilen).toBe(nB.z);             // ④ chaque ligne
  });
});
