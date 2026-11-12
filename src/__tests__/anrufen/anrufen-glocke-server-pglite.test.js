// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » (partie B) — LE SERVEUR NOMME LE
//  MELDER, LE PAYLOAD JAMAIS. Migration 20261106140200, jouée sur PGlite avec
//  TOUTES les migrations, par la même porte que l'app
//  (`select public.glocke_senden($1::jsonb)` en `authenticated`).
//
//   ① un MA forge `anrufen_ma` = un autre → le serveur écrit LE SIEN (le
//     source_key de sa fiche = son id dans les Stammdaten) ;
//   ② un MA forge `anrufen: [{ tel }]` → le serveur le retire ;
//   ③ une session Dispo n'obtient jamais d'anrufen_ma (même forgé) ;
//   ④ hors des trois Meldungen, rien n'est ajouté ;
//   ⑤ aucune lecture de notifications d'autrui n'est ouverte ;
//   MS6 une fiche supprimée ne nomme personne ; MS7 la clé vient de la fiche
//     liée (mitarbeiter_uuid), jamais de profiles.mitarbeiter_id ;
//   S12 glocke_uebernehmen ne recopie plus anrufen/anrufen_ma de state:notifv2,
//     et garde le Melder posé par le serveur ;
//   m6 glocke_meldungen ne rend le Melder qu'à un profil de bureau.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DISPO = "00000000-0000-4000-8000-0000a4100001";
const MA1   = "00000000-0000-4000-8000-0000a4100003";
const MA2   = "00000000-0000-4000-8000-0000a4100004";
const MA3   = "00000000-0000-4000-8000-0000a4100005";   // fiche supprimée
const MA4   = "00000000-0000-4000-8000-0000a4100006";   // mitarbeiter_id ≠ source_key
const INAKTIV = "00000000-0000-4000-8000-0000a4100007"; // bureau, profil inactif (S1)
const OHNE_ROLLE = "00000000-0000-4000-8000-0000a4100008"; // profil sans rôle (S2)
const FREMD = "00000000-0000-4000-8000-0000a4100009";   // compte sans profil (S5)

let db, M1, M2, M3, M4;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0] || {})[0];
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)",
  [JSON.stringify({ sub, role: "authenticated" })]);
const senden = async (liste) => (await q("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)]))[0].r;
const daten = async (quelle) => (await q("select daten from public.notifications where quelle_id = $1", [quelle])).map((z) => z.daten);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste).toContain("20261106140200_anrufen_glocke_melder_vom_server.sql");
  for (const f of liste) await spielen(db, f);
  await db.exec("set timezone to 'UTC'");
  await supabaseTischrechte(db);
  M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-A01', 'Erster Melder') returning id");
  M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-A02', 'Zweiter Mann') returning id");
  M3 = await wert("insert into public.mitarbeiter (id, source_key, name, deleted_at) values (gen_random_uuid(), 'MA-A03', 'Weg Mann', now()) returning id");
  M4 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-A04', 'Vierter Mann') returning id");
  await db.exec(`insert into auth.users (id, email) values
    ('${DISPO}', 'leitung@beispiel.de'), ('${MA1}', 'ma1@beispiel.de'), ('${MA2}', 'ma2@beispiel.de'),
    ('${MA3}', 'ma3@beispiel.de'), ('${MA4}', 'ma4@beispiel.de'),
    ('${INAKTIV}', 'alt@beispiel.de'), ('${OHNE_ROLLE}', 'ohne@beispiel.de'), ('${FREMD}', 'fremd@beispiel.de');`);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'leitung@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null),
      ($2, 'ma1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-A01', $4),
      ($3, 'ma2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-A02', $5)`,
    [DISPO, MA1, MA2, M1, M2]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'ma3@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-A03', $3),
      ($2, 'ma4@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-FALSCH', $4)`,
    [MA3, MA4, M3, M4]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'alt@beispiel.de', 'disposition', 'einsatzleiter', '{}', false, null, null)`, [INAKTIV]);
  // S2 : un profil SANS rôle — si le schéma refuse un rôle nul, on le pose sans contrainte, le temps du banc
  await db.exec("alter table public.profiles alter column role drop not null").catch(() => {});
  await db.exec("alter table public.profiles disable trigger user").catch(() => {});
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'ohne@beispiel.de', null, null, '{}', true, null, null)`, [OHNE_ROLLE]);
  await db.exec("alter table public.profiles enable trigger user").catch(() => {});
}, 300000);

afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.exec("delete from public.notifications");
  await db.exec("delete from public.app_state where key = 'state:notifv2'");
});

const meldung = (id, extra = {}) => ({ id, an: "dispo:einsatzleiter", typ: "ma_notfall",
  prioritaet: "kritisch", titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" }, ...extra });

describe("anrufen (B) — glocke_senden nomme le Melder", () => {
  it("① un MA forge anrufen_ma = un autre : le serveur écrit le sien", async () => {
    await als(MA1);
    await senden([meldung("ma-meldung:m1:dispo:einsatzleiter", { anrufen_ma: "MA-A02" })]);
    const d = await daten("ma-meldung:m1:dispo:einsatzleiter");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x.anrufen_ma).toBe("MA-A01");
  });

  it("① bis — sans rien forger, les trois Meldungen portent le Melder", async () => {
    await als(MA1);
    await senden([meldung("p1", { typ: "ma_problem" }), meldung("a1", { typ: "ma_absage" }), meldung("n1")]);
    for (const id of ["p1", "a1", "n1"]) for (const x of await daten(id)) expect(x.anrufen_ma).toBe("MA-A01");
  });

  it("② un MA forge anrufen: [{ tel }] : le serveur le retire", async () => {
    await als(MA1);
    await senden([meldung("f2", { anrufen: [{ name: "X", tel: "+491701234567" }], melder: "bleibt" })]);
    const d = await daten("f2");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) {
      expect(x).not.toHaveProperty("anrufen");
      expect(JSON.stringify(x)).not.toMatch(/1701234567/);
      expect(x.melder).toBe("bleibt");          // le reste de daten voyage comme avant
    }
  });

  it("③ une session Dispo n'obtient jamais d'anrufen_ma, même forgé", async () => {
    await als(DISPO);
    await senden([meldung("d1", { anrufen_ma: "MA-A02", anrufen: [{ tel: "+491701234567" }] })]);
    const d = await daten("d1");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x).toBeNull();     // plus rien d'autre : daten vide → NULL
  });

  it("④ hors des trois Meldungen, rien n'est ajouté (et le forgé est retiré)", async () => {
    await als(MA1);
    await senden([{ id: "nb1", an: "dispo", typ: "nachricht", titel: "Hallo", anrufen_ma: "MA-A02" }]);
    for (const x of await daten("nb1")) expect(x).toBeNull();
  });

  it("⑤ aucune lecture de notifications d'autrui n'est ouverte", async () => {
    await als(MA1);
    await senden([meldung("v1")]);
    await als(MA2);
    await db.exec("set role authenticated");
    try {
      const sicht = await q("select quelle_id from public.notifications");
      expect(sicht).toEqual([]);
    } finally { await db.exec("reset role"); }
    const pol = await q("select count(*)::int as n from pg_policy where polrelid = 'public.notifications'::regclass and polcmd in ('r', '*')");
    expect(pol[0].n).toBe(1);
  });

  it("MS6 — une fiche supprimée ne nomme personne (le forgé est retiré)", async () => {
    await als(MA3);
    await senden([meldung("ms6", { anrufen_ma: "MA-A02" })]);
    const d = await daten("ms6");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x).toBeNull();
  });

  it("MS7 — la clé est le source_key de la fiche liée, jamais profiles.mitarbeiter_id", async () => {
    await als(MA4);
    await senden([meldung("ms7")]);
    const d = await daten("ms7");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x.anrufen_ma).toBe("MA-A04");
  });

  it("S12 — glocke_uebernehmen ne recopie pas anrufen/anrufen_ma de state:notifv2", async () => {
    const kv = [{ id: "s12", an: "dispo:einsatzleiter", typ: "ma_notfall", titel: "Notfall", text: "x",
      anrufen_ma: "MA-A02", anrufen: [{ tel: "+491701234567" }], dateien: ["f1"] }];
    await db.query("insert into public.app_state (key, value) values ('state:notifv2', $1)", [JSON.stringify(kv)]);
    await q("select public.glocke_uebernehmen(true, false)");
    const d = await daten("s12");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x).toEqual({ dateien: ["f1"] });
  });

  it("S12 bis — une ligne posée par le serveur garde son Melder quand la copie KV la reprend", async () => {
    await als(MA1);
    await senden([meldung("s12b", { alt: "weg" })]);   // S8 : une clé ancienne que la copie KV ne porte plus
    await db.query("select set_config('request.jwt.claims', '', false)");
    const kv = [{ id: "s12b", an: "dispo:einsatzleiter", typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort",
      text: "Standort", ziel: { view: "msgs" }, anrufen_ma: "MA-A02", dateien: ["f2"] }];
    await db.query("insert into public.app_state (key, value) values ('state:notifv2', $1)", [JSON.stringify(kv)]);
    await q("select public.glocke_uebernehmen(true, false)");
    const d = await daten("s12b");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x).toEqual({ dateien: ["f2"], anrufen_ma: "MA-A01" });
  });

  it("m6 — glocke_meldungen : le Melder pour le bureau, jamais pour une session MA", async () => {
    await als(MA1);
    // G39 (le propriétaire 09.11.2026) : la session MA ne lit plus que SES cloches — le témoin va à « ma:* »,
    // et la cloche du bureau (m6-buero) ne lui parvient plus.
    await senden([meldung("m6", { dateien: ["f3"] }), meldung("m6-buero", { dateien: ["f3"] })]);
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.exec("reset role");
    await db.query("update public.notifications set an = 'ma:*' where quelle_id = 'm6'");   // G39 : le témoin, adressé à toutes les MA
    const lesen = async () => (await q("select quelle_id, daten from public.glocke_meldungen(null) where quelle_id = 'm6'"));
    await als(DISPO);
    const dispo = await lesen();
    expect(dispo.length).toBe(1);
    expect(dispo[0].daten).toEqual({ dateien: ["f3"], anrufen_ma: "MA-A01" });
    await als(MA2);
    const ma = await lesen();
    expect(ma.length).toBe(1);                         // la lecture elle-même ne change pas
    expect(ma[0].daten).toEqual({ dateien: ["f3"] });
    expect(await q("select quelle_id from public.glocke_meldungen(null) where quelle_id = 'm6-buero'"), "G39 : la MA lit la cloche du bureau").toEqual([]);
  });

  it("m6 bis (S1, S2, S5) — inactif, sans rôle, sans profil : pas de Melder", async () => {
    await als(MA1);
    await senden([meldung("m6b", { dateien: ["f4"] })]);
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.exec("reset role");
    await db.query("update public.notifications set an = 'ma:*' where quelle_id = 'm6b'");   // G39 : à « ma:* », que les trois sessions hors bureau lisent encore
    const lesen = async () => (await q("select quelle_id, daten from public.glocke_meldungen(null) where quelle_id = 'm6b'"));
    await als(DISPO);
    expect((await lesen())[0].daten).toEqual({ dateien: ["f4"], anrufen_ma: "MA-A01" });   // le témoin
    for (const [wer, sub] of [["S1 bureau inactif", INAKTIV], ["S2 sans rôle", OHNE_ROLLE], ["S5 sans profil", FREMD]]) {
      await als(sub);
      const z = await lesen();
      for (const x of z) expect(x.daten, wer).toEqual({ dateien: ["f4"] });
    }
    // au moins un des trois lit la ligne : sinon le banc ne prouverait rien
    let gelesen = 0;
    for (const sub of [INAKTIV, OHNE_ROLLE, FREMD]) { await als(sub); gelesen += (await lesen()).length; }
    expect(gelesen).toBeGreaterThan(0);
  });

  it("les trois fonctions gardent leur forme : SECURITY DEFINER, search_path vide, mêmes signatures, mêmes droits", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig, pg_get_function_identity_arguments(p.oid) as args,
        has_function_privilege('anon', p.oid, 'execute') as anon,
        has_function_privilege('authenticated', p.oid, 'execute') as auth
      from pg_proc p where p.proname in ('glocke_senden', 'glocke_uebernehmen', 'glocke_meldungen')
       and p.pronamespace = 'public'::regnamespace order by p.proname`);
    expect(f.map((x) => [x.proname, x.args, x.anon, x.auth])).toEqual([
      ["glocke_meldungen", "p_typen text[]", false, true],
      ["glocke_senden", "p_liste jsonb", false, true],
      ["glocke_uebernehmen", "p_anwenden boolean, p_rest_zurueckziehen boolean", false, false],
    ]);
    for (const x of f) {
      expect(x.prosecdef, x.proname).toBe(true);
      expect(String(x.proconfig), x.proname).toMatch(/^\{?"?search_path=(""|'')"?\}?$/);
    }
  });
});
