// ============================================================
//  r33 · Inhaber-Entscheid — DER LESESTAND GILT JE PROFIL.
//
//  Ein Konto mit zwei Profilen (drole lohn + droles verwaltung) sieht die
//  Zeile an « dispo » in beiden. Las es sie im Profil Lohn, stand sie im
//  Profil Verwaltung ebenfalls auf gelesen : EIN gelesen_am je Zeile.
//  Migration 20261029130200 : notification_gelesen (notification_id, profil),
//  geschrieben nur über glocke_lesestand, Backfill ohne Wieder-Ungelesen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const MIGRATION = "20261029130200_r33_lesestand_je_profil.sql";
const A = "00000000-0000-4000-8000-00000000a133";   // lohn + verwaltung
const F = "00000000-0000-4000-8000-00000000f133";   // fremdes Konto (plan)

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
/** Ein Aufruf als angemeldetes Konto (RLS wie über PostgREST). */
async function als(uid, sql, p) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claims', '${JSON.stringify({ sub: uid, role: "authenticated" })}', false);`);
  try { return await q(sql, p); }
  finally { await db.exec("reset role; select set_config('request.jwt.claims', '', false);"); }
}
const nid = async (quelle) => (await eins("select id from public.notifications where quelle_id = $1", [quelle])).id;
const profile = async (quelle) => (await q(`select g.profil from public.notification_gelesen g
  join public.notifications n on n.id = g.notification_id where n.quelle_id = $1 order by 1`, [quelle])).map((r) => r.profil);
const gelesenAm = async (quelle) => (await eins("select gelesen_am from public.notifications where quelle_id = $1", [quelle])).gelesen_am;
const lesestand = (uid, profil, ids, gelesen, an = null) =>
  als(uid, "select quelle_id, geaendert from public.glocke_lesestand($1, $2, $3, $4) order by 1", [profil, ids, gelesen, an]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // Der Stand VOR der Migration : gelesene Zeilen gibt es schon.
  // M9 (01.12) rouges-base-6 : la VRAIE histoire — les migrations d'AVANT, les lignes, r33, puis celles d'APRÈS
  // (20261130010000 lit notification_gelesen, née en r33). Hier : tout le dépôt sauf r33, puis r33 en dernier.
  const alle = migrationsListe();
  for (const f of alle.filter((x) => x < MIGRATION)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into auth.users (id, email) values ($1, 'a133@beispiel.de'), ($2, 'f133@beispiel.de')`, [A, F]);
  await q(`insert into public.profiles (id, email, role, drole, droles, aktiv) values
           ($1, 'a133@beispiel.de', 'disposition', 'lohn', array['verwaltung'], true),
           ($2, 'f133@beispiel.de', 'disposition', 'plan', '{}', true)`, [A, F]);
  await q(`insert into public.notifications (empfaenger_id, typ, titel, quelle_id, an, gelesen_am) values
           ($1, 'info', 'Schon gelesen', 'r33-q1', 'dispo', now() - interval '1 day'),
           ($1, 'info', 'Noch offen',    'r33-q2', 'dispo', null),
           ($2, 'info', 'Fremd',         'r33-q3', 'dispo', null)`, [A, F]);
  await spielen(db, MIGRATION);
  for (const f of alle.filter((x) => x > MIGRATION)) await spielen(db, f);   // M9 (01.12) rouges-base-6 : la suite de l'histoire
  // Der schlimmste Fall : die Standard-Tischrechte von Supabase (alles für
  // authenticated). Dann richtet allein die RLS.
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Backfill ohne Wieder-Ungelesen", () => {
  it("heute Gelesenes gilt für ALLE Profile des Kontos, Offenes bleibt offen", async () => {
    expect(await profile("r33-q1")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
    expect(await gelesenAm("r33-q1")).not.toBeNull();
    expect(await profile("r33-q2")).toEqual([]);
    expect(await gelesenAm("r33-q2")).toBeNull();
  });

  it("die Migration ist rejouable — ein zweiter Lauf ändert nichts", async () => {
    await spielen(db, MIGRATION);
    await supabaseTischrechte(db);   // der Lauf nimmt sie wieder — der schlimmste Fall bleibt
    expect(await profile("r33-q1")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
    expect(await profile("r33-q2")).toEqual([]);
  });
});

describe("Profil A liest, Profil B sieht weiter ungelesen", () => {
  it("gelesen im Profil Lohn → nur dispo:lohn ; Verwaltung bleibt ungelesen", async () => {
    expect(await lesestand(A, "dispo:lohn", ["r33-q2"], true)).toEqual([{ quelle_id: "r33-q2", geaendert: true }]);
    expect(await profile("r33-q2")).toEqual(["dispo:lohn"]);
    expect(await gelesenAm("r33-q2"), "die Spalte heißt: in mindestens einem Profil gelesen").not.toBeNull();
    // Was der Client liest (eigene Zeilen, RLS) : Verwaltung hat keine Zeile.
    const sicht = await als(A, `select g.profil from public.notification_gelesen g where g.notification_id = $1`, [await nid("r33-q2")]);
    expect(sicht.map((r) => r.profil)).toEqual(["dispo:lohn"]);
  });

  it("ein zweites Lesen im selben Profil ändert nichts", async () => {
    expect(await lesestand(A, "dispo:lohn", ["r33-q2"], true)).toEqual([{ quelle_id: "r33-q2", geaendert: false }]);
  });

  it("„Alle als gelesen“ im Profil Verwaltung trifft nur dessen Adressen und meldet nur Geändertes", async () => {
    const r = await lesestand(A, "dispo:verwaltung", null, true, ["dispo", "dispo:verwaltung"]);
    expect(r).toEqual([{ quelle_id: "r33-q1", geaendert: false }, { quelle_id: "r33-q2", geaendert: true }]);
    expect(await profile("r33-q2")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
  });

  it("ungelesen im Profil Lohn lässt Verwaltung gelesen ; erst das letzte Profil leert gelesen_am", async () => {
    const vorher = (await eins("select updated_at from public.notifications where quelle_id = 'r33-q2'")).updated_at;
    expect(await lesestand(A, "dispo:lohn", ["r33-q2"], false)).toEqual([{ quelle_id: "r33-q2", geaendert: true }]);
    expect(await profile("r33-q2")).toEqual(["dispo:verwaltung"]);
    expect(await gelesenAm("r33-q2")).not.toBeNull();
    const nachher = (await eins("select updated_at from public.notifications where quelle_id = 'r33-q2'")).updated_at;
    expect(nachher >= vorher, "die Zeile wird berührt — die inkrementelle Lesung sieht sie").toBe(true);
    await lesestand(A, "dispo:verwaltung", ["r33-q2"], false);
    expect(await profile("r33-q2")).toEqual([]);
    expect(await gelesenAm("r33-q2")).toBeNull();
  });
});

describe("Fremder Nutzer kann nicht schreiben", () => {
  it("glocke_lesestand trifft nur eigene Zeilen", async () => {
    expect(await lesestand(F, "dispo:plan", ["r33-q2"], true)).toEqual([]);
    expect(await profile("r33-q2")).toEqual([]);
    expect(await lesestand(F, "dispo:plan", null, false, ["dispo"])).toEqual([{ quelle_id: "r33-q3", geaendert: false }]);
    expect(await profile("r33-q1"), "A's Stand bleibt").toEqual(["dispo:lohn", "dispo:verwaltung"]);
  });

  it("ein Profil, das nicht zum Konto gehört, wird abgewiesen", async () => {
    await expect(lesestand(F, "dispo:lohn", ["r33-q3"], true)).rejects.toThrow(/Profil gehört nicht/);
    await expect(lesestand(F, "quatsch", ["r33-q3"], true)).rejects.toThrow(/Profil gehört nicht/);
  });

  it("direkt in die Tabelle schreiben: weder fremd noch eigen (nur über die RPC)", async () => {
    const q2 = await nid("r33-q2"), q3 = await nid("r33-q3");
    await expect(als(F, "insert into public.notification_gelesen (notification_id, profil) values ($1, 'dispo:plan')", [q2])).rejects.toThrow();
    await expect(als(F, "insert into public.notification_gelesen (notification_id, profil) values ($1, 'dispo:plan')", [q3])).rejects.toThrow();
    await als(F, "delete from public.notification_gelesen where notification_id = $1", [await nid("r33-q1")]);
    expect(await profile("r33-q1")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
    expect(await als(F, "select * from public.notification_gelesen")).toEqual([]);
  });
});

describe("gelesen_am direkt geändert (Wiederaussendung, ältere Clients)", () => {
  it("eine Wiederaussendung (gelesen_am → null) macht die Zeile in allen Profilen wieder ungelesen", async () => {
    await q("update public.notifications set gelesen_am = null where quelle_id = 'r33-q1'");
    expect(await profile("r33-q1")).toEqual([]);
  });

  it("ein älterer Client setzt gelesen_am auf der Zeile → gilt für alle Profile (alte Bedeutung)", async () => {
    await als(A, "update public.notifications set gelesen_am = now() where quelle_id = 'r33-q1'");
    expect(await profile("r33-q1")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
  });

  it("die Hilfsfunktionen sind intern", async () => {
    const r = await eins(`select has_function_privilege('authenticated', 'public.glocke_profile_des_kontos(uuid)', 'execute') as p,
                                 has_function_privilege('authenticated', 'public.glocke_lesestand(text, text[], boolean, text[])', 'execute') as l`);
    expect(r).toEqual({ p: false, l: true });
  });
});
